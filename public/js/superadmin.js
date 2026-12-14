document.addEventListener('DOMContentLoaded', async () => {
  const pinLockModal = document.getElementById('pinLockModal');
  const pinInput = document.getElementById('pinInput');
  const unlockAdminBtn = document.getElementById('unlockAdminBtn');
  const pinAlert = document.getElementById('pinAlert');
  const lockDashboardBtn = document.getElementById('lockDashboardBtn');

  // DB Status Bar
  const dbStatusBar = document.getElementById('dbStatusBar');
  const dbStatusDot = document.getElementById('dbStatusDot');
  const dbStatusTitle = document.getElementById('dbStatusTitle');
  const dbStatusMeta = document.getElementById('dbStatusMeta');
  const refreshDbStatusBtn = document.getElementById('refreshDbStatusBtn');

  // Navegación
  const navButtons = document.querySelectorAll('.admin-nav-btn');
  const panes = document.querySelectorAll('.data-card');

  // Promos Elements
  const promoForm = document.getElementById('promoForm');
  const toggleNewPromoFormBtn = document.getElementById('toggleNewPromoFormBtn');
  const cancelPromoBtn = document.getElementById('cancelPromoBtn');
  const getCurrentGpsBtn = document.getElementById('getCurrentGpsBtn');
  const promosTableBody = document.getElementById('promosTableBody');
  const promoFormAlert = document.getElementById('promoFormAlert');

  // Places / Museums / Sponsors / Maps
  const placesTableBody = document.getElementById('placesTableBody');
  const museumsTableBody = document.getElementById('museumsTableBody');
  const toggleCeremonyGlobalBtn = document.getElementById('toggleCeremonyGlobalBtn');
  const toggleNewMuseumBtn = document.getElementById('toggleNewMuseumBtn');
  const newMuseumForm = document.getElementById('newMuseumForm');
  const cancelNewMuseumBtn = document.getElementById('cancelNewMuseumBtn');
  const sponsorsTableBody = document.getElementById('sponsorsTableBody');
  const sendGlobalPushBtn = document.getElementById('sendGlobalPushBtn');
  const kmlFileInput = document.getElementById('kmlFileInput');
  const processKmlBtn = document.getElementById('processKmlBtn');
  const kmlResult = document.getElementById('kmlResult');

  // Studio AR Elements
  const startLiveCameraBtn = document.getElementById('startLiveCameraBtn');
  const loadYumaSampleBtn = document.getElementById('loadYumaSampleBtn');
  const loadDemoSampleBtn = document.getElementById('loadDemoSampleBtn');
  const autoSquareCropToggle = document.getElementById('autoSquareCropToggle');
  const tabSourceCamera = document.getElementById('tabSourceCamera');
  const tabSourceUpload = document.getElementById('tabSourceUpload');
  const cameraSourceWrap = document.getElementById('cameraSourceWrap');
  const fileSourceWrap = document.getElementById('fileSourceWrap');
  const studioCameraVideo = document.getElementById('studioCameraVideo');
  const cameraFeedStatus = document.getElementById('cameraFeedStatus');
  const switchCameraBtn = document.getElementById('switchCameraBtn');
  const shutterCaptureBtn = document.getElementById('shutterCaptureBtn');
  const refreshGpsStudioBtn = document.getElementById('refreshGpsStudioBtn');
  const studioFileInput = document.getElementById('studioFileInput');
  const triggerFileSelectBtn = document.getElementById('triggerFileSelectBtn');

  const telemetryGpsText = document.getElementById('telemetryGpsText');
  const telemetryHeadingText = document.getElementById('telemetryHeadingText');
  const telemetryPitchText = document.getElementById('telemetryPitchText');
  const telemetryPrecisionText = document.getElementById('telemetryPrecisionText');

  const studioCvCanvas = document.getElementById('studioCvCanvas');
  const cvStatusBadge = document.getElementById('cvStatusBadge');
  const qualityScoreText = document.getElementById('qualityScoreText');
  const detectedShapeBadge = document.getElementById('detectedShapeBadge');
  const qualityMeterFill = document.getElementById('qualityMeterFill');
  const detectedPointsCount = document.getElementById('detectedPointsCount');
  const qualityAdviceText = document.getElementById('qualityAdviceText');
  const cvSensitivitySlider = document.getElementById('cvSensitivitySlider');
  const cvSensitivityVal = document.getElementById('cvSensitivityVal');

  // Experiencia AR
  const expCards = document.querySelectorAll('.exp-card');
  const subpaneVideo = document.getElementById('subpane-video');
  const subpaneAiAnim = document.getElementById('subpane-ai-anim');
  const subpane3d = document.getElementById('subpane-3d');

  const studioVideoInput = document.getElementById('studioVideoInput');
  const useYumaVideoBtn = document.getElementById('useYumaVideoBtn');
  const videoKeyMode = document.getElementById('videoKeyMode');
  const videoMotionMode = document.getElementById('videoMotionMode');
  const videoAlphaPreviewCanvas = document.getElementById('videoAlphaPreviewCanvas');

  const aiEffectStyle = document.getElementById('aiEffectStyle');
  const aiFloatingTitle = document.getElementById('aiFloatingTitle');
  const aiExportWebmCheck = document.getElementById('aiExportWebmCheck');
  const aiAnimPreviewCanvas = document.getElementById('aiAnimPreviewCanvas');

  const studio3dFileInput = document.getElementById('studio3dFileInput');

  const tName = document.getElementById('tName');
  const tMuseumSelect = document.getElementById('tMuseumSelect');
  const tZoneSelect = document.getElementById('tZoneSelect');
  const tPointsReward = document.getElementById('tPointsReward');
  const tDescription = document.getElementById('tDescription');
  const tBtn1Text = document.getElementById('tBtn1Text');
  const tBtn1Url = document.getElementById('tBtn1Url');
  const tBtn2Text = document.getElementById('tBtn2Text');
  const tBtn2Url = document.getElementById('tBtn2Url');

  const compileAndPublishBtn = document.getElementById('compileAndPublishBtn');
  const compileProgressBox = document.getElementById('compileProgressBox');
  const compileProgressFill = document.getElementById('compileProgressFill');
  const compileStatusLabel = document.getElementById('compileStatusLabel');
  const compilePercentLabel = document.getElementById('compilePercentLabel');
  const studioSuccessPanel = document.getElementById('studioSuccessPanel');
  const studioSuccessMeta = document.getElementById('studioSuccessMeta');
  const testInArBtn = document.getElementById('testInArBtn');
  const testInSimBtn = document.getElementById('testInSimBtn');
  const downloadMindBtn = document.getElementById('downloadMindBtn');
  const studioTargetsList = document.getElementById('studioTargetsList');
  const studioZoneTargetsCount = document.getElementById('studioZoneTargetsCount');

  const SUPERADMIN_PIN = '7777';

  // Estado
  let museums = [];
  let cameraStream = null;
  let activeFacingMode = 'environment';
  let studioCoords = { lat: 10.0641, lng: -69.3183, altitude: 560, precision: 'Calibrado' };
  let studioHeading = 0;
  let studioPitch = 15;
  let lastRawImg = null;
  let croppedTargetImg = null;
  let croppedTargetDataUrl = null;
  let detectedShape = 'Circular (Relieve)';
  let qualityPercent = 95;
  let selectedExpType = 'video';
  let selectedVideoBlob = null;
  let selectedVideoUrl = './demo/yuma-kasti-loop.mp4';
  let compiledMindBlob = null;

  // Verificación PIN
  if (sessionStorage.getItem('superadmin_unlocked') === 'true') {
    pinLockModal?.classList.add('hidden');
  }

  function attemptUnlock() {
    if (pinInput.value.trim() === SUPERADMIN_PIN) {
      sessionStorage.setItem('superadmin_unlocked', 'true');
      pinLockModal.classList.add('hidden');
      pinAlert.classList.add('hidden');
      loadAllData();
    } else {
      pinAlert.classList.remove('hidden');
      pinInput.value = '';
      pinInput.focus();
    }
  }

  unlockAdminBtn?.addEventListener('click', attemptUnlock);
  pinInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') attemptUnlock();
  });
  lockDashboardBtn?.addEventListener('click', () => {
    sessionStorage.removeItem('superadmin_unlocked');
    pinLockModal.classList.remove('hidden');
    pinInput.value = '';
  });

  // Cambio de Pestañas
  navButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      navButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const targetPaneId = `pane-${btn.dataset.tab}`;
      panes.forEach((p) => p.classList.toggle('hidden', p.id !== targetPaneId));
    });
  });

  // Estado DB
  async function renderDbStatus(force = true) {
    if (!window.DataClient) return;
    const h = await window.DataClient.checkHealth(force);
    if (h.dbConnected && h.provider === 'neon') {
      dbStatusBar.className = 'alert alert-ok';
      dbStatusDot.style.background = '#10b981';
      dbStatusTitle.textContent = 'Neon Postgres Conectado · En Vivo';
      const s = h.stats || {};
      dbStatusMeta.textContent = `Región ${h.region || 'iad1'} · ${h.latencyMs ?? 0} ms · ${s.museums ?? 0} sitios · ${s.targets ?? 0} objetivos`;
    } else {
      dbStatusBar.className = 'alert alert-warn';
      dbStatusDot.style.background = '#d97706';
      dbStatusTitle.textContent =
        h.provider === 'offline-desktop'
          ? 'Modo Escritorio Autónomo (IndexedDB + Seed)'
          : 'Almacenamiento Dual Activo (IndexedDB + LocalStorage Fallback)';
      dbStatusMeta.textContent = 'Los mapas .mind, videos e imágenes compilados se guardan localmente y funcionan de inmediato.';
    }
  }

  refreshDbStatusBtn?.addEventListener('click', () => renderDbStatus(true));

  // ==================== CARGA DE MUSEOS Y ZONAS EN STUDIO AR ====================
  async function refreshStudioMuseumSelectors(preferredMuseumId = null, preferredZoneId = null) {
    museums = window.DataClient
      ? await window.DataClient.getMuseums()
      : (window.OFFLINE_SEED?.museums || []);

    if (tMuseumSelect && museums.length) {
      tMuseumSelect.innerHTML = museums
        .map((m) => `<option value="${m.id}">${m.name} (${m.city})</option>`)
        .join('');
      const targetM = preferredMuseumId && museums.some((m) => m.id === preferredMuseumId)
        ? preferredMuseumId
        : museums[0].id;
      tMuseumSelect.value = targetM;
      populateStudioZones(preferredZoneId);
    }
    await renderMuseumsTable();
  }

  async function populateStudioZones(preferredZoneId = null) {
    const m = museums.find((item) => item.id === tMuseumSelect?.value) || museums[0];
    if (!m || !tZoneSelect) return;
    const zones = m.zones || [{ id: 'principal', name: 'Zona Principal' }];
    tZoneSelect.innerHTML = zones
      .map((z) => `<option value="${z.id}">${z.name}${z.mindFileUrl ? ' (.mind listo)' : ''}</option>`)
      .join('');
    if (preferredZoneId && zones.some((z) => z.id === preferredZoneId)) {
      tZoneSelect.value = preferredZoneId;
    } else {
      tZoneSelect.value = zones[0].id;
    }
    await renderStudioZoneTargets();
  }

  tMuseumSelect?.addEventListener('change', () => populateStudioZones());
  tZoneSelect?.addEventListener('change', () => renderStudioZoneTargets());

  async function renderStudioZoneTargets() {
    if (!studioTargetsList || !tMuseumSelect?.value) return;
    const list = window.DataClient
      ? await window.DataClient.getTargets(tMuseumSelect.value, tZoneSelect?.value)
      : [];
    if (studioZoneTargetsCount) studioZoneTargetsCount.textContent = String(list.length);

    if (!list.length) {
      studioTargetsList.innerHTML = '<p style="font-size:0.8rem; color:var(--muted);">Aún no hay objetivos en esta sala. Compila el primero arriba.</p>';
      return;
    }

    const htmlParts = [];
    for (const t of list) {
      const thumb = (window.DataClient ? await window.DataClient.resolveAssetUrl(t.imagePath) : t.imagePath) || './demo/yuma-kasti-target.jpg';
      htmlParts.push(`
        <div class="target-card">
          <img class="target-thumb" src="${thumb}" alt="${t.name}" />
          <div class="target-meta">
            <strong style="font-size:0.88rem; color:var(--ink);">${t.name}</strong>
            <div style="font-size:0.76rem; color:var(--muted);">${t.description || ''}</div>
            <div class="badges">
              <span class="badge mono-num">#${t.index}</span>
              <span class="badge badge-accent">${t.contentType.toUpperCase()}</span>
              ${t.renderConfig?.videoKeyMode && t.renderConfig.videoKeyMode !== 'none' ? `<span class="badge badge-ok">Sin Fondo (${t.renderConfig.videoKeyMode})</span>` : ''}
            </div>
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <a href="./ar.html?museumId=${encodeURIComponent(t.museumId)}&zoneId=${encodeURIComponent(t.zoneId)}&targetId=${encodeURIComponent(t.id)}" target="_blank" class="btn btn-primary btn-sm">Cámara AR</a>
            <a href="./ar.html?museumId=${encodeURIComponent(t.museumId)}&zoneId=${encodeURIComponent(t.zoneId)}&sim=1&targetId=${encodeURIComponent(t.id)}" target="_blank" class="btn btn-ghost btn-sm">Simular</a>
          </div>
        </div>
      `);
    }
    studioTargetsList.innerHTML = htmlParts.join('');
  }

  // ==================== PASO 1: CÁMARA Y VISIÓN ARTIFICIAL ====================
  tabSourceCamera?.addEventListener('click', () => {
    tabSourceCamera.className = 'btn btn-primary btn-sm';
    tabSourceUpload.className = 'btn btn-ghost btn-sm';
    cameraSourceWrap.classList.remove('hidden');
    fileSourceWrap.classList.add('hidden');
    initStudioCamera();
  });

  tabSourceUpload?.addEventListener('click', () => {
    tabSourceUpload.className = 'btn btn-primary btn-sm';
    tabSourceCamera.className = 'btn btn-ghost btn-sm';
    fileSourceWrap.classList.remove('hidden');
    cameraSourceWrap.classList.add('hidden');
    stopStudioCamera();
  });

  triggerFileSelectBtn?.addEventListener('click', () => studioFileInput?.click());

  async function initStudioCamera() {
    if (!navigator.mediaDevices?.getUserMedia) {
      if (cameraFeedStatus) cameraFeedStatus.textContent = 'Cámara no disponible en este entorno';
      return;
    }
    stopStudioCamera();
    try {
      if (cameraFeedStatus) cameraFeedStatus.textContent = 'Iniciando lente...';
      cameraStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: activeFacingMode }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false
      });
      if (studioCameraVideo) {
        studioCameraVideo.srcObject = cameraStream;
        await studioCameraVideo.play();
      }
      if (cameraFeedStatus) cameraFeedStatus.textContent = 'En vivo · Apunta al cuadro o pieza';
    } catch (err) {
      if (cameraFeedStatus) cameraFeedStatus.textContent = `Cámara bloqueada (${err.message})`;
    }
  }

  function stopStudioCamera() {
    if (cameraStream) {
      cameraStream.getTracks().forEach((t) => t.stop());
      cameraStream = null;
    }
  }

  startLiveCameraBtn?.addEventListener('click', () => {
    tabSourceCamera?.click();
    captureStudioTelemetry();
  });

  switchCameraBtn?.addEventListener('click', () => {
    activeFacingMode = activeFacingMode === 'environment' ? 'user' : 'environment';
    initStudioCamera();
  });

  function captureStudioTelemetry() {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          studioCoords.lat = Number(pos.coords.latitude.toFixed(6));
          studioCoords.lng = Number(pos.coords.longitude.toFixed(6));
          studioCoords.precision = pos.coords.accuracy ? `±${Math.round(pos.coords.accuracy)}m` : '±5m';
          if (telemetryGpsText) telemetryGpsText.textContent = `${studioCoords.lat}, ${studioCoords.lng}`;
          if (telemetryPrecisionText) telemetryPrecisionText.textContent = studioCoords.precision;
        },
        () => {},
        { enableHighAccuracy: true, timeout: 5000 }
      );
    }
    if (window.DeviceOrientationEvent) {
      window.addEventListener(
        'deviceorientation',
        (e) => {
          const compass = e.webkitCompassHeading ?? (e.alpha ? 360 - e.alpha : 0);
          studioHeading = Math.round(compass);
          studioPitch = e.beta ? Math.round(e.beta) : 15;
          if (telemetryHeadingText) telemetryHeadingText.textContent = `${studioHeading}°`;
          if (telemetryPitchText) telemetryPitchText.textContent = `${studioPitch}°`;
        },
        { once: true }
      );
    }
  }

  refreshGpsStudioBtn?.addEventListener('click', captureStudioTelemetry);

  function setTargetSourceImage(img) {
    lastRawImg = img;
    processSquareTargetCrop();
  }

  function processSquareTargetCrop() {
    if (!lastRawImg) return;
    const natW = lastRawImg.naturalWidth || lastRawImg.width;
    const natH = lastRawImg.naturalHeight || lastRawImg.height;
    const useCrop = Boolean(autoSquareCropToggle?.checked);

    const side = useCrop ? Math.min(natW, natH) : Math.max(natW, natH);
    const canvas = document.createElement('canvas');
    const outW = useCrop ? 768 : Math.min(768, natW);
    const outH = useCrop ? 768 : Math.round((outW * natH) / natW);
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, outW, outH);

    if (useCrop) {
      const sx = Math.floor((natW - side) / 2);
      const sy = Math.floor((natH - side) / 2);
      ctx.drawImage(lastRawImg, sx, sy, side, side, 0, 0, outW, outH);
    } else {
      ctx.drawImage(lastRawImg, 0, 0, outW, outH);
    }

    croppedTargetDataUrl = canvas.toDataURL('image/png', 0.94);
    const croppedImg = new Image();
    croppedImg.onload = () => {
      croppedTargetImg = croppedImg;
      runComputerVisionAnalysis();
    };
    croppedImg.src = croppedTargetDataUrl;
  }

  autoSquareCropToggle?.addEventListener('change', processSquareTargetCrop);

  shutterCaptureBtn?.addEventListener('click', () => {
    if (!studioCameraVideo || studioCameraVideo.readyState < 2) {
      alert('Inicia primero la cámara para capturar una fotografía.');
      return;
    }
    captureStudioTelemetry();
    const offCanvas = document.createElement('canvas');
    offCanvas.width = studioCameraVideo.videoWidth || 1280;
    offCanvas.height = studioCameraVideo.videoHeight || 720;
    offCanvas.getContext('2d').drawImage(studioCameraVideo, 0, 0, offCanvas.width, offCanvas.height);

    const img = new Image();
    img.onload = () => setTargetSourceImage(img);
    img.src = offCanvas.toDataURL('image/jpeg', 0.94);
  });

  studioFileInput?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const img = new Image();
      img.onload = () => setTargetSourceImage(img);
      img.src = evt.target.result;
    };
    reader.readAsDataURL(file);
  });

  loadYumaSampleBtn?.addEventListener('click', () => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      setTargetSourceImage(img);
      if (tName) tName.value = 'Medallón Arqueológico Yumá Kastí';
      selectExperienceType('video');
      selectedVideoUrl = './demo/yuma-kasti-loop.mp4';
      selectedVideoBlob = null;
      startVideoAlphaPreview(selectedVideoUrl);
    };
    img.src = './demo/yuma-kasti-target.jpg';
  });

  loadDemoSampleBtn?.addEventListener('click', () => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      setTargetSourceImage(img);
      if (tName) tName.value = 'Cuadro / Promo Interactiva AR';
      selectExperienceType('ai-anim');
    };
    img.src = './demo/burger-clean.jpg';
  });

  cvSensitivitySlider?.addEventListener('input', (e) => {
    if (cvSensitivityVal) cvSensitivityVal.textContent = e.target.value;
    if (croppedTargetImg) runComputerVisionAnalysis();
  });

  function runComputerVisionAnalysis() {
    if (!croppedTargetImg || !studioCvCanvas) return;
    const ctx = studioCvCanvas.getContext('2d');
    const W = studioCvCanvas.width;
    const H = studioCvCanvas.height;

    ctx.clearRect(0, 0, W, H);
    // Dibujar manteniendo aspecto centrado en fondo oscuro
    const scale = Math.min(W / croppedTargetImg.width, H / croppedTargetImg.height);
    const dw = croppedTargetImg.width * scale;
    const dh = croppedTargetImg.height * scale;
    const dx = (W - dw) / 2;
    const dy = (H - dh) / 2;
    ctx.drawImage(croppedTargetImg, dx, dy, dw, dh);

    const imgData = ctx.getImageData(0, 0, W, H);
    const data = imgData.data;
    const gray = new Float32Array(W * H);
    for (let i = 0; i < data.length; i += 4) {
      gray[i / 4] = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    }

    const sensitivity = Number(cvSensitivitySlider?.value || 30);
    const step = 4;
    const points = [];
    let minX = W, minY = H, maxX = 0, maxY = 0;

    for (let y = step * 2; y < H - step * 2; y += step) {
      for (let x = step * 2; x < W - step * 2; x += step) {
        const idx = y * W + x;
        const gx = (gray[idx + 1] - gray[idx - 1]) * 2 + (gray[idx - W + 1] - gray[idx - W - 1]);
        const gy = (gray[idx + W] - gray[idx - W]) * 2 + (gray[idx + W + 1] - gray[idx - W + 1]);
        const grad = Math.sqrt(gx * gx + gy * gy);
        if (grad > sensitivity * 2.8) {
          const cornerScore = Math.abs(gx * gy) * 1.5;
          if (cornerScore > sensitivity * 3.4 || grad > sensitivity * 4.2) {
            points.push({ x, y });
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }
    }

    const bboxW = Math.max(20, maxX - minX);
    const bboxH = Math.max(20, maxY - minY);
    const ar = bboxW / bboxH;
    let shapeLabel = 'Cuadrangular (Lienzo / Placa)';
    if (ar >= 0.88 && ar <= 1.12) shapeLabel = 'Circular / Cuadrangular';
    else if (ar > 1.2) shapeLabel = 'Horizontal (Cuadro / Fachada)';
    else if (ar < 0.8) shapeLabel = 'Vertical (Retrato / Vitral)';
    detectedShape = shapeLabel;

    const ptsCount = points.length;
    const score = Math.min(98, Math.max(42, Math.round(28 + ptsCount * 0.2)));
    qualityPercent = score;

    ctx.fillStyle = 'rgba(11, 14, 20, 0.25)';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#34d399';
    for (const pt of points) {
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    if (points.length > 25) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(minX, minY, bboxW, bboxH);
    }

    if (detectedPointsCount) detectedPointsCount.textContent = `${ptsCount} puntos`;
    if (detectedShapeBadge) detectedShapeBadge.textContent = shapeLabel;
    if (qualityScoreText) {
      qualityScoreText.textContent = `${score}% · ${score >= 88 ? 'Estabilidad Alta' : score >= 70 ? 'Estabilidad Media' : 'Bajo Contraste'}`;
      qualityScoreText.style.color = score >= 88 ? '#059669' : score >= 70 ? '#d97706' : '#dc2626';
    }
    if (qualityMeterFill) qualityMeterFill.style.width = `${score}%`;
    if (qualityAdviceText) {
      qualityAdviceText.textContent = score >= 88 ? 'Apto para reconocimiento sobre mesa e iluminación variable.' : 'Aumenta contraste o reencuadra más cerca.';
    }
    if (cvStatusBadge) cvStatusBadge.textContent = `VALIDADO · ${ptsCount} PUNTOS`;
  }

  // ==================== PASO 2: EXPERIENCIA & PREVIEWS EN VIVO ====================
  function selectExperienceType(type) {
    selectedExpType = type;
    expCards.forEach((c) => c.classList.toggle('selected', c.dataset.type === type));
    subpaneVideo?.classList.toggle('hidden', type !== 'video');
    subpaneAiAnim?.classList.toggle('hidden', type !== 'ai-anim');
    subpane3d?.classList.toggle('hidden', type !== '3d');
  }

  expCards.forEach((card) => {
    card.addEventListener('click', () => selectExperienceType(card.dataset.type || 'video'));
  });

  // Preview de Video Transparente sobre Damero (Luma / Chroma Key en Canvas 2D)
  let previewVideoEl = null;
  let videoPreviewRaf = null;

  function startVideoAlphaPreview(srcUrl) {
    if (!videoAlphaPreviewCanvas) return;
    if (videoPreviewRaf) cancelAnimationFrame(videoPreviewRaf);
    if (!previewVideoEl) {
      previewVideoEl = document.createElement('video');
      previewVideoEl.loop = true;
      previewVideoEl.muted = true;
      previewVideoEl.playsInline = true;
      previewVideoEl.crossOrigin = 'anonymous';
    }
    previewVideoEl.src = srcUrl;
    previewVideoEl.play().catch(() => {});

    const ctx = videoAlphaPreviewCanvas.getContext('2d', { willReadFrequently: true });
    const W = videoAlphaPreviewCanvas.width;
    const H = videoAlphaPreviewCanvas.height;

    const renderLoop = () => {
      if (previewVideoEl.readyState >= 2) {
        ctx.clearRect(0, 0, W, H);
        ctx.drawImage(previewVideoEl, 0, 0, W, H);
        const mode = videoKeyMode?.value || 'black';
        if (mode !== 'none') {
          const frame = ctx.getImageData(0, 0, W, H);
          const d = frame.data;
          for (let i = 0; i < d.length; i += 4) {
            const r = d[i], g = d[i + 1], b = d[i + 2];
            if (mode === 'black') {
              const mx = Math.max(r, g, b);
              if (mx < 9) {
                d[i + 3] = 0;
              } else if (mx < 32) {
                d[i + 3] = Math.round(((mx - 9) / 23) * 255);
              }
            } else if (mode === 'green') {
              const ex = g - Math.max(r, b);
              if (ex > 24) d[i + 3] = Math.max(0, 255 - (ex - 24) * 5);
            }
          }
          ctx.putImageData(frame, 0, 0);
        }
      }
      videoPreviewRaf = requestAnimationFrame(renderLoop);
    };
    videoPreviewRaf = requestAnimationFrame(renderLoop);
  }

  studioVideoInput?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    selectedVideoBlob = file;
    selectedVideoUrl = URL.createObjectURL(file);
    startVideoAlphaPreview(selectedVideoUrl);
  });

  useYumaVideoBtn?.addEventListener('click', () => {
    selectedVideoBlob = null;
    selectedVideoUrl = './demo/yuma-kasti-loop.mp4';
    startVideoAlphaPreview(selectedVideoUrl);
  });

  // Preview de Animación IA Holográfica desde Foto en Canvas
  const aiParticles = Array.from({ length: 46 }, (_, i) => ({
    angle: (i / 46) * Math.PI * 2,
    radius: 105 + (i % 7) * 8,
    speed: 0.008 + (i % 5) * 0.003,
    size: 1.5 + (i % 3) * 1.1,
    phase: i * 0.6
  }));

  function renderAiAnimFrame(ctx, W, H, tSec) {
    ctx.clearRect(0, 0, W, H);
    const cx = W / 2;
    const cy = H / 2;
    const style = aiEffectStyle?.value || 'cosmic-gold';
    const title = (aiFloatingTitle?.value || '').trim();

    if (croppedTargetImg) {
      const baseR = Math.min(W, H) * 0.34;
      const pulseScale = 1 + Math.sin(tSec * 1.8) * 0.035;
      const tiltX = style === 'breathing-glow' ? 1 : Math.cos(tSec * 0.9) * 0.14 + 0.86;
      const drawW = baseR * 2 * pulseScale * tiltX;
      const drawH = baseR * 2 * pulseScale;

      ctx.save();
      // Halo dorado detrás de la pieza
      const grad = ctx.createRadialGradient(cx, cy, baseR * 0.5, cx, cy, baseR * 1.35);
      grad.addColorStop(0, 'rgba(245, 158, 11, 0.35)');
      grad.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, baseR * 1.35, 0, Math.PI * 2);
      ctx.fill();

      // Recorte circular limpio de la figura o cuadro
      ctx.beginPath();
      if (style === 'cosmic-gold') {
        ctx.ellipse(cx, cy, drawW / 2, drawH / 2, 0, 0, Math.PI * 2);
      } else {
        ctx.roundRect(cx - drawW / 2, cy - drawH / 2, drawW, drawH, 12);
      }
      ctx.clip();
      ctx.drawImage(croppedTargetImg, cx - drawW / 2, cy - drawH / 2, drawW, drawH);
      ctx.restore();
    }

    if (style === 'cosmic-gold') {
      // Órbitas de partículas luminosas
      ctx.save();
      for (const p of aiParticles) {
        const a = p.angle + tSec * p.speed * 60;
        const px = cx + Math.cos(a) * p.radius * 1.15;
        const py = cy + Math.sin(a) * p.radius * 0.42;
        const alpha = 0.4 + 0.5 * Math.sin(tSec * 3 + p.phase);
        ctx.fillStyle = `rgba(251, 191, 36, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if (title) {
      ctx.save();
      ctx.font = '700 18px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fbbf24';
      ctx.shadowColor = 'rgba(0,0,0,0.85)';
      ctx.shadowBlur = 8;
      const ty = cy + Math.sin(tSec * 1.5) * 6 - Math.min(W, H) * 0.39;
      ctx.fillText(title, cx, Math.max(24, ty));
      ctx.restore();
    }
  }

  function startAiCanvasLoop() {
    if (!aiAnimPreviewCanvas) return;
    const ctx = aiAnimPreviewCanvas.getContext('2d');
    const tick = (now) => {
      if (!subpaneAiAnim?.classList.contains('hidden')) {
        renderAiAnimFrame(ctx, aiAnimPreviewCanvas.width, aiAnimPreviewCanvas.height, now * 0.001);
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  startAiCanvasLoop();

  // Graba un clip WebM transparente real con fondo negro para usar en el shader sin fondo
  async function recordAiCanvasClipWebm(durationMs = 4000) {
    const recCanvas = document.createElement('canvas');
    recCanvas.width = 640;
    recCanvas.height = 360;
    const rCtx = recCanvas.getContext('2d');
    const stream = recCanvas.captureStream(24);
    const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp8') ? 'video/webm;codecs=vp8' : 'video/webm';
    const recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 1800000 });
    const chunks = [];
    recorder.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };

    const startTime = performance.now();
    let active = true;
    const drawTick = () => {
      if (!active) return;
      rCtx.fillStyle = '#000000';
      rCtx.fillRect(0, 0, recCanvas.width, recCanvas.height);
      const t = (performance.now() - startTime) * 0.001;
      renderAiAnimFrame(rCtx, recCanvas.width, recCanvas.height, t);
      requestAnimationFrame(drawTick);
    };
    drawTick();

    recorder.start();
    await new Promise((r) => setTimeout(r, durationMs));
    active = false;
    return await new Promise((resolve) => {
      recorder.onstop = () => resolve(new Blob(chunks, { type: mime }));
      recorder.stop();
    });
  }

  // ==================== PASO 3: COMPILACIÓN REAL .MIND & PUBLICACIÓN ====================
  function setCompileProgress(pct, label) {
    const cleanPct = Math.max(0, Math.min(100, Math.round(pct)));
    if (compileProgressFill) compileProgressFill.style.width = `${cleanPct}%`;
    if (compilePercentLabel) compilePercentLabel.textContent = `${cleanPct}%`;
    if (compileStatusLabel && label) compileStatusLabel.textContent = label;
  }

  function loadImgFromUrl(url) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('No se pudo cargar imagen: ' + url));
      img.src = url;
    });
  }

  compileAndPublishBtn?.addEventListener('click', async () => {
    if (!croppedTargetImg || !croppedTargetDataUrl) {
      alert('Primero captura o sube la imagen del cuadro o pieza en el Paso 1.');
      return;
    }

    const museumId = tMuseumSelect?.value;
    const zoneId = tZoneSelect?.value;
    if (!museumId) {
      alert('Selecciona un sitio o exhibición destino.');
      return;
    }

    compileAndPublishBtn.disabled = true;
    compileProgressBox?.classList.remove('hidden');
    studioSuccessPanel?.classList.add('hidden');
    setCompileProgress(8, 'Cargando compilador MindAR 1.2.5...');

    try {
      // 1. Preparar Media / Animación IA si aplica
      let contentType = selectedExpType;
      let mediaUrl = null;
      const renderConfig = {
        videoKeyMode: videoKeyMode?.value || 'black',
        motionMode: videoMotionMode?.value || 'spin-float',
        aiEffect: aiEffectStyle?.value || 'cosmic-gold',
        titleOverlay: aiFloatingTitle?.value?.trim() || ''
      };

      const imageBlob = await (await fetch(croppedTargetDataUrl)).blob();
      setCompileProgress(15, 'Guardando imagen objetivo calibrada...');
      const uploadedTargetImg = await window.DataClient.uploadMediaBlob(imageBlob, 'target.png', 'image/png');
      const finalImagePath = uploadedTargetImg.url;

      if (selectedExpType === 'video') {
        if (selectedVideoBlob) {
          setCompileProgress(22, 'Subiendo video transparente al almacenamiento...');
          const up = await window.DataClient.uploadMediaBlob(selectedVideoBlob, selectedVideoBlob.name || 'holo.mp4', selectedVideoBlob.type || 'video/mp4');
          mediaUrl = up.url;
        } else {
          mediaUrl = selectedVideoUrl || './demo/yuma-kasti-loop.mp4';
        }
      } else if (selectedExpType === 'ai-anim') {
        if (aiExportWebmCheck?.checked && typeof MediaRecorder !== 'undefined') {
          setCompileProgress(20, 'Renderizando clip holográfico IA en WebM (4s)...');
          const webmBlob = await recordAiCanvasClipWebm(4000);
          const up = await window.DataClient.uploadMediaBlob(webmBlob, 'ai-hologram.webm', webmBlob.type);
          contentType = 'video';
          mediaUrl = up.url;
          renderConfig.videoKeyMode = 'black';
          renderConfig.motionMode = 'spin-float';
        } else {
          contentType = 'image';
          mediaUrl = finalImagePath;
        }
      } else if (selectedExpType === '3d') {
        const glbFile = studio3dFileInput?.files?.[0];
        if (glbFile) {
          setCompileProgress(22, 'Guardando modelo 3D...');
          const up = await window.DataClient.uploadMediaBlob(glbFile, glbFile.name, glbFile.type || 'model/gltf-binary');
          mediaUrl = up.url;
        } else {
          mediaUrl = 'builtin:sculpture';
        }
      } else {
        contentType = 'menu';
        mediaUrl = null;
      }

      // 2. Obtener objetivos previos de la zona para NO sobrescribirlos y compilarlos juntos
      setCompileProgress(30, 'Sincronizando objetivos previos de la sala...');
      const existingTargets = await window.DataClient.getTargets(museumId, zoneId);
      const compileImgs = [];
      for (const et of existingTargets) {
        try {
          const resUrl = await window.DataClient.resolveAssetUrl(et.imagePath);
          if (resUrl) compileImgs.push(await loadImgFromUrl(resUrl));
        } catch {
          // Omitir si alguna miniatura previa no está disponible
        }
      }
      const nextIndex = compileImgs.length;
      compileImgs.push(croppedTargetImg);

      // 3. Compilar con módulo oficial MindAR 1.2.5
      setCompileProgress(35, `Compilando ${compileImgs.length} imagen(es) en archivo .mind...`);
      const mod = await import('https://cdn.jsdelivr.net/npm/mind-ar@1.2.5/dist/mindar-image.prod.js');
      const Compiler = mod.Compiler || window.MINDAR?.IMAGE?.Compiler;
      if (!Compiler) throw new Error('No se pudo inicializar Compiler de MindAR.');

      const compiler = new Compiler();
      await compiler.compileImageTargets(compileImgs, (progress) => {
        const norm = progress <= 1 ? progress * 100 : progress;
        const pct = 35 + Math.round((Math.min(100, norm) / 100) * 52);
        setCompileProgress(pct, `Calculando descriptores espaciales (${Math.min(100, Math.round(norm))}%)...`);
      });

      const exportedBuffer = await compiler.exportData();
      compiledMindBlob = new Blob([exportedBuffer], { type: 'application/octet-stream' });

      // 4. Registrar target + subir .mind a la zona
      setCompileProgress(90, 'Publicando .mind y metadatos...');
      const targetName = tName?.value.trim() || 'Objetivo AR';
      const desc = tDescription?.value.trim() || '';
      const targetPayload = {
        name: targetName,
        museumId,
        zoneId,
        index: nextIndex,
        contentType,
        mediaUrl,
        imagePath: finalImagePath,
        scale: contentType === 'video' ? '1.35 1.35 1.35' : '0.85 0.85 0.85',
        rotation: '0 0 0',
        position: contentType === 'video' ? '0 0 0.22' : '0 0 0.12',
        renderConfig,
        pointsReward: Number(tPointsReward?.value || 100),
        menuItems: [
          { label: tBtn1Text?.value.trim() || 'Detalles', detail: tBtn1Url?.value.trim() || desc },
          { label: tBtn2Text?.value.trim() || 'Ubicación', detail: tBtn2Url?.value.trim() || '' }
        ].filter((item) => item.label),
        geo: {
          lat: studioCoords.lat,
          lng: studioCoords.lng,
          altitude: studioCoords.altitude,
          heading: studioHeading,
          pitch: studioPitch,
          shape: detectedShape,
          qualityScore: qualityPercent
        },
        languages: {
          es: { title: targetName, transcript: desc },
          en: { title: targetName, transcript: desc },
          pt: { title: targetName, transcript: desc }
        }
      };

      const savedTargetRes = await window.DataClient.saveTarget(targetPayload);
      const savedMindRes = await window.DataClient.saveMindForZone(museumId, zoneId, compiledMindBlob);
      const createdTarget = savedTargetRes.target;

      setCompileProgress(100, 'Compilación y publicación finalizadas');

      if (testInArBtn) {
        testInArBtn.href = `./ar.html?museumId=${encodeURIComponent(museumId)}&zoneId=${encodeURIComponent(zoneId)}&targetId=${encodeURIComponent(createdTarget.id)}`;
      }
      if (testInSimBtn) {
        testInSimBtn.href = `./ar.html?museumId=${encodeURIComponent(museumId)}&zoneId=${encodeURIComponent(zoneId)}&sim=1&targetId=${encodeURIComponent(createdTarget.id)}`;
      }
      if (studioSuccessMeta) {
        const kb = Math.round(compiledMindBlob.size / 1024);
        studioSuccessMeta.textContent = `Mapa .mind de ${kb} KB guardado vía ${savedMindRes.storage === 'neon' ? 'Neon Postgres' : 'IndexedDB local'}. Listo para apuntar con la cámara.`;
      }

      studioSuccessPanel?.classList.remove('hidden');
      await refreshStudioMuseumSelectors(museumId, zoneId);
    } catch (err) {
      alert(`Error en Estudio AR: ${err.message}`);
    } finally {
      compileAndPublishBtn.disabled = false;
    }
  });

  downloadMindBtn?.addEventListener('click', () => {
    if (!compiledMindBlob) return;
    const filename = `${(tName?.value || 'target-ar').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.mind`;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(compiledMindBlob);
    a.download = filename;
    a.click();
  });

  // ==================== GESTIÓN MUSEOS, PROMOS, SITIOS, SPONSORS, KML ====================
  toggleNewMuseumBtn?.addEventListener('click', () => newMuseumForm?.classList.toggle('hidden'));
  cancelNewMuseumBtn?.addEventListener('click', () => newMuseumForm?.classList.add('hidden'));

  newMuseumForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const created = await window.DataClient.saveMuseum({
      name: document.getElementById('nmName').value.trim(),
      siteType: document.getElementById('nmType').value,
      city: document.getElementById('nmCity').value.trim(),
      description: document.getElementById('nmDesc').value.trim()
    });
    newMuseumForm.reset();
    newMuseumForm.classList.add('hidden');
    await refreshStudioMuseumSelectors(created.id);
    await renderDbStatus(true);
  });

  async function renderMuseumsTable() {
    if (!museumsTableBody) return;
    if (!museums.length) {
      museumsTableBody.innerHTML = '<tr><td colspan="6" style="text-align:center;">Sin sitios registrados.</td></tr>';
      return;
    }
    museumsTableBody.innerHTML = museums
      .map((m) => {
        const hasMind = Boolean(m.mindFileUrl || (m.zones || []).some((z) => z.mindFileUrl));
        return `
          <tr>
            <td><strong>${m.name}</strong></td>
            <td><span class="badge">${m.siteType}</span></td>
            <td>${m.city}</td>
            <td><span class="badge ${hasMind ? 'badge-ok' : 'badge-warn'}">${hasMind ? 'Compilado' : 'Pendiente'}</span></td>
            <td><span class="badge ${m.ceremonyStatus?.isQuietActive ? 'badge-warn' : ''}">${m.ceremonyStatus?.isQuietActive ? 'Silenciado' : 'Normal'}</span></td>
            <td>
              <a href="./ar.html?museumId=${encodeURIComponent(m.id)}" target="_blank" class="btn btn-primary btn-sm">Abrir AR</a>
            </td>
          </tr>
        `;
      })
      .join('');
  }

  toggleCeremonyGlobalBtn?.addEventListener('click', async () => {
    const m = museums[0];
    if (!m) return;
    const nextState = !Boolean(m.ceremonyMode?.active);
    await window.DataClient.saveCeremony(m.id, { active: nextState });
    await refreshStudioMuseumSelectors();
  });

  // Promos CRUD
  toggleNewPromoFormBtn?.addEventListener('click', () => promoForm?.classList.toggle('hidden'));
  cancelPromoBtn?.addEventListener('click', () => promoForm?.classList.add('hidden'));

  getCurrentGpsBtn?.addEventListener('click', () => {
    if (!navigator.geolocation) return;
    getCurrentGpsBtn.textContent = 'Obteniendo...';
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        document.getElementById('pLat').value = pos.coords.latitude.toFixed(6);
        document.getElementById('pLng').value = pos.coords.longitude.toFixed(6);
        getCurrentGpsBtn.textContent = 'GPS Capturado';
        setTimeout(() => { getCurrentGpsBtn.textContent = 'Tomar GPS Actual'; }, 2000);
      },
      () => { getCurrentGpsBtn.textContent = 'Tomar GPS Actual'; },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  });

  promoForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    let imageUrl = './demo/burger-clean.jpg';
    const fileInput = document.getElementById('pImageFile');
    if (fileInput?.files?.[0]) {
      const up = await window.DataClient.uploadMediaBlob(
        fileInput.files[0],
        fileInput.files[0].name || 'promo.webp',
        fileInput.files[0].type || 'image/webp'
      );
      imageUrl = up.url;
    }
    const payload = {
      id: `promo-${Date.now().toString(36)}`,
      businessName: document.getElementById('pBusinessName').value.trim(),
      promoHeadline: document.getElementById('pPromoHeadline').value.trim(),
      promoSubline: document.getElementById('pSubline').value.trim(),
      category: document.getElementById('pCategory').value,
      foodGroup: ['hamburguesas', 'sushi', 'shawarma', 'perros_calientes', 'pepitos', 'panaderias', 'postres', 'tortas', 'cafes'].includes(document.getElementById('pCategory').value),
      neighborhood: document.getElementById('pNeighborhood').value.trim(),
      city: document.getElementById('pCity').value.trim(),
      lat: Number(document.getElementById('pLat').value),
      lng: Number(document.getElementById('pLng').value),
      altitudeMeters: 28,
      priceUsd: Number(document.getElementById('pPriceUsd').value),
      originalPriceUsd: document.getElementById('pOriginalPriceUsd').value ? Number(document.getElementById('pOriginalPriceUsd').value) : null,
      planTier: document.getElementById('pPlanTier').value,
      pinColor: '#E11D48',
      iconEmoji: '🔥',
      imageUrl,
      menuItems: [{ id: 'item-1', name: document.getElementById('pPromoHeadline').value.trim(), description: document.getElementById('pSubline').value.trim(), priceUsd: Number(document.getElementById('pPriceUsd').value) }],
      miPedidoUrl: document.getElementById('pMiPedidoUrl').value.trim(),
      whatsappPhone: document.getElementById('pWhatsapp').value.trim(),
      pagoMasterEnabled: document.getElementById('pPagoMaster').checked,
      active: true
    };
    try {
      if (window.DataClient.canUseHttpApi()) {
        await fetch('./api/promos', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      }
      promoForm.reset();
      promoForm.classList.add('hidden');
      await loadPromos();
    } catch (err) {
      if (promoFormAlert) {
        promoFormAlert.textContent = err.message;
        promoFormAlert.className = 'alert alert-error';
        promoFormAlert.classList.remove('hidden');
      }
    }
  });

  async function loadPromos() {
    if (!promosTableBody) return;
    let list = (window.OFFLINE_SEED && window.OFFLINE_SEED.promos) || [];
    if (window.DataClient?.canUseHttpApi()) {
      try {
        list = await (await fetch('./api/promos')).json();
      } catch {}
    }
    promosTableBody.innerHTML = list
      .map(
        (p) => `
      <tr>
        <td><strong>${p.businessName}</strong></td>
        <td><span class="badge badge-accent">${p.promoHeadline}</span></td>
        <td>${p.category}</td>
        <td><span class="badge">${String(p.planTier || 'basic').toUpperCase()}</span></td>
        <td class="mono-num"><strong>$${Number(p.priceUsd).toFixed(2)}</strong></td>
        <td>${p.neighborhood || p.city}</td>
        <td><button type="button" class="btn btn-danger btn-sm delete-promo-btn" data-id="${p.id}">Eliminar</button></td>
      </tr>`
      )
      .join('');
    promosTableBody.querySelectorAll('.delete-promo-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm('¿Eliminar promoción?')) return;
        await fetch(`./api/promos?id=${encodeURIComponent(btn.dataset.id)}`, { method: 'DELETE' }).catch(() => {});
        loadPromos();
      });
    });
  }

  async function loadPlaces() {
    if (!placesTableBody) return;
    let list = (window.OFFLINE_SEED && window.OFFLINE_SEED.places) || [];
    if (window.DataClient?.canUseHttpApi()) {
      try {
        list = await (await fetch('./api/places')).json();
      } catch {}
    }
    placesTableBody.innerHTML = list
      .map(
        (p) => `
      <tr>
        <td><strong>${p.name}</strong></td>
        <td><span class="badge">${String(p.category || '').toUpperCase()}</span></td>
        <td><small>${p.scheduleText}</small></td>
        <td>${p.wheelchairAccessible ? 'Accesible' : 'Estándar'}</td>
        <td><strong>${p.costType === 'gratis' ? 'Gratis' : p.costType}</strong></td>
        <td><small>${p.neighborhood}</small></td>
        <td><a href="${p.googleMapsUrl}" target="_blank" rel="noopener" class="btn btn-ghost btn-sm">Maps</a></td>
      </tr>`
      )
      .join('');
  }

  async function loadSponsors() {
    if (!sponsorsTableBody) return;
    let list = (window.OFFLINE_SEED && window.OFFLINE_SEED.sponsors) || [];
    if (window.DataClient?.canUseHttpApi()) {
      try {
        list = await (await fetch('./api/sponsors')).json();
      } catch {}
    }
    sponsorsTableBody.innerHTML = list
      .map(
        (s) => `
      <tr>
        <td><strong>${s.name}</strong></td>
        <td>${s.tagline}</td>
        <td><span class="badge">${s.badge}</span></td>
        <td>${s.city}</td>
        <td><a href="${s.ctaUrl}" target="_blank" class="btn btn-ghost btn-sm">${s.ctaText}</a></td>
      </tr>`
      )
      .join('');
  }

  sendGlobalPushBtn?.addEventListener('click', () => {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('MuseoAR Studio · Alerta', { body: 'Notificación geolocalizada enviada.', icon: './demo/yuma-kasti-target.jpg' });
    } else {
      alert('Notificación lista: "Exhibición Yumá Kastí disponible en AR sobre mesa"');
    }
  });

  processKmlBtn?.addEventListener('click', async () => {
    const file = kmlFileInput?.files?.[0];
    if (!file) {
      alert('Selecciona un archivo .kml o .geojson primero.');
      return;
    }
    const txt = await file.text();
    kmlResult.textContent = `Archivo "${file.name}" leído (${txt.length} bytes). Usa Mapa Ciudad para visualizar o importar directamente.`;
  });

  async function loadAllData() {
    await renderDbStatus(true);
    await refreshStudioMuseumSelectors('museo-arqueologia-yuma-kasti');
    loadPromos();
    loadPlaces();
    loadSponsors();
    if (!lastRawImg) {
      loadYumaSampleBtn?.click();
    }
  }

  if (sessionStorage.getItem('superadmin_unlocked') === 'true') {
    loadAllData();
  }
});
