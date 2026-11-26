const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const https = require('https');
const crypto = require('crypto');

const { IS_VERCEL, UPLOADS_ROOT, ensureDirectories, readDb, writeDb, evaluateCeremonyStatus } = require('./db');
const { hashPassword, verifyPassword, signToken, verifyToken, sanitizeUser } = require('./auth');
const { getLocalIPv4List, ensureLocalHttpsCert } = require('./https-local');

ensureDirectories();

const app = express();
const PORT = process.env.PORT || 3000;
const HTTPS_PORT = process.env.HTTPS_PORT || 3443;
const PUBLIC_DIR = path.join(__dirname, '..', 'public');

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Servir estáticos con tipos MIME correctos para WebVTT y MindAR
const staticHeaders = (res, filePath) => {
  if (filePath.endsWith('.vtt')) {
    res.setHeader('Content-Type', 'text/vtt; charset=utf-8');
  } else if (filePath.endsWith('.mind')) {
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Cache-Control', 'no-cache');
  }
};

app.use('/uploads', express.static(UPLOADS_ROOT, { setHeaders: staticHeaders }));
app.use(express.static(PUBLIC_DIR, { setHeaders: staticHeaders }));

// Configuración de almacenamiento Multer
function safeSlug(str) {
  return String(str || 'file')
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 48);
}

const uploadStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    let sub = 'media';
    if (file.fieldname === 'imageFile') sub = 'targets';
    else if (file.fieldname.startsWith('audio_')) sub = 'audio';
    else if (file.fieldname.startsWith('vtt_')) sub = 'subtitles';
    else if (file.fieldname === 'mindFile') sub = 'mind';
    const dest = path.join(UPLOADS_ROOT, sub);
    fs.mkdirSync(dest, { recursive: true });
    cb(null, dest);
  },
  filename: (req, file, cb) => {
    if (file.fieldname === 'mindFile') {
      const museumId = safeSlug(req.params.museumId || 'default');
      const zoneSlug = req.query.zoneId ? `__${safeSlug(req.query.zoneId)}` : '';
      cb(null, `${museumId}${zoneSlug}.mind`);
      return;
    }
    const ext = path.extname(file.originalname || '').toLowerCase().replace(/[^.a-z0-9]/g, '');
    const id = crypto.randomBytes(4).toString('hex');
    cb(null, `${Date.now()}_${id}_${safeSlug(file.fieldname)}${ext}`);
  }
});

const upload = multer({
  storage: uploadStorage,
  limits: { fileSize: 100 * 1024 * 1024 } // Hasta 100 MB (videos/modelos 3D)
});

// Middleware opcional de autenticación
function getAuthUser(req) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
  if (!token) return null;
  const payload = verifyToken(token);
  if (!payload || !payload.userId) return null;
  const db = readDb();
  return db.users.find((u) => u.id === payload.userId) || null;
}

// ---------- SALUD Y RED LOCAL WI-FI ----------
app.get('/api/health', (req, res) => {
  res.json({ ok: true, stage: 1, timestamp: new Date().toISOString() });
});

app.get('/api/network-info', (req, res) => {
  const ips = getLocalIPv4List();
  res.json({
    httpPort: PORT,
    httpsPort: HTTPS_PORT,
    ips,
    mobileUrls: ips.map((ip) => `https://${ip}:${HTTPS_PORT}`),
    mobileArUrls: ips.map((ip) => `https://${ip}:${HTTPS_PORT}/ar.html`)
  });
});

