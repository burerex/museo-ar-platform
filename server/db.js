const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const IS_VERCEL = Boolean(process.env.VERCEL);
const DATA_DIR = IS_VERCEL ? path.join('/tmp', 'museo-ar-data') : path.join(__dirname, '..', 'data');
const UPLOADS_ROOT = IS_VERCEL
  ? path.join('/tmp', 'museo-ar-uploads')
  : path.join(__dirname, '..', 'public', 'uploads');
const DB_PATH = path.join(DATA_DIR, 'db.json');

function ensureDirectories() {
  const dirs = [
    DATA_DIR,
    path.join(UPLOADS_ROOT, 'targets'),
    path.join(UPLOADS_ROOT, 'media'),
    path.join(UPLOADS_ROOT, 'audio'),
    path.join(UPLOADS_ROOT, 'subtitles'),
    path.join(UPLOADS_ROOT, 'mind')
  ];
  if (!IS_VERCEL) {
    dirs.push(path.join(__dirname, '..', 'public', 'demo'));
  }
  for (const dir of dirs) {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }
}

function getPresetSites() {
  const now = new Date().toISOString();
  return [
    {
      id: 'iglesia-museo-santa-rosa',
      name: 'Iglesia y Museo Santa Rosa',
      siteType: 'church', // 'museum' | 'church' | 'monument' | 'partner'
      city: 'Barquisimeto, Lara',
      lat: 10.0681,
      lng: -69.2775,
      description:
        'Santuario de la Divina Pastora y Museo Santa Rosa. Incluye control de Modo Ceremonia/Silencio, vitrales, esculturas y salas divididas por zonas.',
      mindFileUrl: '/demo/santa-rosa-demo.mind',
      mindUpdatedAt: now,
      ceremonyMode: {
        active: false,
        behavior: 'mute_only', // 'mute_only' | 'pause_ar'
        message: 'Actividad religiosa en curso. El audio ha sido silenciado automáticamente; disfruta la guía en subtítulos.',
        quietHours: [
          { label: 'Misa Matutina', days: [0], start: '08:00', end: '09:30' },
          { label: 'Misa Dominical', days: [0], start: '11:00', end: '12:30' }
        ]
      },
      zones: [
        {
          id: 'zona-nave-vitrales',
          name: 'Nave Principal y Vitrales',
          beaconId: 'BEACON-SR-01',
          mindFileUrl: '/demo/santa-rosa-demo.mind',
          mindUpdatedAt: now
        },
        {
          id: 'zona-museo-santa-rosa',
          name: 'Museo Santa Rosa (Piezas e Historia)',
          beaconId: 'BEACON-SR-02',
          mindFileUrl: null,
          mindUpdatedAt: null
        }
      ],
      createdAt: now
    },
    {
      id: 'museo-de-barquisimeto',
      name: 'Museo de Barquisimeto (MUBARQ)',
      siteType: 'museum',
      city: 'Barquisimeto, Lara',
      lat: 10.0637,
      lng: -69.3183,
      description:
        'Antiguo Hospital La Caridad. Gran colección de artes visuales e historia regional dividida en salas descargables por Wi-Fi.',
      mindFileUrl: null,
      mindUpdatedAt: null,
      ceremonyMode: {
        active: false,
        behavior: 'mute_only',
        message: 'Modo silencio activo en esta sala.',
        quietHours: []
      },
      zones: [
        { id: 'mubarq-sala-1', name: 'Sala 1 · Historia y Patrimonio', beaconId: 'BEACON-MB-01', mindFileUrl: null },
        { id: 'mubarq-sala-2', name: 'Sala 2 · Arte Contemporáneo', beaconId: 'BEACON-MB-02', mindFileUrl: null }
      ],
      createdAt: now
    },
    {
      id: 'manto-divina-pastora',
      name: 'Monumento Manto de María Divina Pastora',
      siteType: 'monument',
      city: 'Barquisimeto, Lara',
      lat: 10.088,
      lng: -69.2913,
      description:
        'Monumento mariano cinético en el sector Veragacha. Ideal para experiencia AR en el aire (sin marcador fijo) y vista panorámica.',
      mindFileUrl: null,
      mindUpdatedAt: null,
      ceremonyMode: { active: false, behavior: 'mute_only', message: '', quietHours: [] },
      zones: [{ id: 'manto-mirador', name: 'Mirador y Explanada', beaconId: null, mindFileUrl: null }],
      createdAt: now
    },
    {
      id: 'obelisco-barquisimeto',
      name: 'Obelisco de Barquisimeto',
      siteType: 'monument',
      city: 'Barquisimeto, Lara',
      lat: 10.0677,
      lng: -69.3627,
      description:
        'Ícono arquitectónico de 75 metros al oeste de Barquisimeto. Punto urbano preparado para AR espacial y vista 360° de la ciudad.',
      mindFileUrl: null,
      mindUpdatedAt: null,
      ceremonyMode: { active: false, behavior: 'mute_only', message: '', quietHours: [] },
      zones: [{ id: 'obelisco-plaza', name: 'Plaza del Obelisco', beaconId: null, mindFileUrl: null }],
      createdAt: now
    },
    {
      id: 'museo-de-coro',
      name: 'Museo de Coro · Centro Histórico',
      siteType: 'museum',
      city: 'Coro, Falcón',
      lat: 11.4094,
      lng: -69.6796,
      description:
        'Patrimonio Cultural de la Humanidad. Recorrido patrimonial colonial con audioguías multi-idioma y subtítulos accesibles.',
      mindFileUrl: null,
      mindUpdatedAt: null,
      ceremonyMode: { active: false, behavior: 'mute_only', message: '', quietHours: [] },
      zones: [{ id: 'coro-sala-colonial', name: 'Sala Colonial y Arte Sacro', beaconId: 'BEACON-CO-01', mindFileUrl: null }],
      createdAt: now
    }
  ];
}

