document.addEventListener('DOMContentLoaded', async () => {
  const cameraVideo = document.getElementById('cameraVideo');
  const skyStage = document.getElementById('skyStage');
  const artificialHorizon = document.getElementById('artificialHorizon');
  const tiltUpGuide = document.getElementById('tiltUpGuide');

  // Dynamic Island Elements
  const headingText = document.getElementById('headingText');
  const pitchAngleText = document.getElementById('pitchAngleText');
  const gpsStatusSub = document.getElementById('gpsStatusSub');
  const calibrateBtn = document.getElementById('calibrateBtn');
  const compassToggleBtn = document.getElementById('compassToggleBtn');
  const gpsToggleBtn = document.getElementById('gpsToggleBtn');
  const radarDotsContainer = document.getElementById('radarDotsContainer');

  // Tools Elements
  const distSegmentsBar = document.getElementById('distSegmentsBar');
  const catsRail = document.getElementById('catsRail');

  // Sheet Modal Elements
  const sheetBackdrop = document.getElementById('sheetBackdrop');
  const closeSheetBtn = document.getElementById('closeSheetBtn');
  const sheetCategoryBadge = document.getElementById('sheetCategoryBadge');
  const sheetPlaceName = document.getElementById('sheetPlaceName');
  const sheetPlaceLocation = document.getElementById('sheetPlaceLocation');
  const sheetPlaceDesc = document.getElementById('sheetPlaceDesc');
  const sheetSchedule = document.getElementById('sheetSchedule');
  const sheetAccessibility = document.getElementById('sheetAccessibility');
  const sheetCost = document.getElementById('sheetCost');
  const sheetAmenities = document.getElementById('sheetAmenities');
  const sheetActivitiesList = document.getElementById('sheetActivitiesList');
  const btnNavigateMaps = document.getElementById('btnNavigateMaps');
  const btnBookingLink = document.getElementById('btnBookingLink');

  // Categorías de Qué Hacer en Barquisimeto
  const CATEGORIES = [
    { id: 'todos', label: '🔥 Todos los Sitios' },
    { id: 'monumentos', label: '🗿 Monumentos' },
    { id: 'arte_cultura', label: '🎨 Arte & Museos' },
    { id: 'parques', label: '🌳 Parques al Aire Libre' },
    { id: 'animales', label: '🦁 Zoológico & Animales' },
    { id: 'comida_tipica', label: '🍲 Comida Típica' },
    { id: 'iglesias', label: '⛪ Iglesias & Santuarios' },
    { id: 'casco_historico', label: '🏛️ Casco Histórico' },
    { id: 'salud', label: '🏥 Hospitales & Clínicas' }
  ];

  // Coordenadas base: Barquisimeto Centro-Este
  const DEMO_COORDS = { lat: 10.0704, lng: -69.2991 };
  let userCoords = { ...DEMO_COORDS };
  let useRealGps = false;

  let allPlaces = [];
  let filteredPlaces = [];
  let activeCategory = 'todos';
  let maxDistanceMeters = 8000;
  let user3DScale = 1.0;

  // Suavizado Exponencial de Ángulos (EMA Filter)
  let rawHeading = 0;
  let smoothHeading = 0;
  let rawPitch = 16;
  let smoothPitch = 16;
  let rawRoll = 0;
  let smoothRoll = 0;

  let horizonOffset = 0;
  let compassEnabled = false;
  let manualDragOffset = 0;

  let activeModalPlace = null;
  const renderedNodesMap = new Map();

  // Sintetizador Web Audio API para feedback sonoro
  let audioCtx = null;
  function playGlassChime(freq = 640) {
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.5, audioCtx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.18, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.16);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.18);
    } catch {
      // Audio seguro
    }
  }

  function triggerHaptic() {
    if (typeof navigator.vibrate === 'function') {
      navigator.vibrate([15, 25]);
    }
  }

  // Geometría Satelital Haversine y Rumbo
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

  function bearingDegrees(lat1, lon1, lat2, lon2) {
    const toRad = (d) => (d * Math.PI) / 180;
    const toDeg = (r) => (r * 180) / Math.PI;
    const y = Math.sin(toRad(lon2 - lon1)) * Math.cos(toRad(lat2));
    const x =
      Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
      Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(toRad(lon2 - lon1));
    return (toDeg(Math.atan2(y, x)) + 360) % 360;
  }

  function normalizeDelta(deg) {
    return ((deg + 540) % 360) - 180;
  }

  function formatDist(m) {
    return m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(1)} km`;
  }

  function getCardinal(deg) {
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];
    return dirs[Math.round(((deg % 360) / 45)) % 8];
  }

  function smoothAngle(current, target, alpha = 0.22) {
    const diff = normalizeDelta(target - current);
    return (current + diff * alpha + 360) % 360;
  }

  // Cámara trasera
  async function initCamera() {
    try {
      if (!navigator.mediaDevices?.getUserMedia) return;
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false
      });
      cameraVideo.srcObject = stream;
    } catch {
      // Fondo celestial activo
    }
  }

  // Activación de brújula e inclinación
  async function requestCompass() {
    try {
      if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
        const res = await DeviceOrientationEvent.requestPermission();
        if (res !== 'granted') return;
      }

      window.addEventListener('deviceorientation', (e) => {
        let compass = null;
        if (typeof e.webkitCompassHeading === 'number') {
          compass = e.webkitCompassHeading;
        } else if (typeof e.alpha === 'number') {
          compass = (360 - e.alpha) % 360;
        }

        if (compass !== null && !Number.isNaN(compass)) {
          compassEnabled = true;
          rawHeading = (compass + manualDragOffset + 360) % 360;
        }

        if (typeof e.beta === 'number') {
          rawPitch = e.beta - 72;
        }

        if (typeof e.gamma === 'number') {
          rawRoll = Math.max(-45, Math.min(45, e.gamma));
        }
      }, true);

      compassToggleBtn.textContent = '🧭 Brújula ON';
      compassToggleBtn.classList.add('active');
      playGlassChime(880);
      triggerHaptic();
    } catch {
      compassToggleBtn.textContent = '🧭 Desliza 360°';
    }
  }

  compassToggleBtn.addEventListener('click', requestCompass);

  // Calibración de horizonte
  calibrateBtn.addEventListener('click', () => {
    horizonOffset = smoothPitch;
    manualDragOffset = 0;
    playGlassChime(1040);
    triggerHaptic();
    calibrateBtn.textContent = '✅ Calibrado';
    setTimeout(() => { calibrateBtn.textContent = '🎯 Calibrar'; }, 1800);
  });

  // Arrastre manual táctil
  let isDragging = false;
  let startX = 0;
  window.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button, a, input, .sheet-modal')) return;
    isDragging = true;
    startX = e.clientX;
  });

  window.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const diff = e.clientX - startX;
    startX = e.clientX;
    const delta = -diff * 0.28;
    if (compassEnabled) {
      manualDragOffset = (manualDragOffset + delta + 360) % 360;
      rawHeading = (rawHeading + delta + 360) % 360;
    } else {
      rawHeading = (rawHeading + delta + 360) % 360;
    }
  });

  window.addEventListener('pointerup', () => { isDragging = false; });

  // Toggle GPS Real
  gpsToggleBtn.addEventListener('click', async () => {
    playGlassChime(740);
    triggerHaptic();
    if (useRealGps) {
      useRealGps = false;
      userCoords = { ...DEMO_COORDS };
      gpsToggleBtn.textContent = '🛰️ GPS';
      gpsToggleBtn.classList.remove('active');
      gpsStatusSub.textContent = '📍 Barquisimeto · Sitios & Monumentos';
      await fetchPlaces();
      return;
    }

    if (!navigator.geolocation) {
      alert('Geolocalización no soportada en tu navegador');
      return;
    }

    gpsToggleBtn.textContent = '🛰️ Buscando...';
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        useRealGps = true;
        userCoords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        gpsToggleBtn.textContent = '🛰️ GPS Activo';
        gpsToggleBtn.classList.add('active');
        gpsStatusSub.textContent = `🛰️ GPS Real: ±${Math.round(pos.coords.accuracy)}m`;
        await fetchPlaces();
      },
      (err) => {
        alert(`No se pudo obtener GPS: ${err.message}`);
        gpsToggleBtn.textContent = '🛰️ GPS';
      },
      { enableHighAccuracy: true, timeout: 9000 }
    );
  });

  // Selector de Distancia Segmentado
  distSegmentsBar.querySelectorAll('.segment-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      playGlassChime(600);
      triggerHaptic();
      distSegmentsBar.querySelectorAll('.segment-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      maxDistanceMeters = Number(btn.dataset.dist);
      recomputePlaces();
    });
  });

  // Riel de Rubros
  catsRail.innerHTML = CATEGORIES.map(
    (c) => `<button type="button" class="cat-pill ${c.id === activeCategory ? 'active' : ''}" data-cat="${c.id}">${c.label}</button>`
  ).join('');

  catsRail.querySelectorAll('.cat-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      playGlassChime(640);
      triggerHaptic();
      activeCategory = btn.dataset.cat;
      catsRail.querySelectorAll('.cat-pill').forEach((b) => b.classList.toggle('active', b === btn));
      recomputePlaces();
    });
  });

  // Consultar API de Lugares (y fallback offline/Electron)
  async function fetchPlaces() {
    try {
      if (window.DataClient && typeof window.DataClient.getPlaces === 'function') {
        allPlaces = await window.DataClient.getPlaces(
          useRealGps ? userCoords.lat : undefined,
          useRealGps ? userCoords.lng : undefined
        );
      } else {
        const url = useRealGps
          ? `./api/places?lat=${userCoords.lat}&lng=${userCoords.lng}`
          : './api/places';
        const res = await fetch(url);
        allPlaces = await res.json();
      }
    } catch {
      allPlaces = (window.OFFLINE_SEED && window.OFFLINE_SEED.places) || [];
    }
    await recomputePlaces();
  }

  // Filtrado y elevaciones estables
  async function recomputePlaces() {
    const list = allPlaces
      .map((p) => {
        const dist = haversineMeters(userCoords.lat, userCoords.lng, p.lat, p.lng);
        const bearing = bearingDegrees(userCoords.lat, userCoords.lng, p.lat, p.lng);
        return { ...p, distanceMeters: dist, bearingDeg: bearing };
      })
      .filter((p) => {
        if (p.distanceMeters > maxDistanceMeters) return false;
        if (activeCategory === 'todos') return true;
        return p.category === activeCategory;
      });

    // Ordenar por rumbo para asignar alturas estables
    list.sort((a, b) => a.bearingDeg - b.bearingDeg);

    const skySlots = [18, 28, 12, 34, 22];
    for (let i = 0; i < list.length; i++) {
      let slotIdx = 0;
      if (i > 0 && Math.abs(normalizeDelta(list[i].bearingDeg - list[i - 1].bearingDeg)) < 10) {
        slotIdx = i % skySlots.length;
      }
      list[i].stableElevationDeg = (skySlots[slotIdx] || 18);
    }

    filteredPlaces = list;
    renderedNodesMap.clear();
    skyStage.innerHTML = '';

    if (filteredPlaces.length === 0) {
      skyStage.innerHTML = `
        <div style="position:absolute; top:45%; left:50%; transform:translate(-50%,-50%); background:rgba(15,23,42,0.85); backdrop-filter:blur(16px); color:#fff; padding:16px 24px; border-radius:24px; text-align:center; max-width:320px; box-shadow:0 16px 36px rgba(0,0,0,0.3); border:1px solid rgba(255,255,255,0.2);">
          <strong style="font-size:0.95rem;">No hay sitios en este rango</strong>
          <p style="font-size:0.78rem; color:#94a3b8; margin-top:4px;">Aumenta la distancia o selecciona "🔥 Todos los Sitios".</p>
        </div>
      `;
      return;
    }

    for (const p of filteredPlaces) {
      const itemEl = document.createElement('div');
      itemEl.className = 'sky-place-item';
      itemEl.id = `place-${p.id}`;

      const accessibilityBadge = p.wheelchairAccessible ? `<span class="place-pill-tag pill-access">♿ Rampa / Silla</span>` : '';
      const costBadge = p.costType === 'gratis' ? `<span class="place-pill-tag pill-cost">🎟️ Gratis</span>` : `<span class="place-pill-tag" style="background:#f59e0b; color:#fff;">🎟️ Boleto</span>`;

      itemEl.innerHTML = `
        <div class="place-token-3d" data-id="${p.id}">
          <div class="place-beacon-ring"></div>
          <div class="place-pin-body" style="--place-color: ${p.pinColor || '#007aff'};">
            <div class="place-drop-shape"></div>
            <div class="place-window">
              <span class="place-emoji">${p.iconEmoji || '📍'}</span>
            </div>
          </div>
          <div class="place-billboard">
            <span class="place-headline">${p.name}</span>
            <span class="place-subtitle">${p.headline}</span>
            <div class="place-tags-row">
              <span class="place-pill-tag pill-dist">📍 ${formatDist(p.distanceMeters)}</span>
              ${costBadge}
              ${accessibilityBadge}
            </div>
            <span style="font-size:0.68rem; font-weight:800; color:#38bdf8; margin-top:3px; background:rgba(15,23,42,0.8); padding:2px 8px; border-radius:999px;">
              👆 Toca para ver horarios y actividades
            </span>
          </div>
        </div>
      `;

      itemEl.addEventListener('click', () => {
        playGlassChime(760);
        triggerHaptic();
        openPlaceSheet(p);
      });

      skyStage.appendChild(itemEl);
      renderedNodesMap.set(p.id, { el: itemEl, place: p });
    }
  }

  // Modal de Detalles del Lugar
  function openPlaceSheet(place) {
    activeModalPlace = place;
    sheetCategoryBadge.textContent = place.category.toUpperCase().replace('_', ' & ');
    sheetPlaceName.textContent = place.name;
    sheetPlaceLocation.textContent = `${place.neighborhood}, ${place.city} · 📍 ${formatDist(place.distanceMeters)}`;
    sheetPlaceDesc.textContent = place.description;

    sheetSchedule.textContent = place.scheduleText;
    sheetAccessibility.textContent = place.wheelchairAccessible
      ? '✅ Acceso verificado para sillas de ruedas y personas con movilidad reducida (rampas y pasillos amplios).'
      : '⚠️ Acceso con escalinatas o terreno irregular.';

    sheetCost.textContent = place.costDetail;

    const amenities = [];
    if (place.hasFood) amenities.push('🍽️ Venta de Comida / Cafetería');
    if (place.hasParking) amenities.push('🚗 Estacionamiento Vigilado');
    if (place.hasRestrooms) amenities.push('🚻 Baños Públicos');
    sheetAmenities.textContent = amenities.length > 0 ? amenities.join(' · ') : 'Espacio al aire libre';

    sheetActivitiesList.innerHTML = (place.activities || []).map((act) => `
      <div class="activity-chip">
        <span>✨</span>
        <span>${act}</span>
      </div>
    `).join('');

    btnNavigateMaps.href = place.googleMapsUrl || `https://maps.google.com/?q=${encodeURIComponent(place.name + ' Barquisimeto')}`;

    if (place.requiresBooking && place.bookingUrl) {
      btnBookingLink.href = place.bookingUrl;
      btnBookingLink.classList.remove('hidden');
    } else {
      btnBookingLink.classList.add('hidden');
    }

    sheetBackdrop.classList.remove('hidden');
  }

  closeSheetBtn.addEventListener('click', () => sheetBackdrop.classList.add('hidden'));
  sheetBackdrop.addEventListener('click', (e) => {
    if (e.target === sheetBackdrop) sheetBackdrop.classList.add('hidden');
  });

  // Bucle de Renderizado Celestial 360°
  function renderCelestialFrame() {
    smoothHeading = smoothAngle(smoothHeading, rawHeading, 0.22);
    smoothPitch = smoothPitch + (rawPitch - smoothPitch) * 0.22;
    smoothRoll = smoothRoll + (rawRoll - smoothRoll) * 0.22;

    const W = window.innerWidth;
    const H = window.innerHeight;
    const fovH = 75;
    const fovV = 95;
    const fX = (W / 2) / Math.tan((fovH / 2) * (Math.PI / 180));
    const fY = (H / 2) / Math.tan((fovV / 2) * (Math.PI / 180));

    const roundedHeading = Math.round(smoothHeading);
    headingText.textContent = `🧭 ${roundedHeading}° ${getCardinal(roundedHeading)}`;
    const effectivePitch = smoothPitch - horizonOffset;
    pitchAngleText.textContent = `· 📐 ${Math.round(effectivePitch)}°`;

    // Horizonte Artificial
    const horizonCenterY = H * 0.46;
    const horizonVisualY = horizonCenterY + Math.tan((effectivePitch * Math.PI) / 180) * fY;
    artificialHorizon.style.top = `${horizonVisualY.toFixed(1)}px`;
    artificialHorizon.style.transform = `rotate(${-smoothRoll.toFixed(1)}deg)`;

    if (effectivePitch < -16) {
      tiltUpGuide.classList.remove('hidden');
    } else {
      tiltUpGuide.classList.add('hidden');
    }

    // Proyección de pines turísticos en el cielo
    let radarHTML = '';
    const maxRadarRange = Math.min(maxDistanceMeters, 20000);

    for (const { el, place } of renderedNodesMap.values()) {
      const deltaAzimuth = normalizeDelta(place.bearingDeg - smoothHeading);
      const deltaElevation = (place.stableElevationDeg || 18) - effectivePitch;

      // Radar orbital
      const angleRad = ((deltaAzimuth - 90) * Math.PI) / 180;
      const normDist = Math.min(1, place.distanceMeters / maxRadarRange);
      const rx = 22 + Math.cos(angleRad) * (normDist * 18);
      const ry = 22 + Math.sin(angleRad) * (normDist * 18);
      radarHTML += `<div class="radar-blip-dot" style="left:${rx}px; top:${ry}px; background:${place.pinColor || '#38bdf8'};"></div>`;

      if (Math.abs(deltaAzimuth) <= (fovH / 2) + 16 && Math.abs(deltaElevation) <= (fovV / 2) + 20) {
        const rawScreenX = (W / 2) + Math.tan(deltaAzimuth * (Math.PI / 180)) * fX;
        const rawScreenY = horizonCenterY - Math.tan(deltaElevation * (Math.PI / 180)) * fY;

        // CLAMPING CRÍTICO: nunca caen hacia el piso ni se pierden
        const safeScreenY = Math.max(76, Math.min(H - 110, rawScreenY));
        const safeScreenX = rawScreenX;

        const distRatio = Math.max(0.68, Math.min(1.4, 220 / Math.sqrt(place.distanceMeters)));
        const finalScale = distRatio * user3DScale;
        const rotY = -deltaAzimuth * 0.42;
        const edgeFade = Math.max(0.25, 1 - (Math.abs(deltaAzimuth) / (fovH * 0.58)));

        el.style.opacity = String(edgeFade.toFixed(2));
        el.style.zIndex = '20';
        el.style.pointerEvents = 'auto';
        el.style.transform = `translate3d(${safeScreenX.toFixed(1)}px, ${safeScreenY.toFixed(1)}px, 0) translate(-50%, -50%) scale(${finalScale.toFixed(2)}) rotateY(${rotY.toFixed(1)}deg)`;
      } else {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
      }
    }

    radarDotsContainer.innerHTML = radarHTML;
    requestAnimationFrame(renderCelestialFrame);
  }

  await initCamera();
  await fetchPlaces();
  renderCelestialFrame();
});