// ---------- AFILIACIÓN Y PREFERENCIAS DE ACCESIBILIDAD ----------
app.post('/api/auth/register', (req, res) => {
  const { name, email, password, preferredLang = 'es', accessibilitySubtitles = false } = req.body || {};

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Nombre, correo y contraseña son requeridos.' });
  }
  const normalizedEmail = String(email).trim().toLowerCase();
  if (!normalizedEmail.includes('@')) {
    return res.status(400).json({ error: 'Ingresa un correo electrónico válido.' });
  }
  if (String(password).length < 4) {
    return res.status(400).json({ error: 'La contraseña debe tener al menos 4 caracteres.' });
  }

  const db = readDb();
  if (db.users.some((u) => u.email === normalizedEmail)) {
    return res.status(409).json({ error: 'Este correo ya está afiliado. Inicia sesión.' });
  }

  const newUser = {
    id: crypto.randomUUID(),
    name: String(name).trim(),
    email: normalizedEmail,
    passwordHash: hashPassword(String(password)),
    preferredLang: ['es', 'en', 'pt'].includes(preferredLang) ? preferredLang : 'es',
    accessibilitySubtitles: Boolean(accessibilitySubtitles),
    subtitleSize: 'large', // 'normal' | 'large' | 'xlarge'
    membershipTier: 'afiliado-free-first',
    freeFirstVisitAvailable: true,
    points: 0,
    createdAt: new Date().toISOString()
  };

  db.users.push(newUser);
  writeDb(db);

  const token = signToken({ userId: newUser.id, email: newUser.email });
  res.status(201).json({
    token,
    user: sanitizeUser(newUser),
    message: '¡Afiliación exitosa! Tu primera conexión y recorrido están incluidos gratis.'
  });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Correo y contraseña requeridos.' });
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const db = readDb();
  const user = db.users.find((u) => u.email === normalizedEmail);
  if (!user || !verifyPassword(String(password), user.passwordHash)) {
    return res.status(401).json({ error: 'Credenciales inválidas.' });
  }

  const token = signToken({ userId: user.id, email: user.email });
  res.json({ token, user: sanitizeUser(user) });
});

app.get('/api/auth/me', (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: 'No autenticado.' });
  const db = readDb();
  const userVisits = db.visits.filter((v) => v.userId === user.id);
  res.json({
    user: sanitizeUser(user),
    visitedTargetIds: [...new Set(userVisits.map((v) => v.targetId))]
  });
});

app.patch('/api/auth/preferences', (req, res) => {
  const authUser = getAuthUser(req);
  if (!authUser) return res.status(401).json({ error: 'No autenticado.' });

  const { preferredLang, accessibilitySubtitles, subtitleSize } = req.body || {};
  const db = readDb();
  const user = db.users.find((u) => u.id === authUser.id);
  if (!user) return res.status(404).json({ error: 'Usuario no encontrado.' });

  if (preferredLang && ['es', 'en', 'pt'].includes(preferredLang)) {
    user.preferredLang = preferredLang;
  }
  if (typeof accessibilitySubtitles === 'boolean') {
    user.accessibilitySubtitles = accessibilitySubtitles;
  }
  if (subtitleSize && ['normal', 'large', 'xlarge'].includes(subtitleSize)) {
    user.subtitleSize = subtitleSize;
  }

  writeDb(db);
  res.json({ user: sanitizeUser(user) });
});

// ---------- MUSEOS, IGLESIAS Y PUNTOS DEL MAPA ----------
app.get('/api/museums', (req, res) => {
  const db = readDb();
  const museums = db.museums.map((m) => {
    const siteTargets = db.targets.filter((t) => t.museumId === m.id);
    return {
      ...m,
      targetsCount: siteTargets.length,
      ceremonyStatus: evaluateCeremonyStatus(m)
    };
  });
  res.json(museums);
});

app.post('/api/museums', (req, res) => {
  const {
    name,
    siteType = 'museum',
    city = 'Barquisimeto',
    description = '',
    lat = null,
    lng = null
  } = req.body || {};

  if (!name || !String(name).trim()) {
    return res.status(400).json({ error: 'El nombre del sitio es obligatorio.' });
  }
  const db = readDb();
  const id = `${safeSlug(name)}-${crypto.randomBytes(2).toString('hex')}`;
  const validType = ['museum', 'church', 'monument', 'partner'].includes(siteType) ? siteType : 'museum';

  const newMuseum = {
    id,
    name: String(name).trim(),
    siteType: validType,
    city: String(city).trim(),
    lat: lat !== null && lat !== '' ? Number(lat) : 10.0647,
    lng: lng !== null && lng !== '' ? Number(lng) : -69.3228,
    description: String(description).trim(),
    mindFileUrl: null,
    mindUpdatedAt: null,
    ceremonyMode: {
      active: false,
      behavior: 'mute_only',
      message:
        validType === 'church'
          ? 'Actividad religiosa en curso. Audio silenciado automáticamente; sigue la experiencia en subtítulos.'
          : 'Modo silencio activo en este espacio.',
      quietHours: []
    },
    zones: [
      {
        id: `${id}-zona-1`,
        name: validType === 'church' ? 'Nave Principal' : 'Sala / Zona Principal',
        beaconId: null,
        mindFileUrl: null,
        mindUpdatedAt: null
      }
    ],
    createdAt: new Date().toISOString()
  };

  db.museums.push(newMuseum);
  writeDb(db);
  res.status(201).json({ ...newMuseum, targetsCount: 0, ceremonyStatus: evaluateCeremonyStatus(newMuseum) });
});