function getPresetTargets() {
  const now = new Date().toISOString();
  return [
    {
      id: 'target-sr-vitral-1',
      museumId: 'iglesia-museo-santa-rosa',
      zoneId: 'zona-nave-vitrales',
      index: 0,
      name: 'Vitral Central · Divina Pastora',
      description: 'Pieza 3D interactiva y explicación histórica. Si hay misa/ceremonia, silencia el audio y activa solo subtítulos.',
      imagePath: '/demo/target-obra-1.svg',
      contentType: '3d',
      mediaUrl: 'builtin:sculpture',
      scale: '0.75 0.75 0.75',
      rotation: '0 0 0',
      position: '0 0 0.1',
      menuItems: [
        { label: 'Historia del Templo', detail: 'La Iglesia de Santa Rosa resguarda la venerada imagen de la Divina Pastora desde el siglo XVIII.' },
        { label: 'Simbolismo del Vitral', detail: 'Los tonos dorados y azules representan la luz crepuscular característica de Barquisimeto.' }
      ],
      languages: {
        es: {
          title: 'Vitral Central · Iglesia Santa Rosa',
          transcript:
            'Bienvenido a la Iglesia Santa Rosa en Barquisimeto. Estás observando una experiencia de realidad aumentada pensada para respetar el espacio sagrado. Durante ceremonias o misas, el audio se silencia automáticamente y puedes seguir toda la historia mediante estos subtítulos accesibles.',
          audioUrl: null,
          vttUrl: null
        },
        en: {
          title: 'Central Stained Glass · Santa Rosa Church',
          transcript:
            'Welcome to Santa Rosa Church in Barquisimeto. This augmented reality experience respects sacred activities. During masses or ceremonies, audio is automatically muted and you can follow the full story via these accessible subtitles.',
          audioUrl: null,
          vttUrl: null
        },
        pt: {
          title: 'Vitral Central · Igreja Santa Rosa',
          transcript:
            'Bem-vindo à Igreja Santa Rosa em Barquisimeto. Esta experiência de realidade aumentada respeita as celebrações locais. Durante missas ou cerimônias, o áudio é silenciado automaticamente e você pode acompanhar tudo pelas legendas acessíveis.',
          audioUrl: null,
          vttUrl: null
        }
      },
      geo: { lat: 10.0681, lng: -69.2775, altitude: null },
      pointsReward: 50,
      createdAt: now
    },
    {
      id: 'target-sr-menu-2',
      museumId: 'iglesia-museo-santa-rosa',
      zoneId: 'zona-nave-vitrales',
      index: 1,
      name: 'Recorrido Museo Santa Rosa (Menú AR)',
      description: 'Menú interactivo flotante con las estaciones de la Iglesia y del Museo Santa Rosa.',
      imagePath: '/demo/target-obra-2.svg',
      contentType: 'menu',
      mediaUrl: null,
      scale: '1.1 1.1 1.1',
      rotation: '0 0 0',
      position: '0 0 0.08',
      menuItems: [
        { label: '14 de Enero (Procesión)', detail: 'Cada 14 de enero millones de devotos acompañan la peregrinación desde Santa Rosa hasta la Catedral de Barquisimeto.' },
        { label: 'Colección de Vestidos', detail: 'En el Museo Santa Rosa se exhiben los trajes históricos ofrendados a la Divina Pastora a lo largo de las décadas.' },
        { label: 'Accesibilidad', detail: 'Guía disponible en Español, Inglés y Portugués con subtítulos de alto contraste.' }
      ],
      languages: {
        es: {
          title: 'Museo Santa Rosa · Menú Interactivo',
          transcript:
            'Explora las tarjetas interactivas en la parte inferior para descubrir la historia de la procesión del 14 de enero y la colección histórica del Museo Santa Rosa.',
          audioUrl: null,
          vttUrl: null
        },
        en: {
          title: 'Santa Rosa Museum · Interactive Menu',
          transcript:
            'Tap the interactive cards below to discover the history of the January 14 procession and the historical collection of the Santa Rosa Museum.',
          audioUrl: null,
          vttUrl: null
        },
        pt: {
          title: 'Museu Santa Rosa · Menu Interativo',
          transcript:
            'Toque nos cartões interativos abaixo para conhecer a história da procissão de 14 de janeiro e o acervo histórico do Museu Santa Rosa.',
          audioUrl: null,
          vttUrl: null
        }
      },
      geo: { lat: 10.0682, lng: -69.2774, altitude: null },
      pointsReward: 50,
      createdAt: now
    },
    {
      id: 'target-manto-aire',
      museumId: 'manto-divina-pastora',
      zoneId: 'manto-mirador',
      index: 0,
      name: 'Manto de María · Experiencia en el Aire',
      description: 'Experiencia espacial en el aire para el Monumento Manto de María Divina Pastora.',
      imagePath: '/demo/target-obra-1.svg',
      contentType: '3d',
      mediaUrl: 'builtin:sculpture',
      scale: '0.85 0.85 0.85',
      rotation: '0 0 0',
      position: '0 0 0.1',
      menuItems: [
        { label: 'Datos del Monumento', detail: 'Inaugurado en 2016, supera los 60 metros de altura y es una obra de arte cinético visible desde toda la ciudad.' },
        { label: 'Vista Panorámica', detail: 'Desde el mirador se divisa el valle del río Turbio y el pueblo de Santa Rosa.' }
      ],
      languages: {
        es: {
          title: 'Monumento Manto de María Divina Pastora',
          transcript:
            'Estás ante el Monumento Manto de María Divina Pastora en Barquisimeto, una monumental obra cinética formada por miles de tubos suspendidos que dibujan la silueta mariana según el ángulo del visitante.',
          audioUrl: null,
          vttUrl: null
        },
        en: {
          title: 'Manto de María Divina Pastora Monument',
          transcript:
            'You are standing before the Manto de María Monument in Barquisimeto, a kinetic artwork formed by thousands of suspended tubes.',
          audioUrl: null,
          vttUrl: null
        },
        pt: {
          title: 'Monumento Manto de Maria Divina Pastora',
          transcript:
            'Você está diante do Monumento Manto de Maria em Barquisimeto, uma obra cinética monumental visível de vários pontos da cidade.',
          audioUrl: null,
          vttUrl: null
        }
      },
      geo: { lat: 10.088, lng: -69.2913, altitude: null },
      pointsReward: 75,
      createdAt: now
    },
    {
      id: 'target-obelisco-aire',
      museumId: 'obelisco-barquisimeto',
      zoneId: 'obelisco-plaza',
      index: 0,
      name: 'Obelisco de Barquisimeto · Símbolo Urbano',
      description: 'Historia interactiva del Obelisco de Barquisimeto en realidad aumentada.',
      imagePath: '/demo/target-obra-2.svg',
      contentType: 'menu',
      mediaUrl: null,
      scale: '1 1 1',
      rotation: '0 0 0',
      position: '0 0 0.08',
      menuItems: [
        { label: 'Construcción (1952)', detail: 'Erigido para conmemorar los 400 años de la fundación de Nueva Segovia de Barquisimeto.' },
        { label: 'Altura y Mirador', detail: 'Con 75 metros de altura, es uno de los íconos más reconocidos del occidente venezolano.' }
      ],
      languages: {
        es: {
          title: 'Obelisco de Barquisimeto',
          transcript:
            'El Obelisco de Barquisimeto fue inaugurado en 1952 por el cuatricentenario de la ciudad. Desde su plaza puedes disfrutar los famosos crepúsculos larenses.',
          audioUrl: null,
          vttUrl: null
        },
        en: {
          title: 'Barquisimeto Obelisk',
          transcript:
            'The Barquisimeto Obelisk was inaugurated in 1952 for the city’s 400th anniversary. At 75 meters high, it is an iconic landmark of Lara State.',
          audioUrl: null,
          vttUrl: null
        },
        pt: {
          title: 'Obelisco de Barquisimeto',
          transcript:
            'O Obelisco de Barquisimeto foi inaugurado em 1952 para celebrar os 400 anos da cidade, sendo um símbolo marcante da região.',
          audioUrl: null,
          vttUrl: null
        }
      },
      geo: { lat: 10.0677, lng: -69.3627, altitude: null },
      pointsReward: 60,
      createdAt: now
    }
  ];
}

