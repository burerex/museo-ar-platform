window.OfflineManager = (() => {
  const PACK_PREFIX = 'museoar-pack-';

  function registerServiceWorker() {
    if ('serviceWorker' in navigator && (window.isSecureContext || location.hostname === 'localhost')) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  }

  function getDownloadedMap() {
    try {
      return JSON.parse(localStorage.getItem('ar_offline_packs') || '{}');
    } catch {
      return {};
    }
  }

  function saveDownloadedMap(map) {
    localStorage.setItem('ar_offline_packs', JSON.stringify(map));
  }

  function isSiteDownloaded(museumId) {
    return Boolean(getDownloadedMap()[museumId]);
  }

  async function downloadSitePack(museumId, onProgress = () => {}) {
    if (!('caches' in window)) {
      throw new Error('Tu navegador requiere HTTPS o localhost para habilitar el modo offline.');
    }
    onProgress(5, 'Consultando archivos del sitio...');
    const res = await fetch(`/api/museums/${encodeURIComponent(museumId)}/offline-manifest`);
    if (!res.ok) throw new Error('No se pudo obtener el manifiesto offline.');
    const manifest = await res.json();
    const assets = manifest.assets || [];

    const cache = await caches.open(`${PACK_PREFIX}${museumId}`);
    let done = 0;
    for (const url of assets) {
      try {
        const resp = await fetch(url, { cache: 'reload' });
        if (resp.ok) {
          await cache.put(url, resp);
        }
      } catch {
        // Continuar aunque algún asset opcional falle
      }
      done++;
      const pct = Math.round((done / Math.max(1, assets.length)) * 100);
      onProgress(pct, `Descargando (${done}/${assets.length})...`);
    }

    const map = getDownloadedMap();
    map[museumId] = {
      downloadedAt: new Date().toISOString(),
      assetsCount: assets.length
    };
    saveDownloadedMap(map);
    onProgress(100, '✅ Listo para usar sin conexión');
    return map[museumId];
  }

  async function removeSitePack(museumId) {
    if ('caches' in window) {
      await caches.delete(`${PACK_PREFIX}${museumId}`);
    }
    const map = getDownloadedMap();
    delete map[museumId];
    saveDownloadedMap(map);
  }

  registerServiceWorker();

  return {
    isSiteDownloaded,
    getDownloadedMap,
    downloadSitePack,
    removeSitePack
  };
})();