// Control de Modo Ceremonia / Silencio (especialmente para iglesias y salas)
app.patch('/api/museums/:id/ceremony', (req, res) => {
  const db = readDb();
  const museum = db.museums.find((m) => m.id === req.params.id);
  if (!museum) return res.status(404).json({ error: 'Sitio no encontrado.' });

  const { active, behavior, message, quietHours } = req.body || {};
  museum.ceremonyMode = museum.ceremonyMode || { active: false, behavior: 'mute_only', message: '', quietHours: [] };

  if (typeof active === 'boolean') museum.ceremonyMode.active = active;
  if (['mute_only', 'pause_ar'].includes(behavior)) museum.ceremonyMode.behavior = behavior;
  if (typeof message === 'string') museum.ceremonyMode.message = message.trim();
  if (Array.isArray(quietHours)) museum.ceremonyMode.quietHours = quietHours;

  writeDb(db);
  res.json({
    success: true,
    ceremonyMode: museum.ceremonyMode,
    ceremonyStatus: evaluateCeremonyStatus(museum)
  });
});

// Añadir zona/sala (para dividir 20-30+ piezas sin saturar el teléfono + asociar Beacon BLE)
app.post('/api/museums/:id/zones', (req, res) => {
  const db = readDb();
  const museum = db.museums.find((m) => m.id === req.params.id);
  if (!museum) return res.status(404).json({ error: 'Sitio no encontrado.' });

  const { name, beaconId = null } = req.body || {};
  if (!name || !String(name).trim()) {
    return res.status(400).json({ error: 'El nombre de la zona/sala es obligatorio.' });
  }

  museum.zones = museum.zones || [];
  const newZone = {
    id: `zona-${safeSlug(name)}-${crypto.randomBytes(2).toString('hex')}`,
    name: String(name).trim(),
    beaconId: beaconId ? String(beaconId).trim() : null,
    mindFileUrl: null,
    mindUpdatedAt: null
  };
  museum.zones.push(newZone);
  writeDb(db);
  res.status(201).json({ success: true, zone: newZone, zones: museum.zones });
});

// Importar múltiples puntos desde Google My Maps / GeoJSON (para Local Guides)
app.post('/api/museums/import-geo', (req, res) => {
  const { points = [] } = req.body || {};
  if (!Array.isArray(points) || points.length === 0) {
    return res.status(400).json({ error: 'Envía una lista de puntos válidos con nombre, lat y lng.' });
  }
  const db = readDb();
  const created = [];

  for (const pt of points) {
    if (!pt.name || typeof Number(pt.lat) !== 'number' || typeof Number(pt.lng) !== 'number') continue;
    const lat = Number(pt.lat);
    const lng = Number(pt.lng);
    if (Number.isNaN(lat) || Number.isNaN(lng)) continue;

    const id = `${safeSlug(pt.name)}-${crypto.randomBytes(2).toString('hex')}`;
    const validType = ['museum', 'church', 'monument', 'partner'].includes(pt.siteType)
      ? pt.siteType
      : 'monument';

    const site = {
      id,
      name: String(pt.name).trim(),
      siteType: validType,
      city: String(pt.city || 'Importado desde Mapa').trim(),
      lat,
      lng,
      description: String(pt.description || 'Punto importado desde mapa interactivo.').trim(),
      mindFileUrl: null,
      mindUpdatedAt: null,
      ceremonyMode: { active: false, behavior: 'mute_only', message: '', quietHours: [] },
      zones: [{ id: `${id}-zona-1`, name: 'Zona Principal', beaconId: null, mindFileUrl: null }],
      createdAt: new Date().toISOString()
    };
    db.museums.push(site);
    created.push(site);
  }

  writeDb(db);
  res.status(201).json({ success: true, importedCount: created.length, sites: created });
});