function createInitialData() {
  return {
    museums: getPresetSites(),
    targets: getPresetTargets(),
    users: [],
    visits: []
  };
}

function migrateDbIfNeeded(db) {
  let changed = false;
  if (!Array.isArray(db.museums)) db.museums = [];
  if (!Array.isArray(db.targets)) db.targets = [];
  if (!Array.isArray(db.users)) db.users = [];
  if (!Array.isArray(db.visits)) db.visits = [];

  // Asegurar campos nuevos en museos existentes
  for (const m of db.museums) {
    if (!m.siteType) {
      m.siteType = 'museum';
      changed = true;
    }
    if (m.lat === undefined) {
      m.lat = 10.0647;
      m.lng = -69.3228;
      changed = true;
    }
    if (!m.ceremonyMode) {
      m.ceremonyMode = { active: false, behavior: 'mute_only', message: '', quietHours: [] };
      changed = true;
    }
    if (!Array.isArray(m.zones) || m.zones.length === 0) {
      m.zones = [{ id: `${m.id}-principal`, name: 'Sala Principal', beaconId: null, mindFileUrl: m.mindFileUrl || null }];
      changed = true;
    }
  }

  // Insertar los sitios reales solicitados (Santa Rosa, MUBARQ, Manto, Obelisco, Coro) si no existen
  const presetSites = getPresetSites();
  for (const site of presetSites) {
    if (!db.museums.some((m) => m.id === site.id)) {
      db.museums.push(site);
      changed = true;
    }
  }

  const presetTargets = getPresetTargets();
  for (const target of presetTargets) {
    if (!db.targets.some((t) => t.id === target.id)) {
      db.targets.push(target);
      changed = true;
    }
  }

  // Asegurar zoneId en targets antiguos
  for (const t of db.targets) {
    if (!t.zoneId) {
      const m = db.museums.find((item) => item.id === t.museumId);
      t.zoneId = m?.zones?.[0]?.id || 'principal';
      changed = true;
    }
  }

  if (changed) {
    writeDb(db);
  }
  return db;
}

