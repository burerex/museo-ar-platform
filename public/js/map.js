document.addEventListener('DOMContentLoaded', () => {
  const sitesListEl = document.getElementById('sitesList');
  const locateMeBtn = document.getElementById('locateMeBtn');
  const pickModeBtn = document.getElementById('pickModeBtn');
  const focusBqtoBtn = document.getElementById('focusBqtoBtn');
  const focusCoroBtn = document.getElementById('focusCoroBtn');
  const importGeoFile = document.getElementById('importGeoFile');
  const mapBanner = document.getElementById('mapBanner');

  const newPointCard = document.getElementById('newPointCard');
  const newPointForm = document.getElementById('newPointForm');
  const cancelPointBtn = document.getElementById('cancelPointBtn');
  const ptLat = document.getElementById('ptLat');
  const ptLng = document.getElementById('ptLng');

  let sites = [];
  let userPos = null;
  let pickMode = false;
  let tempMarker = null;
  const markersById = new Map();

  // Inicializar mapa centrado en Barquisimeto (Santa Rosa / Centro / Obelisco)
  const map = L.map('cityMap').setView([10.072, -69.31], 13);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 19
  }).addTo(map);

  const typeMeta = {
    museum: { icon: '🏛️', label: 'Museo', color: '#38bdf8' },
    church: { icon: '⛪', label: 'Iglesia / Templo', color: '#f59e0b' },
    monument: { icon: '🗿', label: 'Monumento / Símbolo', color: '#a855f7' },
    partner: { icon: '🍽️', label: 'Aliado Comercial', color: '#10b981' }
  };

  function showBanner(msg, type = 'warn') {
    mapBanner.textContent = msg;
    mapBanner.className = `alert ${type === 'ok' ? 'alert-ok' : type === 'error' ? 'alert-error' : 'alert-warn'}`;
    mapBanner.classList.remove('hidden');
  }

  function hideBanner() {
    mapBanner.classList.add('hidden');
  }

  function haversineMeters(lat1, lon1, lat2, lon2) {
    const R = 6371000;
    const toRad = (d) => (d * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(a));
  }

  function formatDistance(meters) {
    if (meters == null) return '';
    return meters < 1000 ? `${Math.round(meters)} m` : `${(meters / 1000).toFixed(1)} km`;
  }

  function createEmojiIcon(siteType, isQuiet) {
    const meta = typeMeta[siteType] || typeMeta.museum;
    const ring = isQuiet ? '#ef4444' : meta.color;
    return L.divIcon({
      className: 'custom-emoji-pin',
      html: `<div style="width:36px;height:36px;border-radius:50%;background:#0f172a;border:3px solid ${ring};display:flex;align-items:center;justify-content:center;font-size:18px;box-shadow:0 4px 12px rgba(0,0,0,0.45);">${meta.icon}</div>`,
      iconSize: [36, 36],
      iconAnchor: [18, 18],
      popupAnchor: [0, -18]
    });
  }

  async function loadSites() {
    if (window.DataClient) {
      sites = await window.DataClient.getMuseums();
    } else {
      const res = await fetch('./api/museums');
      sites = await res.json();
    }
    renderMapAndList();
  }

  function renderMapAndList() {
    markersById.forEach((m) => map.removeLayer(m));
    markersById.clear();

    const ordered = [...sites].map((s) => {
      const dist =
        userPos && s.lat != null && s.lng != null
          ? haversineMeters(userPos.lat, userPos.lng, s.lat, s.lng)
          : null;
      return { ...s, distanceMeters: dist };
    });

    if (userPos) {
      ordered.sort((a, b) => (a.distanceMeters ?? 1e12) - (b.distanceMeters ?? 1e12));
    }

    sitesListEl.innerHTML = ordered
      .map((s) => {
        const meta = typeMeta[s.siteType] || typeMeta.museum;
        const downloaded = window.OfflineManager?.isSiteDownloaded(s.id);
        const quiet = s.ceremonyStatus?.isQuietActive;
        const distBadge = s.distanceMeters != null ? `<span class="badge badge-accent">${formatDistance(s.distanceMeters)}</span>` : '';
        const quietBadge = quiet
          ? `<span class="badge badge-danger">Silencio activo</span>`
          : '';
        const offlineBadge = downloaded
          ? `<span class="badge badge-ok">Offline listo</span>`
          : '';

        return `
          <article class="site-card" data-site-id="${s.id}">
            <div style="display:flex; justify-content:space-between; align-items:start; gap:0.5rem;">
              <strong>${s.name}</strong>
              <span style="font-size:0.74rem; color:var(--muted);">${s.city || ''}</span>
            </div>
            <p style="font-size:0.8rem; color:var(--muted); margin-top:0.25rem;">${s.description || ''}</p>
            <div class="badges">
              <span class="badge">${meta.label}</span>
              <span class="badge badge-warn">${s.targetsCount} obj. · ${(s.zones || []).length} zona(s)</span>
              ${distBadge}
              ${quietBadge}
              ${offlineBadge}
            </div>
            <div class="site-actions">
              <a href="./ar.html?museumId=${encodeURIComponent(s.id)}" class="btn btn-primary btn-sm">Escáner AR</a>
              <a href="./ar.html?museumId=${encodeURIComponent(s.id)}&air=1" class="btn btn-secondary btn-sm">Vista Espacial</a>
              <button type="button" class="btn btn-ghost btn-sm download-pack-btn" data-id="${s.id}">
                ${downloaded ? 'Actualizar Wi-Fi' : 'Guardar Offline'}
              </button>
            </div>
            <div class="pack-status" id="pack-status-${s.id}" style="font-size:0.76rem; color:var(--success); margin-top:0.35rem;"></div>
          </article>
        `;
      })
      .join('');

    // Crear pines en el mapa
    for (const s of ordered) {
      if (s.lat == null || s.lng == null) continue;
      const meta = typeMeta[s.siteType] || typeMeta.museum;
      const quiet = s.ceremonyStatus?.isQuietActive;
      const marker = L.marker([s.lat, s.lng], { icon: createEmojiIcon(s.siteType, quiet) }).addTo(map);
      marker.bindPopup(`
        <div style="min-width:210px;">
          <strong style="font-size:0.95rem;">${s.name}</strong>
          <div style="font-size:0.78rem; color:#71717a; margin:0.2rem 0 0.5rem;">${s.city || ''} · ${s.targetsCount} objetivos</div>
          ${quiet ? '<div style="font-size:0.78rem; color:#dc2626; margin-bottom:0.45rem;">Modo Ceremonia/Silencio activo</div>' : ''}
          <div style="display:flex; gap:0.4rem; flex-wrap:wrap;">
            <a href="./ar.html?museumId=${encodeURIComponent(s.id)}" style="background:#09090b;color:#fff;padding:0.35rem 0.65rem;border-radius:8px;font-weight:700;font-size:0.76rem;">Abrir AR</a>
            <a href="./ar.html?museumId=${encodeURIComponent(s.id)}&air=1" style="background:#f4f4f5;color:#18181b;border:1px solid #e4e4e7;padding:0.35rem 0.65rem;border-radius:8px;font-weight:700;font-size:0.76rem;">Vista Espacial</a>
          </div>
        </div>
      `);
      markersById.set(s.id, marker);
    }

    // Eventos de tarjetas
    sitesListEl.querySelectorAll('.site-card').forEach((card) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('a, button')) return;
        const id = card.dataset.siteId;
        const s = sites.find((item) => item.id === id);
        if (s && s.lat != null && s.lng != null) {
          map.flyTo([s.lat, s.lng], 16, { duration: 0.7 });
          markersById.get(id)?.openPopup();
        }
      });
    });

    // Descarga Offline en Wi-Fi
    sitesListEl.querySelectorAll('.download-pack-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.id;
        const statusEl = document.getElementById(`pack-status-${id}`);
        btn.disabled = true;
        try {
          await window.OfflineManager.downloadSitePack(id, (pct, msg) => {
            statusEl.textContent = `${msg} (${pct}%)`;
          });
          renderMapAndList();
        } catch (err) {
          statusEl.style.color = '#fca5a5';
          statusEl.textContent = err.message;
        } finally {
          btn.disabled = false;
        }
      });
    });
  }

  // Ubicación GPS actual del usuario
  locateMeBtn.addEventListener('click', () => {
    if (!navigator.geolocation) {
      showBanner('Tu navegador no soporta geolocalización.', 'error');
      return;
    }
    showBanner('Obteniendo tu ubicación GPS...', 'warn');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        userPos = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        L.circleMarker([userPos.lat, userPos.lng], {
          radius: 9,
          color: '#ffffff',
          fillColor: '#38bdf8',
          fillOpacity: 0.95,
          weight: 3
        })
          .addTo(map)
          .bindPopup('📍 Estás aquí')
          .openPopup();
        map.flyTo([userPos.lat, userPos.lng], 15);
        showBanner('📍 Ubicación detectada. Sitios ordenados por cercanía.', 'ok');
        renderMapAndList();
      },
      (err) => {
        showBanner(`No se pudo obtener el GPS: ${err.message}. Asegúrate de usar HTTPS y otorgar permiso.`, 'error');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  });

  // Navegación rápida entre Barquisimeto y Coro
  focusBqtoBtn.addEventListener('click', () => map.flyTo([10.072, -69.31], 13));
  focusCoroBtn.addEventListener('click', () => map.flyTo([11.4094, -69.6796], 15));

  // Modo Local Guide: marcar punto haciendo clic en el mapa
  pickModeBtn.addEventListener('click', () => {
    pickMode = !pickMode;
    if (pickMode) {
      showBanner('📌 Haz clic en cualquier punto del mapa (iglesia, museo, plaza o comercio) para ubicarlo.', 'warn');
      map.getContainer().style.cursor = 'crosshair';
    } else {
      hideBanner();
      map.getContainer().style.cursor = '';
    }
  });

  map.on('click', (e) => {
    if (!pickMode) return;
    const { lat, lng } = e.latlng;
    ptLat.value = lat.toFixed(6);
    ptLng.value = lng.toFixed(6);
    if (tempMarker) map.removeLayer(tempMarker);
    tempMarker = L.marker([lat, lng]).addTo(map);
    newPointCard.classList.remove('hidden');
    newPointCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  cancelPointBtn.addEventListener('click', () => {
    pickMode = false;
    map.getContainer().style.cursor = '';
    if (tempMarker) map.removeLayer(tempMarker);
    newPointCard.classList.add('hidden');
    hideBanner();
  });

  newPointForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const created = await window.DataClient.saveMuseum({
        name: document.getElementById('ptName').value,
        siteType: document.getElementById('ptType').value,
        city: document.getElementById('ptCity').value,
        description: document.getElementById('ptDesc').value,
        lat: Number(ptLat.value),
        lng: Number(ptLng.value)
      });
      newPointForm.reset();
      cancelPointBtn.click();
      showBanner(`Punto "${created.name}" añadido al mapa. Ahora puedes subirle objetivos en Estudio & Admin.`, 'ok');
      await loadSites();
    } catch (err) {
      showBanner(err.message || 'No se pudo guardar el punto.', 'error');
    }
  });

  // Importar archivo KML (Google My Maps) o GeoJSON
  importGeoFile.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      const points = [];

      if (file.name.toLowerCase().endsWith('.kml')) {
        const xml = new DOMParser().parseFromString(text, 'text/xml');
        const placemarks = xml.querySelectorAll('Placemark');
        placemarks.forEach((pm) => {
          const name = pm.querySelector('name')?.textContent?.trim();
          const desc = pm.querySelector('description')?.textContent?.trim() || '';
          const coordText = pm.querySelector('Point coordinates, coordinates')?.textContent?.trim();
          if (name && coordText) {
            const [lngStr, latStr] = coordText.split(/\s+/)[0].split(',');
            const lat = Number(latStr);
            const lng = Number(lngStr);
            if (!Number.isNaN(lat) && !Number.isNaN(lng)) {
              const lower = name.toLowerCase();
              const siteType = lower.includes('iglesia') || lower.includes('catedral') || lower.includes('templo')
                ? 'church'
                : lower.includes('museo')
                ? 'museum'
                : 'monument';
              points.push({ name, description: desc, lat, lng, siteType });
            }
          }
        });
      } else {
        const json = JSON.parse(text);
        const features = json.features || [];
        for (const f of features) {
          if (f.geometry?.type === 'Point' && Array.isArray(f.geometry.coordinates)) {
            const [lng, lat] = f.geometry.coordinates;
            const name = f.properties?.name || f.properties?.title || 'Punto importado';
            points.push({
              name,
              description: f.properties?.description || '',
              lat: Number(lat),
              lng: Number(lng),
              siteType: f.properties?.siteType || 'monument'
            });
          }
        }
      }

      if (!points.length) {
        showBanner('No se encontraron puntos válidos en ese archivo KML/GeoJSON.', 'error');
        return;
      }

      const res = await fetch('/api/museums/import-geo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ points })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error importando puntos.');
      showBanner(`✅ Se importaron ${data.importedCount} punto(s) al mapa interactivo.`, 'ok');
      await loadSites();
    } catch (err) {
      showBanner(`Error leyendo archivo: ${err.message}`, 'error');
    } finally {
      importGeoFile.value = '';
    }
  });

  loadSites();
});
