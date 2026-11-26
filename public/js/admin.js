document.addEventListener('DOMContentLoaded', () => {
  const museumSelect = document.getElementById('museumSelect');
  const zoneSelect = document.getElementById('zoneSelect');
  const mindStatusBanner = document.getElementById('mindStatusBanner');
  const compileAllBtn = document.getElementById('compileAllBtn');
  const toggleNewZoneBtn = document.getElementById('toggleNewZoneBtn');
  const newZoneForm = document.getElementById('newZoneForm');
  const toggleNewMuseumBtn = document.getElementById('toggleNewMuseumBtn');
  const newMuseumForm = document.getElementById('newMuseumForm');
  const openMarkersLink = document.getElementById('openMarkersLink');

  const ceremonyActiveToggle = document.getElementById('ceremonyActiveToggle');
  const ceremonyBehavior = document.getElementById('ceremonyBehavior');
  const ceremonyMessage = document.getElementById('ceremonyMessage');
  const saveCeremonyBtn = document.getElementById('saveCeremonyBtn');

  const dbStatusBar = document.getElementById('dbStatusBar');
  const dbStatusDot = document.getElementById('dbStatusDot');
  const dbStatusTitle = document.getElementById('dbStatusTitle');
  const dbStatusMeta = document.getElementById('dbStatusMeta');
  const refreshDbStatusBtn = document.getElementById('refreshDbStatusBtn');

  async function renderDbStatus(force = true) {
    if (!window.DataClient) return;
    const h = await window.DataClient.checkHealth(force);
    if (h.dbConnected && h.provider === 'neon') {
      dbStatusBar.className = 'alert alert-ok';
      dbStatusDot.style.background = '#34c759';
      dbStatusDot.style.boxShadow = '0 0 0 4px rgba(52,199,89,0.22)';
      dbStatusTitle.textContent = '🟢 Neon Postgres · En vivo';
      const s = h.stats || {};
      dbStatusMeta.textContent = `Región ${h.region || 'iad1'} · ${h.latencyMs ?? 0} ms · ${s.museums ?? 0} sitios · ${s.targets ?? 0} objetivos · ${s.users ?? 0} afiliados`;
    } else {
      dbStatusBar.className = 'alert alert-warn';
      dbStatusDot.style.background = '#ff9500';
      dbStatusDot.style.boxShadow = '0 0 0 4px rgba(255,149,0,0.22)';
      dbStatusTitle.textContent = '🟡 Modo Fallback (localStorage)';
      dbStatusMeta.textContent = 'Base de datos Neon aún no conectada; cambios guardados localmente en este dispositivo.';
    }
  }

  if (refreshDbStatusBtn) {
    refreshDbStatusBtn.addEventListener('click', () => renderDbStatus(true));
  }

  const compileProgressBox = document.getElementById('compileProgressBox');
  const compileProgressFill = document.getElementById('compileProgressFill');
  const compileProgressText = document.getElementById('compileProgressText');

  const targetForm = document.getElementById('targetForm');
  const contentTypeSelect = document.getElementById('contentType');
  const mediaFileGroup = document.getElementById('mediaFileGroup');
  const mediaFileLabel = document.getElementById('mediaFileLabel');
  const mediaFileInput = document.getElementById('mediaFile');
  const scaleInput = document.getElementById('scaleInput');
  const saveTargetBtn = document.getElementById('saveTargetBtn');
  const formAlert = document.getElementById('formAlert');

  const addMenuItemBtn = document.getElementById('addMenuItemBtn');
  const menuItemsContainer = document.getElementById('menuItemsContainer');

  const targetsList = document.getElementById('targetsList');
  const targetsCount = document.getElementById('targetsCount');

  let museums = [];
  let currentMuseumId = null;
  let currentZoneId = null;
  let currentTargets = [];

  function showFormAlert(msg, type = 'ok') {
    formAlert.textContent = msg;
    formAlert.className = `alert ${type === 'error' ? 'alert-error' : 'alert-ok'}`;
    formAlert.classList.remove('hidden');
  }

  function hideFormAlert() {
    formAlert.classList.add('hidden');
  }

  // Cambiar etiquetas según tipo de contenido
  function updateMediaFieldUI() {
    const type = contentTypeSelect.value;
    if (type === '3d') {
      mediaFileGroup.classList.remove('hidden');
      mediaFileLabel.textContent = 'Modelo 3D (.glb/.gltf) — opcional (usa escultura 3D demo)';
      mediaFileInput.accept = '.glb,.gltf';
      scaleInput.value = '0.6 0.6 0.6';
    } else if (type === 'image') {
      mediaFileGroup.classList.remove('hidden');
      mediaFileLabel.textContent = 'Imagen flotante a mostrar (PNG/JPG/WebP) *';
      mediaFileInput.accept = 'image/*';
      scaleInput.value = '1 1 1';
    } else if (type === 'video') {
      mediaFileGroup.classList.remove('hidden');
      mediaFileLabel.textContent = 'Video flotante (MP4/WebM) *';
      mediaFileInput.accept = 'video/mp4,video/webm';
      scaleInput.value = '1.2 0.7 1';
    } else if (type === 'menu') {
      mediaFileGroup.classList.add('hidden');
      scaleInput.value = '1 1 1';
      if (menuItemsContainer.children.length === 0) {
        addMenuItemRow('Historia de la obra', 'Describe los datos históricos clave.');
      }
    }
  }

  contentTypeSelect.addEventListener('change', updateMediaFieldUI);

  // Filas dinámicas de botones de menú interactivo
  function addMenuItemRow(labelVal = '', detailVal = '') {
    const row = document.createElement('div');
    row.className = 'row-2';
    row.style.alignItems = 'center';
    row.innerHTML = `
      <input type="text" class="menu-item-label" placeholder="Texto del botón (ej. Ficha técnica)" value="${labelVal.replace(/"/g, '&quot;')}" />
      <div style="display:flex; gap:0.4rem;">
        <input type="text" class="menu-item-detail" placeholder="Contenido que se despliega al tocar" value="${detailVal.replace(/"/g, '&quot;')}" />
        <button type="button" class="btn btn-danger btn-sm remove-menu-row" title="Quitar">✕</button>
      </div>
    `;
    row.querySelector('.remove-menu-row').addEventListener('click', () => row.remove());
    menuItemsContainer.appendChild(row);
  }

  addMenuItemBtn.addEventListener('click', () => addMenuItemRow());

  // Tabs de idiomas
  document.querySelectorAll('#langTabs .tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#langTabs .tab-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const lang = btn.dataset.lang;
      document.querySelectorAll('.lang-pane').forEach((pane) => {
        pane.classList.toggle('hidden', pane.dataset.pane !== lang);
      });
    });
  });

  function populateZonesAndCeremony() {
    const museum = museums.find((m) => m.id === currentMuseumId);
    if (!museum) return;
    const zones = museum.zones || [];
    zoneSelect.innerHTML = zones
      .map((z) => `<option value="${z.id}">${z.name}${z.beaconId ? ` · 📡 ${z.beaconId}` : ''}</option>`)
      .join('');
    if (currentZoneId && zones.some((z) => z.id === currentZoneId)) {
      zoneSelect.value = currentZoneId;
    } else {
      currentZoneId = zones[0]?.id || null;
      if (currentZoneId) zoneSelect.value = currentZoneId;
    }

    const cm = museum.ceremonyMode || {};
    ceremonyActiveToggle.checked = Boolean(cm.active);
    ceremonyBehavior.value = cm.behavior || 'mute_only';
    ceremonyMessage.value = cm.message || '';
  }

  // Cargar sitios (Neon Postgres con fallback a localStorage)
  async function loadMuseums(preferredId = null, preferredZoneId = null) {
    museums = await window.DataClient.getMuseums();
    const icons = { museum: 'Museo', church: 'Iglesia', monument: 'Monumento', partner: 'Comercio' };
    museumSelect.innerHTML = museums
      .map((m) => `<option value="${m.id}">[${icons[m.siteType] || 'Sitio'}] ${m.name} (${m.city})</option>`)
      .join('');

    const saved = preferredId || localStorage.getItem('ar_museum_id');
    if (saved && museums.some((m) => m.id === saved)) {
      museumSelect.value = saved;
    }
    currentMuseumId = museumSelect.value;
    if (preferredZoneId) currentZoneId = preferredZoneId;
    localStorage.setItem('ar_museum_id', currentMuseumId);
    openMarkersLink.href = `./markers.html?museumId=${encodeURIComponent(currentMuseumId)}`;
    populateZonesAndCeremony();
    updateMindStatusBanner();
    await loadTargets();
  }

  function updateMindStatusBanner() {
    const museum = museums.find((m) => m.id === currentMuseumId);
    if (!museum) return;
    const zone = (museum.zones || []).find((z) => z.id === currentZoneId);
    const hasMind = (zone && zone.mindFileUrl && !zone.mindOutdated) || (museum.mindFileUrl && !museum.mindOutdated);
    if (hasMind) {
      const ts = (zone && zone.mindUpdatedAt) || museum.mindUpdatedAt;
      mindStatusBanner.className = 'alert alert-ok';
      mindStatusBanner.textContent = `Zona compilada y lista (${ts ? new Date(ts).toLocaleString() : 'activa'}). Lista para escanear en pantalla completa.`;
    } else if (museum.targetsCount === 0) {
      mindStatusBanner.className = 'alert alert-warn';
      mindStatusBanner.textContent = 'Agrega al menos un objetivo para compilar el archivo de seguimiento AR (.mind).';
    } else {
      mindStatusBanner.className = 'alert alert-warn';
      mindStatusBanner.textContent = 'Hay objetivos pendientes de compilar en esta zona. Pulsa "Compilar Zona (.mind)" para activar la cámara AR.';
    }
  }

  async function loadTargets() {
    if (!currentMuseumId) return;
    currentTargets = await window.DataClient.getTargets(currentMuseumId, currentZoneId);
    targetsCount.textContent = currentTargets.length;

    if (currentTargets.length === 0) {
      targetsList.innerHTML = '<p style="color: var(--muted);">Esta sala/zona aún no tiene objetivos cargados.</p>';
      return;
    }

    const typeLabels = {
      '3d': 'Modelo 3D',
      image: 'Imagen AR',
      video: 'Video Holo',
      menu: 'Menú AR'
    };

    const htmlCards = await Promise.all(
      currentTargets.map(async (t) => {
        const langs = Object.entries(t.languages || {})
          .filter(([, cfg]) => cfg && (cfg.transcript || cfg.audioUrl || cfg.vttUrl))
          .map(([code]) => code.toUpperCase());
        const thumbUrl = (await window.DataClient.resolveAssetUrl(t.imagePath)) || './demo/yuma-kasti-target.jpg';

        return `
          <div class="target-card">
            <img class="target-thumb" src="${thumbUrl}" alt="${t.name}" />
            <div class="target-meta">
              <strong>${t.name}</strong>
              <div style="font-size: 0.8rem; color: var(--muted);">${t.description || 'Sin descripción'}</div>
              <div class="badges">
                <span class="badge badge-warn">Target #${t.index}</span>
                <span class="badge badge-accent">${typeLabels[t.contentType] || t.contentType}</span>
                <span class="badge">${langs.length ? langs.join(' / ') : 'Sin guion'}</span>
                <span class="badge">${t.pointsReward || 50} pts</span>
              </div>
            </div>
            <div style="display:flex; flex-direction:column; gap:0.4rem;">
              <a class="btn btn-ghost btn-sm" href="./ar.html?museumId=${encodeURIComponent(currentMuseumId)}&sim=1&targetId=${encodeURIComponent(t.id)}">Probar</a>
              <button type="button" class="btn btn-danger btn-sm delete-target-btn" data-id="${t.id}">Eliminar</button>
            </div>
          </div>
        `;
      })
    );
    targetsList.innerHTML = htmlCards.join('');

    targetsList.querySelectorAll('.delete-target-btn').forEach((btn) => {
      btn.addEventListener('click', () => handleDeleteTarget(btn.dataset.id));
    });
  }

  // Normalizar cualquier imagen (incluyendo SVG / idb://) a Image rasterizado PNG para MindAR Compiler
  function loadRasterizedImage(url) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const maxSide = 768;
        const w = img.naturalWidth || 800;
        const h = img.naturalHeight || 800;
        const ratio = Math.min(1, maxSide / Math.max(w, h));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(64, Math.round(w * ratio));
        canvas.height = Math.max(64, Math.round(h * ratio));
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        const pngImg = new Image();
        pngImg.onload = () => resolve(pngImg);
        pngImg.onerror = () => reject(new Error('No se pudo rasterizar la imagen: ' + url));
        pngImg.src = canvas.toDataURL('image/png');
      };
      img.onerror = () => reject(new Error('No se pudo cargar la imagen objetivo: ' + url));
      img.src = url;
    });
  }

  async function compileCurrentMuseumTargets() {
    if (!currentTargets.length) {
      alert('No hay objetivos en este museo para compilar.');
      return;
    }

    compileAllBtn.disabled = true;
    saveTargetBtn.disabled = true;
    compileProgressBox.classList.remove('hidden');
    compileProgressFill.style.width = '8%';
    compileProgressText.textContent = `Cargando módulo compilador MindAR 1.2.5...`;

    try {
      const mod = await import('https://cdn.jsdelivr.net/npm/mind-ar@1.2.5/dist/mindar-image.prod.js');
      const Compiler = mod.Compiler || window.MINDAR?.IMAGE?.Compiler;
      if (!Compiler) {
        throw new Error('No se pudo cargar el compilador ES module MindAR 1.2.5.');
      }

      compileProgressText.textContent = `Preparando ${currentTargets.length} imagen(es) objetivo...`;
      const images = [];
      for (const target of currentTargets) {
        const resolved = await window.DataClient.resolveAssetUrl(target.imagePath);
        if (resolved) {
          const rasterImg = await loadRasterizedImage(resolved);
          images.push(rasterImg);
        }
      }
      if (!images.length) throw new Error('No se encontraron imágenes válidas para compilar.');

      compileProgressText.textContent = 'Compilando características visuales con MindAR...';
      const compiler = new Compiler();
      await compiler.compileImageTargets(images, (progress) => {
        const norm = progress <= 1 ? progress * 100 : progress;
        const pct = Math.min(96, Math.round(norm));
        compileProgressFill.style.width = `${pct}%`;
        compileProgressText.textContent = `Compilando objetivos AR: ${pct}%`;
      });

      const exportedBuffer = await compiler.exportData();
      const mindBlob = new Blob([exportedBuffer], { type: 'application/octet-stream' });

      compileProgressText.textContent = 'Guardando archivo .mind...';
      const savedMind = await window.DataClient.saveMindForZone(currentMuseumId, currentZoneId, mindBlob);

      compileProgressFill.style.width = '100%';
      compileProgressText.textContent = `Compilación completada (${savedMind.storage}).`;
      await loadMuseums(currentMuseumId, currentZoneId);
    } catch (err) {
      console.error(err);
      compileProgressText.textContent = `Error: ${err.message}`;
    } finally {
      compileAllBtn.disabled = false;
      saveTargetBtn.disabled = false;
      setTimeout(() => {
        compileProgressBox.classList.add('hidden');
      }, 3500);
    }
  }

  compileAllBtn.addEventListener('click', compileCurrentMuseumTargets);

  // Control de Ceremonia / Silencio (Iglesias y espacios controlados)
  async function saveCeremonySettings() {
    saveCeremonyBtn.disabled = true;
    try {
      const result = await window.DataClient.saveCeremony(currentMuseumId, {
        active: ceremonyActiveToggle.checked,
        behavior: ceremonyBehavior.value,
        message: ceremonyMessage.value
      });
      const via = result._storage === 'localStorage' ? ' (guardado en localStorage fallback)' : ' (en vivo en Neon Postgres)';
      showFormAlert(
        ceremonyActiveToggle.checked
          ? `🔇 Modo Ceremonia / Silencio ACTIVADO${via}.`
          : `🔊 Modo Ceremonia desactivado${via}.`,
        'ok'
      );
      await loadMuseums(currentMuseumId, currentZoneId);
      await renderDbStatus(true);
    } catch (err) {
      showFormAlert(err.message, 'error');
    } finally {
      saveCeremonyBtn.disabled = false;
    }
  }

  saveCeremonyBtn.addEventListener('click', saveCeremonySettings);
  ceremonyActiveToggle.addEventListener('change', saveCeremonySettings);

  // Nueva Zona / Sala / Beacon BLE
  toggleNewZoneBtn.addEventListener('click', () => {
    newZoneForm.classList.toggle('hidden');
  });

  newZoneForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const data = await window.DataClient.saveZone(currentMuseumId, {
        name: document.getElementById('newZoneName').value,
        beaconId: document.getElementById('newZoneBeacon').value
      });
      newZoneForm.reset();
      newZoneForm.classList.add('hidden');
      await loadMuseums(currentMuseumId, data.zone.id);
      await renderDbStatus(true);
    } catch (err) {
      alert(err.message || 'No se pudo crear la sala/zona.');
    }
  });

  zoneSelect.addEventListener('change', async () => {
    currentZoneId = zoneSelect.value;
    updateMindStatusBanner();
    await loadTargets();
  });

  // Crear nuevo sitio
  toggleNewMuseumBtn.addEventListener('click', () => {
    newMuseumForm.classList.toggle('hidden');
  });

  newMuseumForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const created = await window.DataClient.saveMuseum({
        name: document.getElementById('newMuseumName').value,
        siteType: document.getElementById('newMuseumType').value,
        city: document.getElementById('newMuseumCity').value,
        description: document.getElementById('newMuseumDesc').value
      });
      newMuseumForm.reset();
      newMuseumForm.classList.add('hidden');
      await loadMuseums(created.id);
      await renderDbStatus(true);
    } catch (err) {
      alert(err.message || 'No se pudo crear el sitio');
    }
  });

  museumSelect.addEventListener('change', async () => {
    currentMuseumId = museumSelect.value;
    currentZoneId = null;
    localStorage.setItem('ar_museum_id', currentMuseumId);
    openMarkersLink.href = `./markers.html?museumId=${encodeURIComponent(currentMuseumId)}`;
    populateZonesAndCeremony();
    updateMindStatusBanner();
    await loadTargets();
  });

  // Guardar nuevo objetivo (HTTP + fallback IndexedDB/localStorage)
  targetForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideFormAlert();

    const type = contentTypeSelect.value;
    if ((type === 'image' || type === 'video') && !mediaFileInput.files[0]) {
      showFormAlert('Para contenido tipo Imagen o Video debes adjuntar el archivo multimedia.', 'error');
      return;
    }

    saveTargetBtn.disabled = true;
    try {
      const imgFile = document.getElementById('imageFile').files[0];
      const mediaFile = mediaFileInput.files[0] || null;
      const menuItems = [];
      menuItemsContainer.querySelectorAll('.row-2').forEach((row) => {
        const label = row.querySelector('.menu-item-label').value.trim();
        const detail = row.querySelector('.menu-item-detail').value.trim();
        if (label) menuItems.push({ label, detail });
      });

      const uploadedImg = await window.DataClient.uploadMediaBlob(imgFile, imgFile?.name || 'target.png', imgFile?.type || 'image/png');
      let mediaUrl = null;
      if (mediaFile) {
        const uploadedMedia = await window.DataClient.uploadMediaBlob(mediaFile, mediaFile.name, mediaFile.type || 'application/octet-stream');
        mediaUrl = uploadedMedia.url;
      } else if (type === '3d') {
        mediaUrl = 'builtin:sculpture';
      }

      const languages = {};
      for (const lang of ['es', 'en', 'pt']) {
        const audioEl = document.getElementById(`audio_${lang}`);
        const vttEl = document.getElementById(`vtt_${lang}`);
        let audioUrl = null;
        let vttUrl = null;
        if (audioEl.files[0]) {
          audioUrl = (await window.DataClient.uploadMediaBlob(audioEl.files[0], audioEl.files[0].name, audioEl.files[0].type)).url;
        }
        if (vttEl.files[0]) {
          vttUrl = (await window.DataClient.uploadMediaBlob(vttEl.files[0], vttEl.files[0].name, 'text/vtt')).url;
        }
        languages[lang] = {
          title: document.getElementById(`title_${lang}`).value,
          transcript: document.getElementById(`transcript_${lang}`).value,
          audioUrl,
          vttUrl
        };
      }

      const saved = await window.DataClient.saveTarget({
        museumId: currentMuseumId,
        zoneId: currentZoneId,
        name: document.getElementById('targetName').value,
        description: document.getElementById('targetDescription').value,
        contentType: type,
        imagePath: uploadedImg.url,
        mediaUrl,
        scale: scaleInput.value,
        rotation: document.getElementById('rotationInput').value,
        pointsReward: Number(document.getElementById('pointsInput').value || 50),
        menuItems,
        languages
      });

      targetForm.reset();
      menuItemsContainer.innerHTML = '';
      updateMediaFieldUI();
      showFormAlert(`Objetivo guardado (${saved.storage}). Compilando archivo AR del museo...`, 'ok');

      await loadMuseums(currentMuseumId, currentZoneId);
      await compileCurrentMuseumTargets();
    } catch (err) {
      showFormAlert(err.message, 'error');
    } finally {
      saveTargetBtn.disabled = false;
    }
  });

  async function handleDeleteTarget(targetId) {
    if (!confirm('¿Eliminar este objetivo del museo? Se recompilará el archivo AR.')) return;
    if (window.DataClient.canUseHttpApi()) {
      try {
        const res = await fetch(`/api/targets/${encodeURIComponent(targetId)}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('Error eliminando');
      } catch (err) {
        alert(err.message || 'No se pudo eliminar el objetivo.');
        return;
      }
    } else {
      const localTargets = JSON.parse(localStorage.getItem('museoar_custom_targets_v2') || '[]')
        .filter((t) => t.id !== targetId);
      localStorage.setItem('museoar_custom_targets_v2', JSON.stringify(localTargets));
    }
    await loadMuseums(currentMuseumId, currentZoneId);
    if (currentTargets.length > 0) {
      await compileCurrentMuseumTargets();
    }
  }

  updateMediaFieldUI();
  renderDbStatus(true);
  loadMuseums();
});
