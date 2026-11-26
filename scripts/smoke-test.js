const http = require('http');
const app = require('../server/index');
const { readDb, writeDb } = require('../server/db');

function request(server, method, path, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const addr = server.address();
    const payload = body ? JSON.stringify(body) : null;
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: addr.port,
        path,
        method,
        headers: {
          ...(payload ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) } : {}),
          ...headers
        }
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, body: JSON.parse(data) });
          } catch {
            resolve({ status: res.statusCode, body: data });
          }
        });
      }
    );
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function run() {
  const server = app.listen(0);
  try {
    const health = await request(server, 'GET', '/api/health');
    if (health.status !== 200 || !health.body.ok) throw new Error('Health check falló');

    const museums = await request(server, 'GET', '/api/museums');
    if (museums.status !== 200 || museums.body.length < 5) throw new Error('Sitios de Barquisimeto/Coro no cargaron');

    const santaRosa = museums.body.find((m) => m.id === 'iglesia-museo-santa-rosa');
    if (!santaRosa) throw new Error('Falta Iglesia y Museo Santa Rosa');

    const targets = await request(server, 'GET', `/api/targets?museumId=${santaRosa.id}`);
    if (targets.status !== 200 || targets.body.length < 2) throw new Error('Targets demo de Santa Rosa no cargaron');

    // Probar Modo Ceremonia / Silencio en Iglesia Santa Rosa (activar y restaurar)
    const quietOn = await request(server, 'PATCH', `/api/museums/${santaRosa.id}/ceremony`, {
      active: true,
      behavior: 'mute_only',
      message: 'Misa de prueba en curso.'
    });
    if (quietOn.status !== 200 || !quietOn.body.ceremonyStatus.isQuietActive) {
      throw new Error('Modo Ceremonia no se activó correctamente');
    }
    await request(server, 'PATCH', `/api/museums/${santaRosa.id}/ceremony`, {
      active: false,
      behavior: 'mute_only',
      message: santaRosa.ceremonyMode.message
    });

    // Probar Manifiesto Offline Wi-Fi
    const offline = await request(server, 'GET', `/api/museums/${santaRosa.id}/offline-manifest`);
    if (offline.status !== 200 || !Array.isArray(offline.body.assets) || offline.body.assets.length < 5) {
      throw new Error('Manifiesto offline falló');
    }

    // Probar Info de Red Wi-Fi HTTPS
    const net = await request(server, 'GET', '/api/network-info');
    if (net.status !== 200 || net.body.httpsPort !== 3443) {
      throw new Error('Endpoint network-info falló');
    }

    const testEmail = `visitante_${Date.now()}@museo.test`;
    const reg = await request(server, 'POST', '/api/auth/register', {
      name: 'Visitante Prueba',
      email: testEmail,
      password: 'demo1234',
      preferredLang: 'es',
      accessibilitySubtitles: true
    });
    if (reg.status !== 201 || !reg.body.token || !reg.body.user.freeFirstVisitAvailable) {
      throw new Error('Registro de afiliado falló');
    }

    const visit = await request(
      server,
      'POST',
      '/api/visits',
      { targetId: targets.body[0].id, museumId: santaRosa.id },
      { Authorization: `Bearer ${reg.body.token}` }
    );
    if (visit.status !== 200 || visit.body.pointsAwarded !== 50) {
      throw new Error('Registro de visita/puntos falló');
    }

    console.log('✅ Smoke test Etapa 2 superado:');
    console.log(`   - Sitios activos (Barquisimeto + Coro): ${museums.body.length}`);
    console.log(`   - Objetivos en Iglesia Santa Rosa: ${targets.body.length}`);
    console.log(`   - Modo Ceremonia / Silencio verificado (ON/OFF)`);
    console.log(`   - Paquete Offline Wi-Fi listo: ${offline.body.assets.length} archivos`);
    console.log(`   - Red local HTTPS puerto ${net.body.httpsPort} (IPs: ${net.body.ips.join(', ')})`);
    console.log(`   - Afiliado con 1ra visita gratis y +${visit.body.pointsAwarded} pts`);

    // Limpiar usuario y visita de prueba
    const db = readDb();
    db.users = db.users.filter((u) => u.email !== testEmail);
    db.visits = db.visits.filter((v) => v.userId !== reg.body.user.id);
    writeDb(db);
  } finally {
    server.close();
  }
}

run().catch((err) => {
  console.error('❌ Error en smoke test:', err.message);
  process.exit(1);
});