// Manifiesto de descarga Offline por Wi-Fi para un sitio completo
app.get('/api/museums/:id/offline-manifest', (req, res) => {
  const db = readDb();
  const museum = db.museums.find((m) => m.id === req.params.id);
  if (!museum) return res.status(404).json({ error: 'Sitio no encontrado.' });

  const siteTargets = db.targets.filter((t) => t.museumId === museum.id);
  const urls = new Set([
    '/',
    '/ar.html',
    '/map.html',
    '/markers.html',
    '/css/styles.css',
    '/js/home.js',
    '/js/ar-viewer.js',
    '/js/map.js',
    '/api/museums',
    `/api/targets?museumId=${encodeURIComponent(museum.id)}`
  ]);

  if (museum.mindFileUrl) urls.add(museum.mindFileUrl);
  for (const z of museum.zones || []) {
    if (z.mindFileUrl) urls.add(z.mindFileUrl);
    urls.add(`/api/targets?museumId=${encodeURIComponent(museum.id)}&zoneId=${encodeURIComponent(z.id)}`);
  }

  for (const t of siteTargets) {
    if (t.imagePath) urls.add(t.imagePath);
    if (t.mediaUrl && !t.mediaUrl.startsWith('builtin:')) urls.add(t.mediaUrl);
    for (const lang of Object.values(t.languages || {})) {
      if (lang?.audioUrl) urls.add(lang.audioUrl);
      if (lang?.vttUrl) urls.add(lang.vttUrl);
    }
  }

  res.json({
    museumId: museum.id,
    museumName: museum.name,
    targetsCount: siteTargets.length,
    assets: [...urls]
  });
});

// ---------- OBJETIVOS (TARGETS AR) ----------
app.get('/api/targets', (req, res) => {
  const db = readDb();
  const { museumId, zoneId } = req.query;
  let list = db.targets;
  if (museumId) {
    list = list.filter((t) => t.museumId === museumId);
  }
  if (zoneId) {
    list = list.filter((t) => t.zoneId === zoneId);
  }
  list = [...list].sort((a, b) => a.index - b.index);
  res.json(list);
});

const targetUploadFields = upload.fields([
  { name: 'imageFile', maxCount: 1 },
  { name: 'mediaFile', maxCount: 1 },
  { name: 'audio_es', maxCount: 1 },
  { name: 'audio_en', maxCount: 1 },
  { name: 'audio_pt', maxCount: 1 },
  { name: 'vtt_es', maxCount: 1 },
  { name: 'vtt_en', maxCount: 1 },
  { name: 'vtt_pt', maxCount: 1 }
]);

