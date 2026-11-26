document.addEventListener('DOMContentLoaded', () => {
  const museumSelect = document.getElementById('museumSelect');
  const museumDesc = document.getElementById('museumDesc');
  const launchArBtn = document.getElementById('launchArBtn');
  const launchAirBtn = document.getElementById('launchAirBtn');
  const downloadOfflineBtn = document.getElementById('downloadOfflineBtn');
  const offlineDownloadStatus = document.getElementById('offlineDownloadStatus');
  const ceremonyBadge = document.getElementById('ceremonyBadge');
  const mindReadyBadge = document.getElementById('mindReadyBadge');

  // Onboarding Modal
  const onboardingModal = document.getElementById('onboardingModal');
  const closeOnboardingBtn = document.getElementById('closeOnboardingBtn');
  const startExploreBtn = document.getElementById('startExploreBtn');
  const openHelpBtn = document.getElementById('openHelpBtn');

  // Push Notifications
  const pushPromptBar = document.getElementById('pushPromptBar');
  const enablePushBtn = document.getElementById('enablePushBtn');
  const testPushBtn = document.getElementById('testPushBtn');

  // Bottom Ticker
  const homeTickerBadge = document.getElementById('homeTickerBadge');
  const homeTickerText = document.getElementById('homeTickerText');
  const homeTickerBtn = document.getElementById('homeTickerBtn');

  // Auth elements
  const tabRegister = document.getElementById('tabRegister');
  const tabLogin = document.getElementById('tabLogin');
  const registerForm = document.getElementById('registerForm');
  const loginForm = document.getElementById('loginForm');
  const authAlert = document.getElementById('authAlert');
  const authLoggedOut = document.getElementById('authLoggedOut');
  const authLoggedIn = document.getElementById('authLoggedIn');
  const userName = document.getElementById('userName');
  const userEmail = document.getElementById('userEmail');
  const userPoints = document.getElementById('userPoints');
  const logoutBtn = document.getElementById('logoutBtn');

  let museums = (window.OFFLINE_SEED && window.OFFLINE_SEED.museums) || [];
  let sponsorsList = (window.OFFLINE_SEED && window.OFFLINE_SEED.sponsors) || [];
  let currentTickerIndex = 0;

  // Render inmediato antes de la red (evita dropdown vacío en primer pintado o en modo offline)
  function populateMuseumsSelect() {
    if (!museumSelect || !museums.length) return;
    const typeLabel = { museum: 'Museo', church: 'Templo', monument: 'Monumento', partner: 'Comercio' };
    museumSelect.innerHTML = museums
      .map((m) => `<option value="${m.id}">${m.name} (${typeLabel[m.siteType] || 'Sitio'} · ${m.city})</option>`)
      .join('');

    const saved = localStorage.getItem('ar_museum_id');
    if (saved && museums.some((m) => m.id === saved)) {
      museumSelect.value = saved;
    } else {
      museumSelect.value = museums[0].id;
    }
    updateArLinks();
  }

  function updateArLinks() {
    const selectedId = museumSelect?.value;
    const m = museums.find((item) => item.id === selectedId) || museums[0];
    if (!m) return;

    localStorage.setItem('ar_museum_id', m.id);
    const isQuiet = Boolean(m.ceremonyStatus?.isQuietActive);
    const hasMind = Boolean(m.mindFileUrl || (m.zones || []).some((z) => z.mindFileUrl));

    if (ceremonyBadge) ceremonyBadge.classList.toggle('hidden', !isQuiet);
    if (mindReadyBadge) mindReadyBadge.classList.toggle('hidden', !hasMind);

    const quietNote = isQuiet ? ' · Modo Silencio activo' : '';
    const offlineNote = window.OfflineManager?.isSiteDownloaded?.(m.id) ? ' · Offline listo' : '';
    if (museumDesc) {
      museumDesc.textContent = `${m.description || m.city} (${m.targetsCount ?? 0} objetivos registrados${quietNote}${offlineNote})`;
    }

    if (launchArBtn) launchArBtn.href = `./ar.html?museumId=${encodeURIComponent(m.id)}`;
    if (launchAirBtn) launchAirBtn.href = `./ar.html?museumId=${encodeURIComponent(m.id)}&air=1`;

    if (downloadOfflineBtn) {
      const span = downloadOfflineBtn.querySelector('span');
      const label = window.OfflineManager?.isSiteDownloaded?.(m.id)
        ? 'Actualizar Offline Wi-Fi'
        : 'Descargar Offline Wi-Fi';
      if (span) span.textContent = label;
    }
    renderWifiQr(m.id);
  }

  let cachedMobileBaseUrls = [];
  function renderWifiQr(museumId) {
    if (!cachedMobileBaseUrls.length) return;
    const qrBox = document.getElementById('wifiQrCode');
    const urlEl = document.getElementById('wifiMobileUrl');
    const targetUrl = `${cachedMobileBaseUrls[0]}/ar.html?museumId=${encodeURIComponent(museumId)}`;
    if (urlEl) urlEl.innerHTML = `<a href="${targetUrl}" style="color:var(--accent); font-weight:700;">${targetUrl}</a>`;
    if (qrBox && window.QRCode) {
      qrBox.innerHTML = '';
      new window.QRCode(qrBox, {
        text: targetUrl,
        width: 96,
        height: 96,
        colorDark: '#09090b',
        colorLight: '#ffffff'
      });
    }
  }

  // Onboarding controlado
  const hasSeenOnboarding = localStorage.getItem('ar_onboarding_seen');
  if (!hasSeenOnboarding && onboardingModal) {
    onboardingModal.classList.remove('hidden');
  }

  function dismissOnboarding() {
    onboardingModal?.classList.add('hidden');
    localStorage.setItem('ar_onboarding_seen', 'true');
  }

  closeOnboardingBtn?.addEventListener('click', dismissOnboarding);
  startExploreBtn?.addEventListener('click', dismissOnboarding);
  openHelpBtn?.addEventListener('click', () => onboardingModal?.classList.remove('hidden'));

  // Push notifications
  async function setupPushNotifications() {
    if (!('Notification' in window)) {
      if (pushPromptBar) pushPromptBar.style.display = 'none';
      return;
    }
    if (Notification.permission === 'granted' && enablePushBtn) {
      enablePushBtn.textContent = 'Activas';
      enablePushBtn.disabled = true;
    }
    enablePushBtn?.addEventListener('click', async () => {
      try {
        const perm = await Notification.requestPermission();
        if (perm === 'granted') {
          enablePushBtn.textContent = 'Activas';
          enablePushBtn.disabled = true;
          triggerSampleNotification('Alertas Activadas', 'Recibirás avisos cuando pases cerca de una exhibición o comercio.');
        } else {
          enablePushBtn.textContent = 'Bloqueadas';
        }
      } catch {
        // Ignorar
      }
    });
    testPushBtn?.addEventListener('click', () => {
      triggerSampleNotification(
        'Exhibición Yumá Kastí Disponible',
        'Apunta la cámara a la pieza sobre mesa para reproducir su holograma en loop sin fondo.'
      );
    });
  }

  function triggerSampleNotification(title, body) {
    if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
      navigator.serviceWorker.ready.then((reg) => {
        reg.showNotification(title, {
          body,
          icon: './demo/yuma-kasti-target.jpg',
          vibrate: [160, 80, 160],
          data: { url: './ar.html?museumId=museo-arqueologia-yuma-kasti' }
        });
      });
    } else if (Notification.permission === 'granted') {
      new Notification(title, { body, icon: './demo/yuma-kasti-target.jpg' });
    } else {
      alert(`${title}\n\n${body}`);
    }
  }

  function cycleTicker() {
    if (!sponsorsList.length) return;
    const item = sponsorsList[currentTickerIndex % sponsorsList.length];
    if (homeTickerBadge) homeTickerBadge.textContent = (item.badge || 'DESTACADO').replace(/[^\w\sáéíóúñÁÉÍÓÚÑ·-]/gu, '').trim() || 'ALIADO';
    if (homeTickerText) homeTickerText.textContent = `${item.name} · ${String(item.tagline || '').replace(/[^\w\sáéíóúñÁÉÍÓÚÑ.,:/·$%-]/gu, '').trim()}`;
    if (homeTickerBtn) {
      homeTickerBtn.textContent = String(item.ctaText || 'Abrir').replace(/[^\w\sáéíóúñÁÉÍÓÚÑ°]/gu, '').trim() || 'Ver';
      const href = item.ctaUrl || './cazador.html';
      homeTickerBtn.href = href.startsWith('/') ? `.${href}` : href;
    }
    currentTickerIndex++;
  }

  async function loadLiveMuseums() {
    try {
      const fresh = window.DataClient
        ? await window.DataClient.getMuseums()
        : await (await fetch('./api/museums')).json();
      if (Array.isArray(fresh) && fresh.length > 0) {
        museums = fresh;
        populateMuseumsSelect();
      }
    } catch {
      // Ya renderizó el fallback instantáneo
    }
  }

  async function loadSponsors() {
    cycleTicker();
    setInterval(cycleTicker, 5500);
    if (!window.DataClient?.canUseHttpApi()) return;
    try {
      const res = await fetch('./api/sponsors');
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        sponsorsList = data;
      }
    } catch {
      // Mantiene seed local
    }
  }

  if (downloadOfflineBtn) {
    downloadOfflineBtn.addEventListener('click', async () => {
      const id = museumSelect?.value;
      if (!id || !window.OfflineManager) return;
      downloadOfflineBtn.disabled = true;
      offlineDownloadStatus.style.color = '#059669';
      try {
        await window.OfflineManager.downloadSitePack(id, (pct, msg) => {
          offlineDownloadStatus.textContent = `${msg} (${pct}%)`;
        });
        updateArLinks();
      } catch (err) {
        offlineDownloadStatus.style.color = '#dc2626';
        offlineDownloadStatus.textContent = err.message;
      } finally {
        downloadOfflineBtn.disabled = false;
      }
    });
  }

  museumSelect?.addEventListener('change', updateArLinks);

  // Auth
  function showAlert(msg, type = 'ok') {
    if (!authAlert) return;
    authAlert.textContent = msg;
    authAlert.className = `alert ${type === 'error' ? 'alert-error' : 'alert-ok'}`;
    authAlert.classList.remove('hidden');
  }

  function hideAlert() {
    authAlert?.classList.add('hidden');
  }

  tabRegister?.addEventListener('click', () => {
    tabRegister.classList.add('active');
    tabLogin.classList.remove('active');
    registerForm.classList.remove('hidden');
    loginForm.classList.add('hidden');
    hideAlert();
  });

  tabLogin?.addEventListener('click', () => {
    tabLogin.classList.add('active');
    tabRegister.classList.remove('active');
    loginForm.classList.remove('hidden');
    registerForm.classList.add('hidden');
    hideAlert();
  });

  function renderProfile(user) {
    authLoggedOut?.classList.add('hidden');
    authLoggedIn?.classList.remove('hidden');
    if (userName) userName.textContent = user.name;
    if (userEmail) userEmail.textContent = user.email;
    if (userPoints) userPoints.textContent = `${user.points || 50} pts`;
  }

  async function restoreSession() {
    const token = localStorage.getItem('ar_token');
    if (!token || !window.DataClient?.canUseHttpApi()) return;
    try {
      const res = await fetch('./api/auth/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) {
        localStorage.removeItem('ar_token');
        return;
      }
      const data = await res.json();
      renderProfile(data.user);
    } catch {
      // Offline
    }
  }

  registerForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideAlert();
    if (!window.DataClient?.canUseHttpApi()) {
      renderProfile({ name: document.getElementById('regName').value, email: document.getElementById('regEmail').value, points: 50 });
      return;
    }
    try {
      const res = await fetch('./api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: document.getElementById('regName').value,
          email: document.getElementById('regEmail').value,
          password: document.getElementById('regPassword').value,
          preferredLang: document.getElementById('regLang').value,
          accessibilitySubtitles: true
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al registrar.');
      localStorage.setItem('ar_token', data.token);
      renderProfile(data.user);
    } catch (err) {
      showAlert(err.message, 'error');
    }
  });

  loginForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideAlert();
    try {
      const res = await fetch('./api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: document.getElementById('loginEmail').value,
          password: document.getElementById('loginPassword').value
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Credenciales inválidas.');
      localStorage.setItem('ar_token', data.token);
      renderProfile(data.user);
    } catch (err) {
      showAlert(err.message, 'error');
    }
  });

  logoutBtn?.addEventListener('click', () => {
    localStorage.removeItem('ar_token');
    authLoggedIn?.classList.add('hidden');
    authLoggedOut?.classList.remove('hidden');
  });

  async function loadNetworkInfo() {
    if (!window.DataClient?.canUseHttpApi()) return;
    try {
      const res = await fetch('./api/network-info');
      const info = await res.json();
      if (info.mobileUrls?.length > 0) {
        cachedMobileBaseUrls = info.mobileUrls;
        const box = document.getElementById('wifiMobileBox');
        if (box) box.classList.remove('hidden');
        renderWifiQr(museumSelect?.value || 'museo-arqueologia-yuma-kasti');
      }
    } catch {
      // Silencioso
    }
  }

  populateMuseumsSelect();
  setupPushNotifications();
  loadSponsors();
  loadLiveMuseums();
  restoreSession();
  loadNetworkInfo();
});
