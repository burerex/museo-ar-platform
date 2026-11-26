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
  const soundToggleBtn = document.getElementById('soundToggleBtn');
  const mapModalToggleBtn = document.getElementById('mapModalToggleBtn');
  const cazadorHelpBtn = document.getElementById('cazadorHelpBtn');
  const radarDotsContainer = document.getElementById('radarDotsContainer');

  // Tools Drawer Elements
  const toggleToolsDrawerBtn = document.getElementById('toggleToolsDrawerBtn');
  const toolsDrawer = document.getElementById('toolsDrawer');
  const closeToolsDrawerBtn = document.getElementById('closeToolsDrawerBtn');
  const coachmarkToast = document.getElementById('coachmarkToast');
  const productSearchInput = document.getElementById('productSearchInput');
  const filteredCountBadge = document.getElementById('filteredCountBadge');
  const distSegmentsBar = document.getElementById('distSegmentsBar');
  const sizeScaleInput = document.getElementById('sizeScaleInput');
  const sizeScaleVal = document.getElementById('sizeScaleVal');
  const catsRail = document.getElementById('catsRail');

  // Bottom Dock
  const dockBadge = document.getElementById('dockBadge');
  const dockText = document.getElementById('dockText');
  const dockCta = document.getElementById('dockCta');

  // Sheet Modal Elements
  const sheetBackdrop = document.getElementById('sheetBackdrop');
  const closeSheetBtn = document.getElementById('closeSheetBtn');
  const sheetBadge = document.getElementById('sheetBadge');
  const sheetTitle = document.getElementById('sheetTitle');
  const sheetSub = document.getElementById('sheetSub');
  const sheetMenuItemsList = document.getElementById('sheetMenuItemsList');
  const cartBox = document.getElementById('cartBox');
  const cartTotalText = document.getElementById('cartTotalText');
  const cartItemsText = document.getElementById('cartItemsText');
  const btnMiPedido = document.getElementById('btnMiPedido');
  const btnWhatsApp = document.getElementById('btnWhatsApp');
  const btnPagoMaster = document.getElementById('btnPagoMaster');
  const btnMaps = document.getElementById('btnMaps');
  const pagoMasterBox = document.getElementById('pagoMasterBox');
  const pagoMasterDetails = document.getElementById('pagoMasterDetails');
  const confirmPagoMasterBtn = document.getElementById('confirmPagoMasterBtn');

  // Onboarding Modal Elements
  const cazadorIntroModal = document.getElementById('cazadorIntroModal');
  const startCazadorWithPermissionsBtn = document.getElementById('startCazadorWithPermissionsBtn');

  // 2D Map Modal Elements
  const mapModalBackdrop = document.getElementById('mapModalBackdrop');
  const closeMapModalBtn = document.getElementById('closeMapModalBtn');
  const recenterUserMapBtn = document.getElementById('recenterUserMapBtn');
  const mapModalSubtitle = document.getElementById('mapModalSubtitle');
  let leafletMap = null;
  let userMarker = null;
  let promoMarkersLayer = null;

  // Rubros comerciales reales
  const CATEGORIES = [
    { id: 'todos', label: '🔥 Todos' },
    { id: 'comidas', label: '🍽️ Comidas' },
    { id: 'hamburguesas', label: '🍔 Hamburguesas' },
    { id: 'sushi', label: '🍣 Sushi' },
    { id: 'shawarma', label: '🌯 Shawarma' },
    { id: 'perros_calientes', label: '🌭 Perros' },
    { id: 'pepitos', label: '🥖 Pepitos' },
    { id: 'panaderias', label: '🥐 Panaderías' },
    { id: 'postres', label: '🍨 Postres' },
    { id: 'tortas', label: '🎂 Tortas' },
    { id: 'cafes', label: '☕ Cafés' },
    { id: 'supermercados', label: '🛒 Supermercados' },
    { id: 'ferreterias', label: '🛠️ Ferreterías' },
    { id: 'lavanderias', label: '🧺 Lavanderías' },
    { id: 'autolavados', label: '🚗 Autolavados' },
    { id: 'cambio_aceite', label: '🛢️ Cambio de Aceite' }
  ];

  // Coordenadas base: Barquisimeto (Nueva Segovia / Pertutti)
  const DEMO_COORDS = { lat: 10.0704, lng: -69.2991 };
  let userCoords = { ...DEMO_COORDS };
  let useRealGps = false;

  let allPromos = [];
  let filteredPromos = [];
  let activeCategory = 'todos';
  let maxDistanceMeters = 5000;
  let user3DScale = 1.0;

  // Variables de Orientación con Suavizado Exponencial Anti-Jitter
  let rawHeading = 0;
  let smoothHeading = 0;
  let rawPitch = 24;
  let smoothPitch = 24;
  let rawRoll = 0;
  let smoothRoll = 0;

  let horizonOffset = 0;
  let hasAutoCalibrated = false;
  let compassEnabled = false;
  let manualDragOffset = 0;

  // Coachmarks flotantes temporales
  let coachmarkTimer = null;
  function showCoachmark(msg, icon = '✨', durationMs = 3500) {
    if (!coachmarkToast) return;
    if (coachmarkTimer) clearTimeout(coachmarkTimer);
    coachmarkToast.innerHTML = `<span style="font-size:1.15rem;">${icon}</span><span style="font-size:0.82rem; font-weight:800;">${msg}</span>`;
    coachmarkToast.classList.remove('hidden');
    coachmarkToast.style.opacity = '1';
    coachmarkToast.style.transform = 'translate(-50%, 0)';
    coachmarkTimer = setTimeout(() => {
      coachmarkToast.style.opacity = '0';
      coachmarkToast.style.transform = 'translate(-50%, -10px)';
      setTimeout(() => {
        coachmarkToast.classList.add('hidden');
      }, 400);
    }, durationMs);
  }

  function launchSequentialCoachmarks() {
    setTimeout(() => showCoachmark('Gira 360° mirando al cielo para cazar ofertas', '🧭', 3800), 1200);
    setTimeout(() => showCoachmark('Toca cualquier figura 3D para ver menú y precios', '🍔', 3800), 6000);
    setTimeout(() => showCoachmark('Pulsa 🎛️ Filtros para cambiar rubros o distancia', '🎛️', 3800), 10800);
  }

  // Toggle del Drawer de Herramientas
  toggleToolsDrawerBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    playGlassChime(720);
    triggerHaptic();
    const isNowCollapsed = toolsDrawer.classList.toggle('collapsed');
    toggleToolsDrawerBtn.classList.toggle('active', !isNowCollapsed);
  });

  closeToolsDrawerBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    toolsDrawer.classList.add('collapsed');
    toggleToolsDrawerBtn?.classList.remove('active');
  });

  let activeModalPromo = null;
  let cartItems = [];
  const renderedNodesMap = new Map();
  const cutoutCache = new Map();

  let sponsorsList = [];
  let currentSponsorIndex = 0;

  // Control de Sonido (Silencio / Activado)
  let isMuted = localStorage.getItem('cazador_sound_muted') === 'true';
  if (soundToggleBtn) soundToggleBtn.textContent = isMuted ? '🔇' : '🔊';

  soundToggleBtn?.addEventListener('click', () => {
    isMuted = !isMuted;
    localStorage.setItem('cazador_sound_muted', isMuted);
    soundToggleBtn.textContent = isMuted ? '🔇' : '🔊';
    if (!isMuted) playGlassChime(880);
  });

  // Sintetizador de Sonido Web Audio API (Chime Apple Glass)
  let audioCtx = null;
  function playGlassChime(freq = 680) {
    if (isMuted) return;
    try {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.4, audioCtx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.18, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.16);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.18);
    } catch {
      // Audio no permitido todavía
    }
  }

  function triggerHaptic() {
    if (typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate([15, 25]);
      } catch {}
    }
  }

  // Quitar fondo blanco exterior de imágenes
  function removeWhiteBg(imgUrl) {
    if (!imgUrl) return Promise.resolve(null);
    if (cutoutCache.has(imgUrl)) return cutoutCache.get(imgUrl);
    const p = new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          const w = Math.min(360, img.naturalWidth || 360);
          const h = Math.round((w * (img.naturalHeight || w)) / (img.naturalWidth || w));
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          const imgData = ctx.getImageData(0, 0, w, h);
          const d = imgData.data;

          const visited = new Uint8Array(w * h);
          const stack = [];
          for (let x = 0; x < w; x++) {
            stack.push(x, (h - 1) * w + x);
          }
          for (let y = 0; y < h; y++) {
            stack.push(y * w, y * w + (w - 1));
          }

          while (stack.length > 0) {
            const idx = stack.pop();
            if (visited[idx]) continue;
            visited[idx] = 1;
            const pxl = idx * 4;
            const r = d[pxl];
            const g = d[pxl + 1];
            const b = d[pxl + 2];
            if (r > 225 && g > 225 && b > 225) {
              d[pxl + 3] = 0;
              const x = idx % w;
              const y = (idx - x) / w;
              if (x > 0 && !visited[idx - 1]) stack.push(idx - 1);
              if (x < w - 1 && !visited[idx + 1]) stack.push(idx + 1);
              if (y > 0 && !visited[idx - w]) stack.push(idx - w);
              if (y < h - 1 && !visited[idx + w]) stack.push(idx + w);
            }
          }
          ctx.putImageData(imgData, 0, 0);
          resolve(canvas.toDataURL('image/png'));
        } catch {
          resolve(imgUrl);
        }
      };
      img.onerror = () => resolve(imgUrl);
      img.src = imgUrl;
    });
    cutoutCache.set(imgUrl, p);
    return p;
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

  // Suavizado circular de ángulos con normalización (-180 a +180)
  function smoothAngle(current, target, alpha = 0.14) {
    const diff = normalizeDelta(target - current);
    return (current + diff * alpha + 360) % 360;
  }

  // Iniciar cámara trasera a pantalla completa
  async function initCamera() {
    try {
      if (!navigator.mediaDevices?.getUserMedia) return;
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false
      });
      cameraVideo.srcObject = stream;
    } catch {
      // El fondo degradado celestial CSS queda visible si no hay cámara
    }
  }

  // Activación y calibración de brújula e inclinómetro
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
          // beta 90 = vertical mirando al frente. Elevar tokens ligeramente en el cielo
          rawPitch = e.beta - 65;
          if (!hasAutoCalibrated && Math.abs(rawPitch) < 45) {
            horizonOffset = rawPitch;
            hasAutoCalibrated = true;
          }
        }

        if (typeof e.gamma === 'number') {
          rawRoll = Math.max(-45, Math.min(45, e.gamma));
        }
      }, true);
    } catch {
      // Continuar con arrastre táctil manual si no hay giroscopio
    }
  }

  // Activación Real del GPS Satelital
  async function initRealGps() {
    if (!navigator.geolocation) {
      gpsStatusSub.textContent = '📍 Barquisimeto (Demo)';
      return;
    }
    gpsStatusSub.textContent = '🛰️ Conectando satélites GPS...';

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        userCoords = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude
        };
        useRealGps = true;
        const acc = pos.coords.accuracy ? Math.round(pos.coords.accuracy) : 3;
        gpsStatusSub.textContent = `📍 GPS Activo (${userCoords.lat.toFixed(4)}, ${userCoords.lng.toFixed(4)}) · ±${acc}m`;
        await fetchPromosFromApi();
        updateLeafletUserLocation();
      },
      (err) => {
        gpsStatusSub.textContent = `📍 Barquisimeto · Nueva Segovia (${err.message.includes('denied') ? 'Permiso GPS pendiente' : 'Sin GPS'})`;
        fetchPromosFromApi();
      },
      { enableHighAccuracy: true, timeout: 9000, maximumAge: 0 }
    );

    // Seguimiento en tiempo real mientras el usuario camina
    navigator.geolocation.watchPosition(
      (pos) => {
        userCoords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        const acc = pos.coords.accuracy ? Math.round(pos.coords.accuracy) : 3;
        gpsStatusSub.textContent = `📍 GPS Activo (${userCoords.lat.toFixed(4)}, ${userCoords.lng.toFixed(4)}) · ±${acc}m`;
        recomputePromos();
        updateLeafletUserLocation();
      },
      () => {},
      { enableHighAccuracy: true, maximumAge: 4000 }
    );
  }

  // Botón Calibrar: centra el horizonte y el rumbo en la vista del usuario
  calibrateBtn?.addEventListener('click', () => {
    horizonOffset = smoothPitch;
    manualDragOffset = 0;
    playGlassChime(1040);
    triggerHaptic();
    calibrateBtn.textContent = '✅ Calibrado';
    setTimeout(() => { calibrateBtn.textContent = '🎯 Calibrar'; }, 1600);
  });

  // Arrastre con dedo / mouse 360° para mirar alrededor
  let isDragging = false;
  let startX = 0;
  window.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button, a, input, .sheet-modal, .pin-smart-badge, .floating-tools-card')) return;
    if (toolsDrawer && !toolsDrawer.classList.contains('collapsed')) {
      toolsDrawer.classList.add('collapsed');
      toggleToolsDrawerBtn?.classList.remove('active');
    }
    isDragging = true;
    startX = e.clientX;
  });

  window.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const diff = e.clientX - startX;
    startX = e.clientX;
    const delta = -diff * 0.28;
    rawHeading = (rawHeading + delta + 360) % 360;
    if (compassEnabled) {
      manualDragOffset = (manualDragOffset + delta + 360) % 360;
    }
  });

  window.addEventListener('pointerup', () => { isDragging = false; });

  // Selector de Distancia por Segmentos Rápidos
  distSegmentsBar.querySelectorAll('.segment-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      playGlassChime(600);
      triggerHaptic();
      distSegmentsBar.querySelectorAll('.segment-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      maxDistanceMeters = Number(btn.dataset.dist);
      recomputePromos();
    });
  });

  // Buscador de Productos en Vivo
  productSearchInput?.addEventListener('input', () => {
    recomputePromos();
  });

  // Slider de Tamaño 3D
  sizeScaleInput.addEventListener('input', (e) => {
    user3DScale = Number(e.target.value);
    sizeScaleVal.textContent = `${user3DScale.toFixed(1)}x`;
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
      recomputePromos();
    });
  });

  // Consultar API de promos con geolocalización (y fallback offline/Electron)
  async function fetchPromosFromApi() {
    try {
      const targetCoords = useRealGps ? userCoords : DEMO_COORDS;
      if (window.DataClient && typeof window.DataClient.getPromos === 'function') {
        allPromos = await window.DataClient.getPromos(targetCoords.lat, targetCoords.lng);
      } else {
        const res = await fetch(`./api/promos?lat=${targetCoords.lat}&lng=${targetCoords.lng}`);
        allPromos = await res.json();
      }
    } catch {
      allPromos = (window.OFFLINE_SEED && window.OFFLINE_SEED.promos) || [];
    }
    await recomputePromos();
    updateLeafletMarkers();
  }

  // Filtrado y asignación de elevaciones estables (Anti-Solapamiento y Altitud en el Cielo)
  async function recomputePromos() {
    const q = (productSearchInput?.value || '').trim().toLowerCase();

    const list = allPromos
      .map((p) => {
        const dist = haversineMeters(userCoords.lat, userCoords.lng, p.lat, p.lng);
        const bearing = bearingDegrees(userCoords.lat, userCoords.lng, p.lat, p.lng);
        return { ...p, distanceMeters: dist, bearingDeg: bearing };
      })
      .filter((p) => {
        if (p.distanceMeters > maxDistanceMeters) return false;
        if (activeCategory !== 'todos') {
          if (activeCategory === 'comidas' && !p.foodGroup) return false;
          if (activeCategory !== 'comidas' && p.category !== activeCategory) return false;
        }
        if (q) {
          const matchName = (p.businessName || '').toLowerCase().includes(q);
          const matchHead = (p.promoHeadline || '').toLowerCase().includes(q);
          const matchSub = (p.promoSubline || '').toLowerCase().includes(q);
          const matchMenu = Array.isArray(p.menuItems) && p.menuItems.some((m) => (m.name || '').toLowerCase().includes(q));
          if (!matchName && !matchHead && !matchSub && !matchMenu) return false;
        }
        return true;
      });

    // 1. Priorizar: VIP destacados primero, luego comercios más cercanos
    list.sort((a, b) => {
      const tierA = a.planTier === 'vip' ? 2 : a.planTier === 'pro' ? 1 : 0;
      const tierB = b.planTier === 'vip' ? 2 : b.planTier === 'pro' ? 1 : 0;
      if (tierA !== tierB) return tierB - tierA;
      return a.distanceMeters - b.distanceMeters;
    });

    // 2. Limitar al TOP 5 en el cielo para evitar sobrecarga y superposición
    const topVisible = list.slice(0, 5);

    // 3. Ordenar por rumbo para aplicar repulsión angular y slots verticales
    topVisible.sort((a, b) => a.bearingDeg - b.bearingDeg);

    // Elevaciones celestes escalonadas (flotando bien arriba en el cielo: entre 24° y 40°)
    const skyElevationSlots = [28, 38, 22, 34, 26];
    for (let i = 0; i < topVisible.length; i++) {
      let slotIdx = i % skyElevationSlots.length;
      let azOffset = 0;
      if (i > 0) {
        const prev = topVisible[i - 1];
        const angleDiff = Math.abs(normalizeDelta(topVisible[i].bearingDeg - prev.bearingDeg));
        if (angleDiff < 18) {
          // Separación vertical garantizada: escalonar al slot opuesto para cero colisión
          slotIdx = (prev.slotIdx + 2) % skyElevationSlots.length;
          azOffset = (i % 2 === 0 ? -4.5 : 4.5);
        }
      }
      topVisible[i].slotIdx = slotIdx;
      topVisible[i].displayAzimuth = (topVisible[i].bearingDeg + azOffset + 360) % 360;
      const tierBonus = topVisible[i].planTier === 'vip' ? 4 : 0;
      topVisible[i].stableElevationDeg = (skyElevationSlots[slotIdx] || 28) + tierBonus;
    }

    filteredPromos = topVisible;
    renderedNodesMap.clear();
    skyStage.innerHTML = '';

    if (filteredCountBadge) {
      filteredCountBadge.textContent = `${filteredPromos.length} oferta(s)`;
    }

    if (filteredPromos.length === 0) {
      skyStage.innerHTML = `
        <div style="position:absolute; top:45%; left:50%; transform:translate(-50%,-50%); background:rgba(15,23,42,0.88); backdrop-filter:blur(16px); color:#fff; padding:16px 24px; border-radius:24px; text-align:center; max-width:320px; box-shadow:0 16px 36px rgba(0,0,0,0.4); border:1px solid rgba(255,255,255,0.2);">
          <strong style="font-size:0.95rem;">No hay promociones en este rango</strong>
          <p style="font-size:0.78rem; color:#94a3b8; margin-top:4px;">Aumenta la distancia o selecciona "🔥 Todos" para ver locales cercanos.</p>
        </div>
      `;
      return;
    }

    for (const p of filteredPromos) {
      const itemEl = document.createElement('div');
      itemEl.className = 'sky-promo-item';
      itemEl.id = `promo-${p.id}`;

      let productMarkup = `<span class="emoji-3d-elem">${p.iconEmoji || '🔥'}</span>`;
      if (p.imageUrl) {
        const cleanImg = await removeWhiteBg(p.imageUrl);
        productMarkup = `<img src="${cleanImg}" alt="${p.businessName}" class="product-3d-elem" />`;
      }

      const vipCrown = p.planTier === 'vip' ? `<div class="crown-vip-pill">👑 VIP DESTACADO</div>` : '';
      const oldPrice = p.originalPriceUsd ? `<span style="text-decoration:line-through; font-size:0.6rem; opacity:0.75;">$${p.originalPriceUsd.toFixed(2)}</span>` : '';

      // Token limpio en el cielo: Pin 3D + Smart Badge centrado directamente debajo (Cero solapamiento lateral)
      itemEl.innerHTML = `
        <div class="sky-token-3d" data-id="${p.id}">
          <div class="beacon-pulse-ring"></div>
          <div class="pin-3d-body" style="--pin-color: ${p.pinColor || '#e11d48'};">
            ${vipCrown}
            <div class="pin-drop-shape"></div>
            <div class="pin-window">${productMarkup}</div>
          </div>
          <div class="pin-smart-badge">
            <span class="badge-promo-head">${p.promoHeadline}</span>
            <span class="badge-biz-name">${p.businessName}</span>
            <div class="badge-price-dist">
              <span class="badge-price-val">$${p.priceUsd.toFixed(2)}</span>
              ${oldPrice}
              <span class="badge-dist-val">· ${formatDist(p.distanceMeters)}</span>
            </div>
            <span class="badge-tap-hint">👆 Toca para ver carta</span>
          </div>
        </div>
      `;

      // Al tocar la promo, abre inmediatamente la ficha completa en pantalla sin salir de la app
      const token = itemEl.querySelector('.sky-token-3d');
      token.addEventListener('click', (e) => {
        e.stopPropagation();
        playGlassChime(780);
        triggerHaptic();
        openModalSheet(p);
      });

      skyStage.appendChild(itemEl);
      renderedNodesMap.set(p.id, { el: itemEl, promo: p });
    }
  }

  // Modal completo de menú, carrito y pago en pantalla
  function openModalSheet(promo) {
    activeModalPromo = promo;
    cartItems = [];
    if (promo.menuItems?.length) {
      cartItems.push({ ...promo.menuItems[0], qty: 1 });
    }

    sheetBadge.textContent = promo.planTier === 'vip' ? '👑 DESTACADO VIP' : '⚡ ALIADO PRO';
    sheetTitle.textContent = `${promo.promoHeadline} · ${promo.businessName}`;
    sheetSub.textContent = `${promo.neighborhood || promo.city} · 📍 A ${formatDist(promo.distanceMeters)} de ti`;

    btnMiPedido.href = `${promo.miPedidoUrl || 'https://MiPedidoDigital.online'}?origen=cazador-ar`;
    btnMaps.href = `https://www.google.com/maps/dir/?api=1&destination=${promo.lat},${promo.lng}`;
    pagoMasterBox.classList.add('hidden');

    renderSheetMenu();
    sheetBackdrop.classList.remove('hidden');
  }

  function renderSheetMenu() {
    if (!activeModalPromo) return;
    const items = activeModalPromo.menuItems || [];
    sheetMenuItemsList.innerHTML = items.map((item) => {
      const inCart = cartItems.find((c) => c.id === item.id);
      const qty = inCart ? inCart.qty : 0;
      return `
        <div class="menu-item-row">
          <div style="flex:1;">
            <div style="display:flex; align-items:center; gap:6px;">
              <strong style="font-size:0.9rem;">${item.name}</strong>
              ${item.tag ? `<span class="dock-badge" style="background:#fee2e2; color:#b91c1c;">${item.tag}</span>` : ''}
            </div>
            <p style="font-size:0.75rem; color:#64748b; margin-top:2px;">${item.description || ''}</p>
            <strong style="color:#059669; font-size:0.88rem;">$${Number(item.priceUsd).toFixed(2)}</strong>
          </div>
          <button type="button" class="native-pill-btn add-to-cart-btn" data-id="${item.id}" style="${qty ? 'background:#007aff; color:#fff;' : 'background:#f1f5f9; color:#1e293b; border-color:#e2e8f0;'}">
            ${qty ? `+1 (${qty})` : '+ Pedir'}
          </button>
        </div>
      `;
    }).join('');

    sheetMenuItemsList.querySelectorAll('.add-to-cart-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        playGlassChime(820);
        triggerHaptic();
        const found = items.find((i) => i.id === btn.dataset.id);
        if (!found) return;
        const exist = cartItems.find((c) => c.id === found.id);
        if (exist) exist.qty++;
        else cartItems.push({ ...found, qty: 1 });
        renderSheetMenu();
      });
    });

    const total = cartItems.reduce((acc, c) => acc + Number(c.priceUsd) * c.qty, 0);
    const summary = cartItems.length > 0
      ? cartItems.map((c) => `${c.qty}x ${c.name} ($${(c.priceUsd * c.qty).toFixed(2)})`).join(', ')
      : `${activeModalPromo.promoHeadline} ($${activeModalPromo.priceUsd.toFixed(2)})`;

    if (cartItems.length > 0) {
      cartBox.classList.remove('hidden');
      cartItemsText.textContent = summary;
      cartTotalText.textContent = `$${total.toFixed(2)}`;
    } else {
      cartBox.classList.add('hidden');
    }

    const finalAmount = total > 0 ? total : activeModalPromo.priceUsd;
    const waText = encodeURIComponent(
      `¡Hola ${activeModalPromo.businessName}! Vi tu promo *${activeModalPromo.promoHeadline}* en Cazador de Promos AR.\n\nPedido: ${summary}\nTotal: $${finalAmount.toFixed(2)} USD\nQuiero confirmar el pedido y pagar con PagoMaster.`
    );
    btnWhatsApp.href = `https://wa.me/${(activeModalPromo.whatsappPhone || '').replace(/\D/g, '')}?text=${waText}`;
  }

  btnPagoMaster.addEventListener('click', () => {
    playGlassChime(700);
    triggerHaptic();
    if (!activeModalPromo) return;
    const total = cartItems.reduce((acc, c) => acc + Number(c.priceUsd) * c.qty, 0) || activeModalPromo.priceUsd;
    const ref = `PM-${Date.now().toString().slice(-6)}`;
    pagoMasterDetails.innerHTML = `Comercio: <strong>${activeModalPromo.businessName}</strong><br>Monto: <strong>$${total.toFixed(2)} USD</strong> (Pago Móvil / Zelle / Tarjeta)<br>Referencia de orden: <code>${ref}</code>`;
    pagoMasterBox.classList.remove('hidden');
  });

  confirmPagoMasterBtn.addEventListener('click', () => {
    playGlassChime(950);
    triggerHaptic();
    pagoMasterDetails.innerHTML = `✅ <strong>¡Orden lista para PagoMaster!</strong> Abriendo WhatsApp con el comercio...`;
    setTimeout(() => {
      window.open(btnWhatsApp.href, '_blank', 'noopener');
    }, 600);
  });

  closeSheetBtn.addEventListener('click', () => sheetBackdrop.classList.add('hidden'));
  sheetBackdrop.addEventListener('click', (e) => {
    if (e.target === sheetBackdrop) sheetBackdrop.classList.add('hidden');
  });

  // Modal de Mapa 2D
  function initLeafletMap() {
    if (leafletMap || typeof L === 'undefined') return;
    leafletMap = L.map('cazadorLeafletMap').setView([userCoords.lat, userCoords.lng], 15);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap'
    }).addTo(leafletMap);

    promoMarkersLayer = L.layerGroup().addTo(leafletMap);
    updateLeafletMarkers();
  }

  function updateLeafletUserLocation() {
    if (!leafletMap || typeof L === 'undefined') return;
    if (!userMarker) {
      userMarker = L.circleMarker([userCoords.lat, userCoords.lng], {
        radius: 9,
        color: '#ffffff',
        weight: 3,
        fillColor: '#007aff',
        fillOpacity: 1
      }).addTo(leafletMap).bindPopup('<strong>📍 Tu Ubicación Actual</strong>');
    } else {
      userMarker.setLatLng([userCoords.lat, userCoords.lng]);
    }
  }

  function updateLeafletMarkers() {
    if (!leafletMap || !promoMarkersLayer || typeof L === 'undefined') return;
    promoMarkersLayer.clearLayers();
    updateLeafletUserLocation();

    filteredPromos.forEach((p) => {
      const m = L.marker([p.lat, p.lng]).addTo(promoMarkersLayer);
      m.bindPopup(`
        <div style="font-family:-apple-system, sans-serif; min-width:180px;">
          <span style="background:#e11d48; color:#fff; font-size:0.68rem; font-weight:800; padding:2px 7px; border-radius:999px;">${p.promoHeadline}</span>
          <strong style="display:block; font-size:0.88rem; margin-top:4px;">${p.businessName}</strong>
          <div style="font-size:0.75rem; color:#64748b; margin:2px 0 6px;">📍 ${formatDist(p.distanceMeters)} · $${p.priceUsd.toFixed(2)}</div>
          <button type="button" class="open-from-map-btn" data-id="${p.id}" style="width:100%; padding:7px; background:linear-gradient(180deg,#fef08a 0%,#facc15 50%,#eab308 100%); color:#7c2d12; font-weight:900; border:2px solid #fff; border-radius:999px; cursor:pointer; font-size:0.74rem;">
            📋 Ver Menú y Pedir
          </button>
        </div>
      `);
    });

    setTimeout(() => {
      document.querySelectorAll('.open-from-map-btn').forEach((btn) => {
        btn.onclick = () => {
          const promo = filteredPromos.find((item) => item.id === btn.dataset.id);
          if (promo) {
            mapModalBackdrop.classList.add('hidden');
            openModalSheet(promo);
          }
        };
      });
    }, 120);
  }

  mapModalToggleBtn?.addEventListener('click', () => {
    mapModalBackdrop.classList.remove('hidden');
    if (mapModalSubtitle) {
      mapModalSubtitle.textContent = `Tu posición (${userCoords.lat.toFixed(4)}, ${userCoords.lng.toFixed(4)}) y locales cercanos`;
    }
    if (!leafletMap) {
      setTimeout(initLeafletMap, 180);
    } else {
      setTimeout(() => {
        leafletMap.invalidateSize();
        updateLeafletMarkers();
        leafletMap.setView([userCoords.lat, userCoords.lng], 15);
      }, 180);
    }
  });

  closeMapModalBtn?.addEventListener('click', () => mapModalBackdrop.classList.add('hidden'));
  recenterUserMapBtn?.addEventListener('click', () => {
    if (leafletMap) leafletMap.setView([userCoords.lat, userCoords.lng], 16);
  });

  // Modal de Bienvenida e Inicio con Permisos
  if (localStorage.getItem('cazador_intro_seen') !== 'true') {
    cazadorIntroModal?.classList.remove('hidden');
  }

  startCazadorWithPermissionsBtn?.addEventListener('click', async () => {
    localStorage.setItem('cazador_intro_seen', 'true');
    cazadorIntroModal?.classList.add('hidden');
    playGlassChime(880);
    triggerHaptic();
    await initCamera();
    await requestCompass();
    await initRealGps();
    horizonOffset = smoothPitch;
    hasAutoCalibrated = true;
    launchSequentialCoachmarks();
  });

  cazadorHelpBtn?.addEventListener('click', () => {
    cazadorIntroModal?.classList.remove('hidden');
  });

  // Bucle de Renderizado de Proyección AR a 60fps con Damping Anti-Jitter
  function renderCelestialFrame() {
    // 1. Suavizado de ángulos (elimina brincos al pasar por el Norte 360/0)
    smoothHeading = smoothAngle(smoothHeading, rawHeading, 0.12);

    const pitchDelta = rawPitch - smoothPitch;
    const clampedPitchDelta = Math.max(-6, Math.min(6, pitchDelta));
    smoothPitch = smoothPitch + clampedPitchDelta * 0.14;

    const rollDelta = rawRoll - smoothRoll;
    smoothRoll = smoothRoll + Math.max(-5, Math.min(5, rollDelta)) * 0.14;

    const W = window.innerWidth;
    const H = window.innerHeight;
    const fovH = 75; // campo visual horizontal
    const fovV = 95; // campo visual vertical
    const fX = (W / 2) / Math.tan((fovH / 2) * (Math.PI / 180));
    const fY = (H / 2) / Math.tan((fovV / 2) * (Math.PI / 180));

    // Actualizar Dynamic Island
    const roundedHeading = Math.round(smoothHeading);
    headingText.textContent = `🧭 ${roundedHeading}° ${getCardinal(roundedHeading)}`;
    const effectivePitch = smoothPitch - horizonOffset;
    pitchAngleText.textContent = `· 📐 ${Math.round(effectivePitch)}°`;

    // 2. Línea de Horizonte Artificial (Cuidada y Estable)
    const horizonCenterY = H * 0.52;
    const horizonVisualY = horizonCenterY + Math.tan((effectivePitch * Math.PI) / 180) * fY;
    artificialHorizon.style.top = `${horizonVisualY.toFixed(1)}px`;
    artificialHorizon.style.transform = `rotate(${-smoothRoll.toFixed(1)}deg)`;

    // Indicador si el usuario está mirando al suelo en lugar de al cielo
    if (effectivePitch < -16) {
      tiltUpGuide.classList.remove('hidden');
    } else {
      tiltUpGuide.classList.add('hidden');
    }

    // 3. Proyección de tokens en el cielo (Siempre por encima del horizonte)
    let radarHTML = '';
    const maxRadarRange = Math.min(maxDistanceMeters, 10000);

    for (const { el, promo } of renderedNodesMap.values()) {
      const targetAzimuth = promo.displayAzimuth !== undefined ? promo.displayAzimuth : promo.bearingDeg;
      const deltaAzimuth = normalizeDelta(targetAzimuth - smoothHeading);
      const deltaElevation = (promo.stableElevationDeg || 28) - effectivePitch;

      // Mini Radar
      const angleRad = ((deltaAzimuth - 90) * Math.PI) / 180;
      const normDist = Math.min(1, promo.distanceMeters / maxRadarRange);
      const rx = 22 + Math.cos(angleRad) * (normDist * 18);
      const ry = 22 + Math.sin(angleRad) * (normDist * 18);
      const dotColor = promo.planTier === 'vip' ? '#facc15' : promo.planTier === 'pro' ? '#38bdf8' : '#ffffff';
      radarHTML += `<div class="radar-blip-dot" style="left:${rx}px; top:${ry}px; background:${dotColor};"></div>`;

      // Proyección en pantalla
      if (Math.abs(deltaAzimuth) <= (fovH / 2) + 14 && Math.abs(deltaElevation) <= (fovV / 2) + 20) {
        const rawScreenX = (W / 2) + Math.tan(deltaAzimuth * (Math.PI / 180)) * fX;
        const rawScreenY = horizonCenterY - Math.tan(deltaElevation * (Math.PI / 180)) * fY;

        // SEGURIDAD CRÍTICA: Anclar en el tercio superior del cielo (nunca caer abajo)
        const safeScreenY = Math.max(88, Math.min(H * 0.62, rawScreenY));
        const safeScreenX = rawScreenX;

        // Escala con perspectiva de profundidad aérea real
        let distScale;
        if (promo.distanceMeters < 250) {
          distScale = 1.45; // Cerca: grande, imponente, muy nítido
        } else if (promo.distanceMeters < 800) {
          distScale = 1.18;
        } else if (promo.distanceMeters < 1800) {
          distScale = 0.92;
        } else if (promo.distanceMeters < 3500) {
          distScale = 0.72;
        } else {
          distScale = 0.55; // Lejano en el horizonte
        }

        const finalScale = distScale * user3DScale * (promo.planTier === 'vip' ? 1.08 : 0.94);
        const rotY = -deltaAzimuth * 0.38;
        const depthAlpha = promo.distanceMeters > 3000 ? 0.75 : 1.0;
        const edgeFade = Math.max(0.35, 1 - (Math.abs(deltaAzimuth) / (fovH * 0.58))) * depthAlpha;

        el.style.opacity = String(edgeFade.toFixed(2));
        el.style.zIndex = promo.planTier === 'vip' ? '28' : '16';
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

  // Cargar sponsors para el dock inferior
  async function loadSponsors() {
    try {
      sponsorsList = window.DataClient?.getSponsors
        ? await window.DataClient.getSponsors()
        : await (await fetch('./api/sponsors')).json();
      if (Array.isArray(sponsorsList) && sponsorsList.length > 0) {
        cycleSponsorDock();
        setInterval(cycleSponsorDock, 6000);
      }
    } catch {
      // Ignorar fallback
    }
  }

  function cycleSponsorDock() {
    if (!sponsorsList.length) return;
    const s = sponsorsList[currentSponsorIndex % sponsorsList.length];
    dockBadge.textContent = s.badge || 'DESTACADO';
    dockText.textContent = `${s.name} · ${s.tagline}`;
    dockCta.textContent = s.ctaText || 'Ver';
    const rawHref = s.ctaUrl || './cazador.html';
    dockCta.href = rawHref.startsWith('/') ? `.${rawHref}` : rawHref;
    currentSponsorIndex++;
  }

  // Arranque inicial
  await initCamera();
  await initRealGps();
  await loadSponsors();
  if (localStorage.getItem('cazador_intro_seen') === 'true') {
    launchSequentialCoachmarks();
  }
  renderCelestialFrame();
});