app.post('/api/targets', targetUploadFields, (req, res) => {
  try {
    const files = req.files || {};
    const body = req.body || {};
    const db = readDb();

    const museumId = body.museumId || db.museums[0]?.id;
    const museum = db.museums.find((m) => m.id === museumId);
    if (!museum) {
      return res.status(404).json({ error: 'Museo no encontrado.' });
    }

    if (!files.imageFile || !files.imageFile[0]) {
      return res.status(400).json({ error: 'Debes subir una imagen objetivo (JPG/PNG/SVG).' });
    }

    const contentType = ['3d', 'image', 'video', 'menu'].includes(body.contentType)
      ? body.contentType
      : '3d';

    const imagePath = `/uploads/targets/${files.imageFile[0].filename}`;
    let mediaUrl = null;
    if (files.mediaFile && files.mediaFile[0]) {
      mediaUrl = `/uploads/media/${files.mediaFile[0].filename}`;
    } else if (contentType === '3d') {
      mediaUrl = 'builtin:sculpture';
    }

    let menuItems = [];
    if (body.menuItems) {
      try {
        const parsed = JSON.parse(body.menuItems);
        if (Array.isArray(parsed)) {
          menuItems = parsed
            .filter((item) => item && item.label)
            .map((item) => ({
              label: String(item.label).trim(),
              detail: String(item.detail || '').trim()
            }));
        }
      } catch {
        menuItems = [];
      }
    }

    const zoneId = body.zoneId || museum.zones?.[0]?.id || 'principal';
    const zoneTargets = db.targets.filter((t) => t.museumId === museumId && t.zoneId === zoneId);

    const buildLang = (code) => ({
      title: String(body[`title_${code}`] || body.name || '').trim(),
      transcript: String(body[`transcript_${code}`] || '').trim(),
      audioUrl: files[`audio_${code}`]?.[0] ? `/uploads/audio/${files[`audio_${code}`][0].filename}` : null,
      vttUrl: files[`vtt_${code}`]?.[0] ? `/uploads/subtitles/${files[`vtt_${code}`][0].filename}` : null
    });

    const newTarget = {
      id: `target-${crypto.randomBytes(4).toString('hex')}`,
      museumId,
      zoneId,
      index: zoneTargets.length,
      name: String(body.name || 'Objetivo sin nombre').trim(),
      description: String(body.description || '').trim(),
      imagePath,
      contentType,
      mediaUrl,
      scale: String(body.scale || (contentType === '3d' ? '0.6 0.6 0.6' : '1 1 1')).trim(),
      rotation: String(body.rotation || '0 0 0').trim(),
      position: String(body.position || '0 0 0.08').trim(),
      menuItems,
      languages: {
        es: buildLang('es'),
        en: buildLang('en'),
        pt: buildLang('pt')
      },
      geo: {
        lat: body.lat ? Number(body.lat) : museum.lat || null,
        lng: body.lng ? Number(body.lng) : museum.lng || null,
        altitude: body.altitude ? Number(body.altitude) : null
      },
      pointsReward: Number(body.pointsReward) > 0 ? Number(body.pointsReward) : 50,
      createdAt: new Date().toISOString()
    };

    db.targets.push(newTarget);
    museum.mindOutdated = true;
    const zone = (museum.zones || []).find((z) => z.id === zoneId);
    if (zone) zone.mindOutdated = true;
    writeDb(db);

    res.status(201).json({ success: true, target: newTarget });
  } catch (err) {
    console.error('Error creando target:', err);
    res.status(500).json({ error: 'Error interno al guardar el objetivo.' });
  }
});

app.delete('/api/targets/:id', (req, res) => {
  const db = readDb();
  const idx = db.targets.findIndex((t) => t.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Objetivo no encontrado.' });
  }

  const [removed] = db.targets.splice(idx, 1);
  // Re-indexar consecutivamente los objetivos de la misma zona
  const remainingZoneTargets = db.targets
    .filter((t) => t.museumId === removed.museumId && t.zoneId === removed.zoneId)
    .sort((a, b) => a.index - b.index);

  remainingZoneTargets.forEach((t, newIdx) => {
    t.index = newIdx;
  });

  const museum = db.museums.find((m) => m.id === removed.museumId);
  if (museum) {
    museum.mindOutdated = true;
    const zone = (museum.zones || []).find((z) => z.id === removed.zoneId);
    if (zone) {
      zone.mindOutdated = true;
      if (remainingZoneTargets.length === 0) zone.mindFileUrl = null;
    }
    const anyLeft = db.targets.some((t) => t.museumId === removed.museumId);
    if (!anyLeft) museum.mindFileUrl = null;
  }

  writeDb(db);
  res.json({ success: true, removedId: removed.id });
});

// Subir archivo .mind compilado para un museo o para una zona específica
app.post('/api/museums/:museumId/mind', upload.single('mindFile'), (req, res) => {
  const db = readDb();
  const museum = db.museums.find((m) => m.id === req.params.museumId);
  if (!museum) {
    return res.status(404).json({ error: 'Sitio no encontrado.' });
  }
  if (!req.file) {
    return res.status(400).json({ error: 'Archivo .mind faltante.' });
  }

  const url = `/uploads/mind/${req.file.filename}`;
  const updatedAt = new Date().toISOString();
  const zoneId = req.query.zoneId || null;

  if (zoneId) {
    const zone = (museum.zones || []).find((z) => z.id === zoneId);
    if (zone) {
      zone.mindFileUrl = url;
      zone.mindUpdatedAt = updatedAt;
      zone.mindOutdated = false;
    }
    // Si es la primera zona o no hay mindFileUrl global, también lo guardamos como principal
    if (!museum.mindFileUrl || museum.zones?.[0]?.id === zoneId) {
      museum.mindFileUrl = url;
      museum.mindUpdatedAt = updatedAt;
      museum.mindOutdated = false;
    }
  } else {
    museum.mindFileUrl = url;
    museum.mindUpdatedAt = updatedAt;
    museum.mindOutdated = false;
  }

  writeDb(db);

  res.json({
    success: true,
    mindFileUrl: url,
    mindUpdatedAt: updatedAt,
    zoneId
  });
});

