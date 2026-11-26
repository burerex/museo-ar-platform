const SHELL_CACHE = 'museoar-shell-v5';
const PACK_CACHE_PREFIX = 'museoar-pack-';

const SHELL_ASSETS = [
  './',
  './index.html',
  './ar.html',
  './cazador.html',
  './que-hacer.html',
  './map.html',
  './markers.html',
  './admin.html',
  './superadmin.html',
  './css/styles.css',
  './js/icons.js',
  './js/offline-seed.js',
  './js/data-client.js',
  './js/cazador.js',
  './js/que-hacer.js',
  './js/home.js',
  './js/ar-viewer.js',
  './js/map.js',
  './js/admin.js',
  './js/superadmin.js',
  './js/offline-manager.js',
  './demo/yuma-kasti-target.jpg',
  './demo/yuma-kasti-mesa.jpg',
  './demo/yuma-kasti-loop.mp4',
  './demo/yuma-kasti.mind',
  './demo/burger-clean.jpg',
  './manifest.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.addAll(SHELL_ASSETS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== SHELL_CACHE && !k.startsWith(PACK_CACHE_PREFIX))
          .map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Para llamadas API: intentar red primero, caer a caché si no hay señal (offline en museo/iglesia)
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(request)
        .then((res) => {
          const clone = res.clone();
          caches.open(SHELL_CACHE).then((cache) => cache.put(request, clone)).catch(() => {});
          return res;
        })
        .catch(() => caches.match(request))
    );
    return;
  }

  // Para archivos estáticos, .mind, modelos 3D, audios y subtítulos: caché primero si ya se descargó el paquete
  event.respondWith(
    caches.match(request, { ignoreSearch: url.pathname.endsWith('.mind') }).then((cached) => {
      if (cached) return cached;
      return fetch(request)
        .then((res) => {
          if (res && res.status === 200 && url.origin === self.location.origin) {
            const clone = res.clone();
            caches.open(SHELL_CACHE).then((cache) => cache.put(request, clone)).catch(() => {});
          }
          return res;
        })
        .catch(() => cached);
    })
  );
});

// Soporte de Notificaciones Web Push Geolocalizadas para PWA
self.addEventListener('push', (event) => {
  let data = {
    title: 'Cazador de Promos AR',
    body: 'Hay una nueva experiencia o promoción cerca de tu ubicación.',
    url: './cazador.html',
    icon: './demo/burger-clean.jpg'
  };
  try {
    if (event.data) {
      data = { ...data, ...event.data.json() };
    }
  } catch {
    if (event.data) data.body = event.data.text();
  }

  const options = {
    body: data.body,
    icon: data.icon || './demo/burger-clean.jpg',
    badge: './demo/burger-clean.jpg',
    vibrate: [200, 100, 200],
    data: { url: data.url || './cazador.html' }
  };

  event.waitUntil(self.registration.showNotification(data.title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || './cazador.html';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.includes(targetUrl) && 'focus' in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});