function readDb() {
  ensureDirectories();
  if (!fs.existsSync(DB_PATH)) {
    const initial = createInitialData();
    writeDb(initial);
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    return migrateDbIfNeeded(JSON.parse(raw));
  } catch (err) {
    console.error('Error leyendo db.json, reinicializando:', err);
    const initial = createInitialData();
    writeDb(initial);
    return initial;
  }
}

function writeDb(data) {
  ensureDirectories();
  const tmpPath = `${DB_PATH}.${crypto.randomBytes(4).toString('hex')}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, DB_PATH);
}

// Evalúa si un sitio/iglesia está actualmente en horario de ceremonia o con modo silencio manual
function evaluateCeremonyStatus(museum) {
  const cfg = museum?.ceremonyMode || {};
  if (cfg.active) {
    return {
      isQuietActive: true,
      reason: 'manual',
      behavior: cfg.behavior || 'mute_only',
      message:
        cfg.message ||
        'Modo silencio / actividad religiosa activa. Audio suprimido automáticamente.'
    };
  }

  const quietHours = Array.isArray(cfg.quietHours) ? cfg.quietHours : [];
  const now = new Date();
  const day = now.getDay(); // 0=Dom .. 6=Sab
  const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  for (const slot of quietHours) {
    const days = Array.isArray(slot.days) ? slot.days : [0, 1, 2, 3, 4, 5, 6];
    if (days.includes(day) && slot.start && slot.end && hhmm >= slot.start && hhmm <= slot.end) {
      return {
        isQuietActive: true,
        reason: 'schedule',
        scheduleLabel: slot.label || 'Actividad programada',
        behavior: cfg.behavior || 'mute_only',
        message:
          cfg.message ||
          `${slot.label || 'Actividad en curso'} (${slot.start}–${slot.end}). Audio silenciado automáticamente.`
      };
    }
  }

  return {
    isQuietActive: false,
    reason: null,
    behavior: cfg.behavior || 'mute_only',
    message: ''
  };
}

module.exports = {
  IS_VERCEL,
  UPLOADS_ROOT,
  ensureDirectories,
  readDb,
  writeDb,
  evaluateCeremonyStatus
};