// ---------- REGISTRO DE VISITAS (BASE PARA GAMIFICACIÓN) ----------
app.post('/api/visits', (req, res) => {
  const authUser = getAuthUser(req);
  const { targetId, museumId } = req.body || {};
  if (!targetId) {
    return res.status(400).json({ error: 'targetId es requerido.' });
  }

  const db = readDb();
  const target = db.targets.find((t) => t.id === targetId);
  if (!target) {
    return res.status(404).json({ error: 'Objetivo no encontrado.' });
  }

  let pointsAwarded = 0;
  let totalPoints = 0;

  if (authUser) {
    const user = db.users.find((u) => u.id === authUser.id);
    if (user) {
      const alreadyVisited = db.visits.some((v) => v.userId === user.id && v.targetId === targetId);
      if (!alreadyVisited) {
        pointsAwarded = target.pointsReward || 50;
        user.points = (user.points || 0) + pointsAwarded;
        db.visits.push({
          id: crypto.randomUUID(),
          userId: user.id,
          museumId: museumId || target.museumId,
          targetId,
          pointsAwarded,
          createdAt: new Date().toISOString()
        });
        writeDb(db);
      }
      totalPoints = user.points || 0;
    }
  }

  res.json({
    success: true,
    pointsAwarded,
    totalPoints
  });
});

// ---------- ARRANQUE DEL SERVIDOR (HTTP + HTTPS WI-FI LOCAL CON FALLBACK DE PUERTO) ----------
function listenWithPortFallback(serverFactory, initialPort, maxRetries, onListening, onError) {
  let attempt = 0;
  function tryPort(port) {
    const srv = serverFactory();
    const instance = srv.listen(port, '0.0.0.0', () => onListening(port, instance));
    instance.once('error', (err) => {
      if (err.code === 'EADDRINUSE' && attempt < maxRetries) {
        attempt += 1;
        console.warn(`⚠️  Puerto ${port} ocupado; intentando fallback automático en puerto ${port + 1}...`);
        tryPort(port + 1);
      } else if (onError) {
        onError(err);
      } else {
        throw err;
      }
    });
  }
  tryPort(Number(initialPort) || 3000);
}

if (require.main === module) {
  listenWithPortFallback(
    () => app,
    PORT,
    10,
    (activePort) => {
      console.log(`\n🏛️  Plataforma Museo AR activa en modo desarrollo manual:`);
      console.log(`   • Inicio / Afiliación:   http://localhost:${activePort}/`);
      console.log(`   • Visor WebAR:           http://localhost:${activePort}/ar.html`);
      console.log(`   • Superadmin / Studio:   http://localhost:${activePort}/superadmin.html`);
      console.log(`   • Marcadores Demo:       http://localhost:${activePort}/markers.html`);
    }
  );

  try {
    const { key, cert, ips } = ensureLocalHttpsCert();
    listenWithPortFallback(
      () => https.createServer({ key, cert }, app),
      HTTPS_PORT,
      10,
      (activeHttpsPort) => {
        console.log(`\n📱 Acceso HTTPS para tu SMARTPHONE (misma red Wi-Fi):`);
        if (ips.length === 0) {
          console.log(`   • https://localhost:${activeHttpsPort}/ar.html`);
        } else {
          ips.forEach((ip) => {
            console.log(`   • https://${ip}:${activeHttpsPort}/`);
            console.log(`   • Escáner AR directo: https://${ip}:${activeHttpsPort}/ar.html`);
          });
        }
        console.log(`   ℹ️  En el celular acepta el aviso de certificado local (Avanzado -> Continuar) para habilitar la cámara.\n`);
      },
      (err) => {
        console.warn(`⚠️  No se pudo iniciar HTTPS local automático (${err.message}). Usa HTTP en localhost o un túnel HTTPS.`);
      }
    );
  } catch (err) {
    console.warn(`⚠️  No se pudo iniciar HTTPS local automático (${err.message}). Usa HTTP en localhost o un túnel HTTPS.`);
  }
}

module.exports = app;
