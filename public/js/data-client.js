window.DataClient = (() => {
  const LS_MUSEUMS = 'museoar_ls_museums_v3';
  const LS_TARGETS = 'museoar_ls_targets_v3';
  const IDB_NAME = 'MuseoARMediaDB';
  const IDB_STORE = 'blobs';
  let healthCache = null;
  const resolvedBlobCache = new Map();

  function isFileProtocol() {
    return typeof window !== 'undefined' && (window.location.protocol === 'file:' || window.location.protocol === 'app:');
  }

  function canUseHttpApi() {
    if (typeof window === 'undefined') return false;
    return window.location.protocol === 'http:' || window.location.protocol === 'https:';
  }

  function readLocal(key, fallback = []) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeLocal(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignorar si la cuota de localStorage está llena
    }
  }

  function openMediaDb() {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') return reject(new Error('IndexedDB no disponible'));
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function saveBlobAsset(id, blobOrBuffer) {
    const blob = blobOrBuffer instanceof Blob ? blobOrBuffer : new Blob([blobOrBuffer]);
    const db = await openMediaDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(blob, id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    return `idb://${id}`;
  }

  async function getBlobAsset(id) {
    const cleanId = String(id).replace(/^idb:\/\//, '');
    const db = await openMediaDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(cleanId);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  }

  async function resolveAssetUrl(urlOrRef) {
    if (!urlOrRef) return null;
    if (typeof urlOrRef !== 'string') return null;
    if (urlOrRef.startsWith('idb://')) {
      if (resolvedBlobCache.has(urlOrRef)) return resolvedBlobCache.get(urlOrRef);
      try {
        const blob = await getBlobAsset(urlOrRef);
        if (!blob) return null;
        const objUrl = URL.createObjectURL(blob);
        resolvedBlobCache.set(urlOrRef, objUrl);
        return objUrl;
      } catch {
        return null;
      }
    }
    return urlOrRef;
  }

  function getSeedFallbackMuseums() {
    const seed = (window.OFFLINE_SEED && window.OFFLINE_SEED.museums) || [];
    const local = readLocal(LS_MUSEUMS, []);
    if (!local.length) return seed;
    const byId = new Map();
    for (const item of seed) byId.set(item.id, item);
    for (const item of local) byId.set(item.id, item);
    return Array.from(byId.values());
  }

  function getSeedFallbackTargets(museumId = null, zoneId = null) {
    const seed = (window.OFFLINE_SEED && window.OFFLINE_SEED.targets) || [];
    const local = readLocal(LS_TARGETS, []);
    const byId = new Map();
    for (const item of seed) byId.set(item.id, item);
    for (const item of local) byId.set(item.id, item);
    return Array.from(byId.values())
      .filter((t) => (!museumId || t.museumId === museumId) && (!zoneId || t.zoneId === zoneId))
      .sort((a, b) => (a.index || 0) - (b.index || 0));
  }

  async function checkHealth(force = false) {
    if (healthCache && !force) return healthCache;
    if (!canUseHttpApi()) {
      healthCache = {
        ok: true,
        dbConnected: false,
        provider: isFileProtocol() ? 'offline-desktop' : 'fallback',
        region: 'local-device',
        latencyMs: 0
      };
      return healthCache;
    }
    try {
      const res = await fetch('./api/health', { cache: 'no-store' });
      if (!res.ok) throw new Error('Health HTTP ' + res.status);
      healthCache = await res.json();
      return healthCache;
    } catch {
      healthCache = {
        ok: true,
        dbConnected: false,
        provider: 'fallback',
        region: 'local',
        latencyMs: 0
      };
      return healthCache;
    }
  }

  async function getMuseums() {
    const localMerged = getSeedFallbackMuseums();
    if (!canUseHttpApi()) {
      return localMerged;
    }
    try {
      const res = await fetch('./api/museums', { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const serverList = await res.json();
      // Fusionar sitios creados localmente en modo fallback que aún no estén en el servidor
      const byId = new Map();
      for (const m of serverList) byId.set(m.id, m);
      for (const m of localMerged) {
        if (!byId.has(m.id)) {
          byId.set(m.id, m);
        } else {
          // Conservar URL idb:// local si el servidor aún no tiene .mind asignado para la zona
          const srv = byId.get(m.id);
          if (!srv.mindFileUrl && m.mindFileUrl) srv.mindFileUrl = m.mindFileUrl;
          if (Array.isArray(srv.zones) && Array.isArray(m.zones)) {
            srv.zones = srv.zones.map((sz) => {
              const lz = m.zones.find((z) => z.id === sz.id);
              return !sz.mindFileUrl && lz?.mindFileUrl ? { ...sz, mindFileUrl: lz.mindFileUrl } : sz;
            });
          }
        }
      }
      const merged = Array.from(byId.values());
      writeLocal(LS_MUSEUMS, merged);
      return merged;
    } catch {
      return localMerged;
    }
  }

  async function getTargets(museumId, zoneId = null) {
    const localMerged = getSeedFallbackTargets(museumId, zoneId);
    if (!canUseHttpApi()) {
      return localMerged;
    }
    const q = new URLSearchParams();
    if (museumId) q.set('museumId', museumId);
    if (zoneId) q.set('zoneId', zoneId);
    try {
      const res = await fetch(`./api/targets?${q.toString()}`, { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const list = await res.json();
      const byId = new Map();
      for (const t of list) byId.set(t.id, t);
      for (const lt of localMerged) {
        if (!byId.has(lt.id)) byId.set(lt.id, lt);
      }
      const merged = Array.from(byId.values()).sort((a, b) => (a.index || 0) - (b.index || 0));
      const allLocal = readLocal(LS_TARGETS, []).filter(
        (t) => !(t.museumId === museumId && (!zoneId || t.zoneId === zoneId))
      );
      writeLocal(LS_TARGETS, [...allLocal, ...merged]);
      return merged;
    } catch {
      return localMerged;
    }
  }

  async function optimizeImageBlobUnder100KB(blob, maxBytes = 98 * 1024) {
    try {
      if (!blob || !String(blob.type || '').startsWith('image/') || blob.size <= maxBytes) {
        return blob;
      }
      const objectUrl = URL.createObjectURL(blob);
      try {
        const img = await new Promise((resolve, reject) => {
          const el = new Image();
          el.onload = () => resolve(el);
          el.onerror = reject;
          el.src = objectUrl;
        });
        const dims = [1080, 900, 720, 540];
        const quals = [0.78, 0.66, 0.54, 0.42];
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) return blob;
        let best = blob;
        for (const maxSide of dims) {
          let w = img.naturalWidth || img.width || maxSide;
          let h = img.naturalHeight || img.height || maxSide;
          if (w > maxSide || h > maxSide) {
            const ratio = Math.min(maxSide / w, maxSide / h);
            w = Math.max(1, Math.round(w * ratio));
            h = Math.max(1, Math.round(h * ratio));
          }
          canvas.width = w;
          canvas.height = h;
          ctx.clearRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          for (const q of quals) {
            const candidate = await new Promise((res) => canvas.toBlob(res, 'image/webp', q));
            if (candidate && candidate.size < best.size) best = candidate;
            if (candidate && candidate.size <= maxBytes) return candidate;
          }
        }
        return best;
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    } catch {
      return blob;
    }
  }

  async function uploadMediaBlob(blob, filename, mimeType) {
    const safeBlob = await optimizeImageBlobUnder100KB(blob);
    const finalMime = safeBlob.type || mimeType || 'application/octet-stream';
    const finalName = finalMime === 'image/webp' ? filename.replace(/\.[^.]+$/, '') + '.webp' : filename;
    if (canUseHttpApi()) {
      try {
        const fd = new FormData();
        const file = new File([safeBlob], finalName, { type: finalMime });
        fd.append('file', file);
        const res = await fetch('./api/media', { method: 'POST', body: fd });
        if (res.ok) {
          const data = await res.json();
          if (data.url) return { url: data.url, storage: 'neon' };
        }
      } catch {
        // Seguir a IndexedDB local
      }
    }
    const key = `media-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const idbUrl = await saveBlobAsset(key, safeBlob);
    return { url: idbUrl, storage: 'indexeddb' };
  }

  async function saveMindForZone(museumId, zoneId, mindBlob) {
    let remoteUrl = null;
    let storage = 'indexeddb';
    if (canUseHttpApi()) {
      try {
        const fd = new FormData();
        fd.append('mindFile', mindBlob, `${museumId}.mind`);
        const q = zoneId ? `?zoneId=${encodeURIComponent(zoneId)}` : '';
        const res = await fetch(`./api/museums/${encodeURIComponent(museumId)}/mind${q}`, {
          method: 'POST',
          body: fd
        });
        if (res.ok) {
          const data = await res.json();
          if (data.mindFileUrl) {
            remoteUrl = data.mindFileUrl;
            storage = 'neon';
          }
        }
      } catch {
        // Fallback local IndexedDB
      }
    }

    const finalUrl = remoteUrl || (await saveBlobAsset(`mind-${museumId}-${zoneId || 'default'}`, mindBlob));
    const museums = getSeedFallbackMuseums();
    const updated = museums.map((m) => {
      if (m.id !== museumId) return m;
      const nextZones = (m.zones || []).map((z) =>
        !zoneId || z.id === zoneId
          ? { ...z, mindFileUrl: finalUrl, mindUpdatedAt: new Date().toISOString(), mindOutdated: false }
          : z
      );
      return {
        ...m,
        mindFileUrl: !zoneId || (m.zones && m.zones[0]?.id === zoneId) ? finalUrl : m.mindFileUrl || finalUrl,
        mindUpdatedAt: new Date().toISOString(),
        mindOutdated: false,
        zones: nextZones
      };
    });
    writeLocal(LS_MUSEUMS, updated);
    return { mindFileUrl: finalUrl, storage };
  }

  async function saveTarget(payload) {
    let serverTarget = null;
    let storage = 'localStorage';

    if (canUseHttpApi()) {
      try {
        const res = await fetch('./api/targets', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (res.ok && data.target) {
          serverTarget = data.target;
          storage = data.fallback ? 'localStorage' : 'neon';
        }
      } catch {
        // Fallback local
      }
    }

    const allLocal = getSeedFallbackTargets();
    const sameZoneCount = allLocal.filter(
      (t) => t.museumId === payload.museumId && (!payload.zoneId || t.zoneId === payload.zoneId)
    ).length;

    const saved = serverTarget || {
      ...payload,
      id: payload.id || `target-${Date.now().toString(36)}`,
      index: payload.index ?? sameZoneCount,
      createdAt: new Date().toISOString()
    };

    const existingLocal = readLocal(LS_TARGETS, []);
    const nextLocal = [...existingLocal.filter((t) => t.id !== saved.id), saved];
    writeLocal(LS_TARGETS, nextLocal);

    return { target: saved, storage };
  }

  async function saveMuseum(payload) {
    if (canUseHttpApi()) {
      try {
        const res = await fetch('./api/museums', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (res.ok) return { ...data, _storage: 'neon' };
      } catch {
        // Fallback limpio
      }
    }

    const list = getSeedFallbackMuseums();
    const id = payload.id || `sitio-${Date.now().toString(36)}`;
    const created = {
      id,
      name: payload.name,
      siteType: payload.siteType || 'museum',
      city: payload.city || 'Barquisimeto, Lara',
      lat: payload.lat ?? 10.0647,
      lng: payload.lng ?? -69.3228,
      description: payload.description || '',
      mindFileUrl: null,
      ceremonyMode: { active: false, behavior: 'mute_only', message: '', quietHours: [] },
      ceremonyStatus: { isQuietActive: false, behavior: 'mute_only', message: '' },
      zones: [{ id: `${id}-z1`, name: 'Exhibición Principal', beaconId: null, mindFileUrl: null }],
      targetsCount: 0,
      createdAt: new Date().toISOString(),
      _storage: 'localStorage'
    };
    list.push(created);
    writeLocal(LS_MUSEUMS, list);
    return created;
  }

  async function saveCeremony(museumId, payload) {
    if (canUseHttpApi()) {
      try {
        const res = await fetch(`./api/museums/${encodeURIComponent(museumId)}/ceremony`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (res.ok) return { ...data, _storage: 'neon' };
      } catch {
        // Fallback limpio
      }
    }

    const list = getSeedFallbackMuseums();
    const m = list.find((item) => item.id === museumId);
    if (m) {
      m.ceremonyMode = { ...(m.ceremonyMode || {}), ...payload };
      m.ceremonyStatus = {
        isQuietActive: Boolean(m.ceremonyMode.active),
        behavior: m.ceremonyMode.behavior || 'mute_only',
        message: m.ceremonyMode.message || ''
      };
      writeLocal(LS_MUSEUMS, list);
    }
    return { success: true, ceremonyMode: payload, _storage: 'localStorage' };
  }

  async function saveZone(museumId, payload) {
    if (canUseHttpApi()) {
      try {
        const res = await fetch(`./api/museums/${encodeURIComponent(museumId)}/zones`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (res.ok) return { ...data, _storage: 'neon' };
      } catch {
        // Fallback limpio
      }
    }

    const list = getSeedFallbackMuseums();
    const m = list.find((item) => item.id === museumId);
    const zone = {
      id: `zona-local-${Date.now()}`,
      name: payload.name,
      beaconId: payload.beaconId || null,
      mindFileUrl: null
    };
    if (m) {
      m.zones = [...(m.zones || []), zone];
      writeLocal(LS_MUSEUMS, list);
    }
    return { success: true, zone, _storage: 'localStorage' };
  }

  async function getSponsors() {
    const seed = (window.OFFLINE_SEED && window.OFFLINE_SEED.sponsors) || [];
    if (!canUseHttpApi()) return seed;
    try {
      const res = await fetch('./api/sponsors', { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      return Array.isArray(data) && data.length ? data : seed;
    } catch {
      return seed;
    }
  }

  async function getPromos(lat, lng) {
    const seed = (window.OFFLINE_SEED && window.OFFLINE_SEED.promos) || [];
    if (!canUseHttpApi()) return seed;
    try {
      const q = lat != null && lng != null ? `?lat=${encodeURIComponent(lat)}&lng=${encodeURIComponent(lng)}` : '';
      const res = await fetch(`./api/promos${q}`, { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      return Array.isArray(data) && data.length ? data : seed;
    } catch {
      return seed;
    }
  }

  async function getPlaces(lat, lng) {
    const seed = (window.OFFLINE_SEED && window.OFFLINE_SEED.places) || [];
    if (!canUseHttpApi()) return seed;
    try {
      const q = lat != null && lng != null ? `?lat=${encodeURIComponent(lat)}&lng=${encodeURIComponent(lng)}` : '';
      const res = await fetch(`./api/places${q}`, { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      return Array.isArray(data) && data.length ? data : seed;
    } catch {
      return seed;
    }
  }

  return {
    checkHealth,
    getMuseums,
    getTargets,
    getSponsors,
    getPromos,
    getPlaces,
    uploadMediaBlob,
    saveMindForZone,
    saveTarget,
    saveMuseum,
    saveCeremony,
    saveZone,
    saveBlobAsset,
    resolveAssetUrl,
    readLocal,
    writeLocal,
    canUseHttpApi
  };
})();
