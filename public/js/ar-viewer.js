// Registro de Shaders / Componentes WebAR antes de instanciar escenas A-Frame
(function registerHoloAframeComponents() {
  if (typeof window === 'undefined' || !window.AFRAME) return;
  const AFRAME = window.AFRAME;
  const THREE = window.THREE;

  // Shader Holográfico para Videos Transparentes ("Sin Fondo") en iOS, Android y Desktop
  if (!AFRAME.components['holo-transparent-video']) {
    AFRAME.registerComponent('holo-transparent-video', {
      schema: {
        src: { type: 'string', default: '' },
        keyMode: { type: 'string', default: 'black' }, // 'black' | 'green' | 'none'
        softEdge: { type: 'boolean', default: true }
      },
      init() {
        this.videoEl = null;
        this.texture = null;
        this.material = null;
        this.applyTexture();
      },
      update() {
        this.applyTexture();
      },
      applyTexture() {
        const selector = this.data.src;
        if (!selector) return;
        const vid = selector.startsWith('#')
          ? document.querySelector(selector)
          : document.getElementById(selector);
        if (!vid || vid === this.videoEl) return;

        this.videoEl = vid;
        this.videoEl.loop = true;
        this.videoEl.playsInline = true;
        this.videoEl.setAttribute('webkit-playsinline', 'true');

        const tex = new THREE.VideoTexture(this.videoEl);
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.format = THREE.RGBAFormat;
        tex.colorSpace = THREE.SRGBColorSpace || THREE.LinearSRGBColorSpace;
        this.texture = tex;

        const keyModeInt =
          this.data.keyMode === 'black' ? 1 : this.data.keyMode === 'green' ? 2 : 0;

        this.material = new THREE.ShaderMaterial({
          transparent: keyModeInt !== 0,
          depthWrite: keyModeInt === 0,
          side: THREE.DoubleSide,
          uniforms: {
            uMap: { value: tex },
            uKeyMode: { value: keyModeInt },
            uSoftEdge: { value: this.data.softEdge ? 1.0 : 0.0 }
          },
          vertexShader: `
            varying vec2 vUv;
            void main() {
              vUv = uv;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `,
          fragmentShader: `
            uniform sampler2D uMap;
            uniform int uKeyMode;
            uniform float uSoftEdge;
            varying vec2 vUv;

            void main() {
              vec4 texColor = texture2D(uMap, vUv);
              vec3 rgb = texColor.rgb;
              float alpha = 1.0;

              if (uKeyMode == 1) {
                // Luma-Key para fondo negro: elimina <3% lum, sujeta partículas con suavidad, conserva 100% la pieza (>=13%)
                float maxChannel = max(rgb.r, max(rgb.g, rgb.b));
                float lum = dot(rgb, vec3(0.299, 0.587, 0.114));
                float signal = max(maxChannel, lum * 1.15);
                alpha = smoothstep(0.025, 0.125, signal);
                // Realce sutil en zonas brillantes sin desaturar el bronce
                rgb = clamp(rgb * (1.0 + 0.08 * (1.0 - alpha)), 0.0, 1.0);
              } else if (uKeyMode == 2) {
                // Chroma-Key para pantalla verde
                float greenExcess = rgb.g - max(rgb.r, rgb.b);
                alpha = 1.0 - smoothstep(0.08, 0.24, greenExcess);
              }

              if (uSoftEdge > 0.5 && uKeyMode != 0) {
                vec2 centered = (vUv - vec2(0.5)) * vec2(1.0, 1.08);
                float dist = length(centered);
                alpha *= smoothstep(0.50, 0.41, dist);
              }

              if (alpha < 0.01) discard;
              gl_FragColor = vec4(rgb, alpha);
            }
          `
        });

        const mesh = this.el.getObject3D('mesh');
        if (mesh) {
          mesh.material = this.material;
        } else {
          this.el.addEventListener('object3dset', () => {
            const m = this.el.getObject3D('mesh');
            if (m && this.material) m.material = this.material;
          });
        }
      },
      tick() {
        if (this.texture && this.videoEl && this.videoEl.readyState >= 2) {
          this.texture.needsUpdate = true;
        }
      },
      remove() {
        if (this.texture) this.texture.dispose();
        if (this.material) this.material.dispose();
      }
    });
  }

  // Shader Holográfico IA para Cuadros / Fotos (respiración 3D, aura viva y recorte suave)
  if (!AFRAME.components['holo-ai-painting']) {
    AFRAME.registerComponent('holo-ai-painting', {
      schema: {
        src: { type: 'string', default: '' },
        effect: { type: 'string', default: 'cosmic-gold' } // 'cosmic-gold' | 'breathing-glow'
      },
      init() {
        const selector = this.data.src;
        if (!selector) return;
        const img = selector.startsWith('#')
          ? document.querySelector(selector)
          : document.getElementById(selector);
        if (!img) return;

        const tex = new THREE.Texture(img);
        if (img.complete) tex.needsUpdate = true;
        else img.addEventListener('load', () => { tex.needsUpdate = true; });
        tex.colorSpace = THREE.SRGBColorSpace || THREE.LinearSRGBColorSpace;

        this.material = new THREE.ShaderMaterial({
          transparent: true,
          side: THREE.DoubleSide,
          uniforms: {
            uMap: { value: tex },
            uTime: { value: 0 }
          },
          vertexShader: `
            uniform float uTime;
            varying vec2 vUv;
            void main() {
              vUv = uv;
              vec3 pos = position;
              float radial = 1.0 - smoothstep(0.0, 0.55, length(uv - 0.5));
              pos.z += sin(uTime * 1.8 + length(uv - 0.5) * 8.0) * 0.03 * radial;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
            }
          `,
          fragmentShader: `
            uniform sampler2D uMap;
            uniform float uTime;
            varying vec2 vUv;
            void main() {
              vec2 p = vUv - vec2(0.5);
              float dist = length(p);
              // Sutil flujo respiratorio estilo animación IA viva
              vec2 warpedUv = vUv + p * (sin(uTime * 1.6 - dist * 6.0) * 0.014);
              vec4 c = texture2D(uMap, clamp(warpedUv, 0.002, 0.998));
              // Halo dorado orbital
              float ring = exp(-pow((dist - 0.44) * 24.0, 2.0)) * (0.45 + 0.35 * sin(uTime * 2.5 + atan(p.y, p.x) * 3.0));
              vec3 glow = vec3(0.98, 0.76, 0.28) * ring;
              float edge = smoothstep(0.51, 0.45, dist);
              gl_FragColor = vec4(c.rgb + glow, c.a * edge);
            }
          `
        });

        const mesh = this.el.getObject3D('mesh');
        if (mesh) mesh.material = this.material;
        else {
          this.el.addEventListener('object3dset', () => {
            const m = this.el.getObject3D('mesh');
            if (m && this.material) m.material = this.material;
          });
        }
      },
      tick(time) {
        if (this.material) this.material.uniforms.uTime.value = time * 0.001;
      }
    });
  }
})();

document.addEventListener('DOMContentLoaded', async () => {
  const params = new URLSearchParams(window.location.search);
  const museumIdParam = params.get('museumId') || localStorage.getItem('ar_museum_id');
  const zoneIdParam = params.get('zoneId');
  const simMode = params.get('sim') === '1';
  const airMode = params.get('air') === '1';
  const initialTargetId = params.get('targetId');

  // Referencias UI
  const ceremonyPauseOverlay = document.getElementById('ceremonyPauseOverlay');
  const ceremonyPauseTitle = document.getElementById('ceremonyPauseTitle');
  const ceremonyPauseMsg = document.getElementById('ceremonyPauseMsg');

  const loadingOverlay = document.getElementById('loadingOverlay');
  const loaderSpinner = document.getElementById('loaderSpinner');
  const loaderTitle = document.getElementById('loaderTitle');
  const loaderDesc = document.getElementById('loaderDesc');
  const loaderActions = document.getElementById('loaderActions');
  const compileNowBtn = document.getElementById('compileNowBtn');
  const fallbackAirBtn = document.getElementById('fallbackAirBtn');
  const fallbackSimBtn = document.getElementById('fallbackSimBtn');

  const reticleFrame = document.getElementById('reticleFrame');
  const sceneContainer = document.getElementById('sceneContainer');
  const airCameraFeed = document.getElementById('airCameraFeed');
  const fullscreenHint = document.getElementById('fullscreenHint');
  const quietBanner = document.getElementById('quietBanner');

  const zoneSelect = document.getElementById('zoneSelect');
  const toggleAirBtn = document.getElementById('toggleAirBtn');
  const toggleModeBtn = document.getElementById('toggleModeBtn');
  const langSelect = document.getElementById('langSelect');
  const toggleSubtitlesBtn = document.getElementById('toggleSubtitlesBtn');
  const fontSizeBtn = document.getElementById('fontSizeBtn');
  const pointsToast = document.getElementById('pointsToast');

  const optionsModalBtn = document.getElementById('optionsModalBtn');
  const arOptionsModal = document.getElementById('arOptionsModal');
  const closeArOptionsBtn = document.getElementById('closeArOptionsBtn');

  optionsModalBtn?.addEventListener('click', () => arOptionsModal?.classList.remove('hidden'));
  closeArOptionsBtn?.addEventListener('click', () => arOptionsModal?.classList.add('hidden'));
  arOptionsModal?.addEventListener('click', (e) => {
    if (e.target === arOptionsModal) arOptionsModal.classList.add('hidden');
  });

  const simBar = document.getElementById('simBar');
  const simBarLabel = document.getElementById('simBarLabel');
  const simTargetSelect = document.getElementById('simTargetSelect');

  const subtitleBox = document.getElementById('subtitleBox');
  const subtitleLabel = document.getElementById('subtitleLabel');
  const subtitleCounter = document.getElementById('subtitleCounter');
  const subtitleText = document.getElementById('subtitleText');
  const audioPulse = document.getElementById('audioPulse');
  const prevCueBtn = document.getElementById('prevCueBtn');
  const nextCueBtn = document.getElementById('nextCueBtn');

  const infoPanel = document.getElementById('infoPanel');
  const activeTargetTitle = document.getElementById('activeTargetTitle');
  const activeTargetType = document.getElementById('activeTargetType');
  const playAudioBtn = document.getElementById('playAudioBtn');
  const videoSoundBtn = document.getElementById('videoSoundBtn');
  const menuButtons = document.getElementById('menuButtons');
  const menuDetailCard = document.getElementById('menuDetailCard');
  const guideAudio = document.getElementById('guideAudio');

  let museum = null;
  let activeZone = null;
  let targets = [];
  let activeTarget = null;
  let currentLang = localStorage.getItem('ar_lang') || 'es';
  let subtitlesEnabled = localStorage.getItem('ar_subtitles') !== '0';
  let isAudioSuppressedByCeremony = false;
  const fontSizes = ['normal', 'large', 'xlarge'];
  let fontSizeIdx = 1;

  let cues = [];
  let currentCueIdx = 0;
  let isNarrating = false;
  let ttsTimer = null;
  let activeVideoEl = null;

  langSelect.value = currentLang;
  updateSubtitleControlsUI();

  function updateSubtitleControlsUI() {
    toggleSubtitlesBtn.classList.toggle('active', subtitlesEnabled);
    subtitleText.className = `subtitle-text size-${fontSizes[fontSizeIdx]}`;
    fontSizeBtn.textContent = fontSizeIdx === 0 ? 'Tamaño: A' : fontSizeIdx === 1 ? 'Tamaño: A+' : 'Tamaño: A++';
    if (activeTarget) {
      subtitleBox.classList.toggle('hidden', !subtitlesEnabled || cues.length === 0);
    }
  }

  toggleSubtitlesBtn.addEventListener('click', () => {
    subtitlesEnabled = !subtitlesEnabled;
    localStorage.setItem('ar_subtitles', subtitlesEnabled ? '1' : '0');
    updateSubtitleControlsUI();
  });

  fontSizeBtn.addEventListener('click', () => {
    fontSizeIdx = (fontSizeIdx + 1) % fontSizes.length;
    updateSubtitleControlsUI();
  });

  langSelect.addEventListener('change', () => {
    currentLang = langSelect.value;
    localStorage.setItem('ar_lang', currentLang);
    if (activeTarget) {
      stopNarration();
      loadTargetGuide(activeTarget, false);
    }
  });

  function applyCeremonyStatus(status) {
    if (!status || !status.isQuietActive) {
      isAudioSuppressedByCeremony = false;
      quietBanner.classList.add('hidden');
      ceremonyPauseOverlay.classList.add('hidden');
      playAudioBtn.disabled = false;
      playAudioBtn.textContent = isNarrating ? 'Detener guía' : 'Escuchar guía';
      return false;
    }

    isAudioSuppressedByCeremony = true;
    stopNarration();
    if (activeVideoEl) activeVideoEl.muted = true;

    if (status.behavior === 'pause_ar') {
      ceremonyPauseTitle.textContent = `${museum.name} · Actividad en curso`;
      ceremonyPauseMsg.textContent =
        status.message || 'Por respeto a la ceremonia actual, la experiencia está pausada temporalmente.';
      ceremonyPauseOverlay.classList.remove('hidden');
      loadingOverlay.classList.add('hidden');
      return true;
    }

    ceremonyPauseOverlay.classList.add('hidden');
    quietBanner.textContent = status.message || 'Modo Silencio activo · Solo subtítulos';
    quietBanner.classList.remove('hidden');
    playAudioBtn.disabled = true;
    playAudioBtn.textContent = 'Audio silenciado';
    videoSoundBtn.classList.add('hidden');
    subtitlesEnabled = true;
    updateSubtitleControlsUI();
    return false;
  }

  function parseVTT(vttString) {
    const lines = vttString.replace(/\r/g, '').split('\n');
    const result = [];
    let i = 0;
    function toSeconds(ts) {
      const parts = ts.trim().split(':').map(Number);
      if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
      if (parts.length === 2) return parts[0] * 60 + parts[1];
      return 0;
    }
    while (i < lines.length) {
      const line = lines[i].trim();
      if (line.includes('-->')) {
        const [startStr, endStr] = line.split('-->');
        const start = toSeconds(startStr);
        const end = toSeconds(endStr.split(' ')[0]);
        const textLines = [];
        i++;
        while (i < lines.length && lines[i].trim() !== '') {
          textLines.push(lines[i].trim());
          i++;
        }
        if (textLines.length) result.push({ start, end, text: textLines.join(' ') });
      }
      i++;
    }
    return result;
  }

  function buildCuesFromTranscript(transcript) {
    if (!transcript || !transcript.trim()) return [];
    const sentences = transcript
      .replace(/\s+/g, ' ')
      .split(/(?<=[.!?])\s+/)
      .filter((s) => s.trim().length > 0);
    let cursor = 0;
    return sentences.map((sentence) => {
      const dur = Math.max(3.2, Math.min(9, sentence.split(' ').length * 0.45));
      const cue = { start: cursor, end: cursor + dur, text: sentence.trim() };
      cursor += dur;
      return cue;
    });
  }

  function renderCurrentCue() {
    if (!cues.length) {
      subtitleBox.classList.add('hidden');
      return;
    }
    const safeIdx = Math.max(0, Math.min(currentCueIdx, cues.length - 1));
    currentCueIdx = safeIdx;
    subtitleText.textContent = cues[safeIdx].text;
    subtitleCounter.textContent = `${safeIdx + 1} / ${cues.length}`;
    subtitleLabel.textContent = isAudioSuppressedByCeremony
      ? `Modo Silencio · Subtítulos (${currentLang.toUpperCase()})`
      : `Subtítulos Accesibles (${currentLang.toUpperCase()})`;
    subtitleBox.classList.toggle('hidden', !subtitlesEnabled);
  }

  prevCueBtn.addEventListener('click', () => {
    if (!cues.length) return;
    currentCueIdx = Math.max(0, currentCueIdx - 1);
    renderCurrentCue();
  });

  nextCueBtn.addEventListener('click', () => {
    if (!cues.length) return;
    currentCueIdx = Math.min(cues.length - 1, currentCueIdx + 1);
    renderCurrentCue();
  });

  function stopNarration() {
    isNarrating = false;
    audioPulse.classList.add('hidden');
    if (!isAudioSuppressedByCeremony) playAudioBtn.textContent = 'Escuchar guía';
    guideAudio.pause();
    guideAudio.currentTime = 0;
    if (ttsTimer) {
      clearTimeout(ttsTimer);
      ttsTimer = null;
    }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  }

  guideAudio.addEventListener('timeupdate', () => {
    if (!cues.length) return;
    const t = guideAudio.currentTime;
    const foundIdx = cues.findIndex((c) => t >= c.start && t <= c.end);
    if (foundIdx !== -1 && foundIdx !== currentCueIdx) {
      currentCueIdx = foundIdx;
      renderCurrentCue();
    }
  });

  guideAudio.addEventListener('ended', () => stopNarration());

  function startNarration(langConfig) {
    if (!langConfig || isAudioSuppressedByCeremony) return;
    stopNarration();
    isNarrating = true;
    audioPulse.classList.remove('hidden');
    playAudioBtn.textContent = 'Detener guía';

    if (langConfig.audioUrl) {
      guideAudio.src = langConfig.audioUrl;
      guideAudio.play().catch(() => stopNarration());
      return;
    }
    if (!cues.length) {
      stopNarration();
      return;
    }
    const localeMap = { es: 'es-ES', en: 'en-US', pt: 'pt-BR' };
    const speakCueAt = (idx) => {
      if (!isNarrating || isAudioSuppressedByCeremony || idx >= cues.length) {
        stopNarration();
        return;
      }
      currentCueIdx = idx;
      renderCurrentCue();
      if ('speechSynthesis' in window) {
        const utter = new SpeechSynthesisUtterance(cues[idx].text);
        utter.lang = localeMap[currentLang] || 'es-ES';
        utter.rate = 0.98;
        utter.onend = () => {
          if (isNarrating) speakCueAt(idx + 1);
        };
        window.speechSynthesis.speak(utter);
      } else {
        const durMs = Math.max(2500, (cues[idx].end - cues[idx].start) * 1000);
        ttsTimer = setTimeout(() => speakCueAt(idx + 1), durMs);
      }
    };
    speakCueAt(currentCueIdx);
  }

  playAudioBtn.addEventListener('click', () => {
    if (!activeTarget || isAudioSuppressedByCeremony) return;
    if (isNarrating) {
      stopNarration();
    } else {
      const langs = activeTarget.languages || {};
      const cfg = langs[currentLang] || langs.es || { transcript: activeTarget.description };
      startNarration(cfg);
    }
  });

  async function loadTargetGuide(target, autoRegisterVisit = true) {
    activeTarget = target;
    infoPanel.classList.remove('hidden');

    const typeLabels = {
      '3d': 'Modelo Espacial 3D',
      image: target.renderConfig?.aiEffect ? 'Animación Holográfica IA' : 'Imagen Flotante AR',
      video: 'Holograma en Loop sin Fondo',
      menu: 'Ficha Interactiva AR'
    };

    const langs = target.languages || {};
    const cfg = langs[currentLang] || langs.es || { title: target.name, transcript: target.description || '' };
    activeTargetTitle.textContent = cfg.title || target.name;
    activeTargetType.textContent = typeLabels[target.contentType] || target.contentType;

    if (cfg.vttUrl) {
      try {
        const vttText = await (await fetch(cfg.vttUrl)).text();
        cues = parseVTT(vttText);
      } catch {
        cues = buildCuesFromTranscript(cfg.transcript || target.description || '');
      }
    } else {
      cues = buildCuesFromTranscript(cfg.transcript || target.description || '');
    }
    currentCueIdx = 0;
    renderCurrentCue();

    menuButtons.innerHTML = '';
    menuDetailCard.classList.add('hidden');
    const items = target.menuItems || [];
    if (items.length > 0) {
      items.forEach((item, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'menu-chip';
        btn.textContent = item.label;
        btn.addEventListener('click', () => {
          menuButtons.querySelectorAll('.menu-chip').forEach((b) => b.classList.remove('selected'));
          btn.classList.add('selected');
          const detail = String(item.detail || '');
          if (detail.startsWith('http://') || detail.startsWith('https://')) {
            menuDetailCard.innerHTML = `<a href="${detail}" target="_blank" rel="noopener" style="color:var(--accent); font-weight:700;">Abrir enlace externo →</a>`;
          } else {
            menuDetailCard.textContent = detail;
          }
          menuDetailCard.classList.remove('hidden');
        });
        menuButtons.appendChild(btn);
        if (idx === 0) btn.click();
      });
    }

    activeVideoEl = document.getElementById(`video-asset-${target.id}`);
    if (activeVideoEl) {
      activeVideoEl.muted = true;
      activeVideoEl.play().catch(() => {});
      videoSoundBtn.classList.toggle('hidden', isAudioSuppressedByCeremony);
      videoSoundBtn.textContent = 'Activar Sonido Video';
    } else {
      videoSoundBtn.classList.add('hidden');
    }

    if (autoRegisterVisit && window.DataClient?.canUseHttpApi()) {
      registerVisit(target);
    }
  }

  videoSoundBtn.addEventListener('click', () => {
    if (!activeVideoEl || isAudioSuppressedByCeremony) return;
    activeVideoEl.muted = !activeVideoEl.muted;
    activeVideoEl.play().catch(() => {});
    videoSoundBtn.textContent = activeVideoEl.muted ? 'Activar Sonido Video' : 'Silenciar Video';
  });

  async function registerVisit(target) {
    const token = localStorage.getItem('ar_token');
    try {
      const res = await fetch('./api/visits', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ targetId: target.id, museumId: target.museumId })
      });
      const data = await res.json();
      if (data.pointsAwarded > 0) {
        pointsToast.textContent = `+${data.pointsAwarded} puntos (Total: ${data.totalPoints})`;
        pointsToast.classList.remove('hidden');
        setTimeout(() => pointsToast.classList.add('hidden'), 3200);
      }
    } catch {
      // Offline
    }
  }

  function normalizeAssetUrl(u) {
    if (!u) return u;
    if (u.startsWith('/demo/')) return `.${u}`;
    return u;
  }

  function buildTargetContentHTML(t, floatingMode = false) {
    const cfg = t.renderConfig || {};
    const keyMode = cfg.videoKeyMode || 'black';
    const motionMode = cfg.motionMode || 'spin-float';
    const basePos = floatingMode ? '0 1.45 -2.2' : t.position || '0 0 0.2';
    const rot = t.rotation || '0 0 0';
    const scale = t.scale || '0.85 0.85 0.85';

    // Video holográfico flotante sin fondo (ej. Yumá Kastí en loop girando sobre mesa)
    if (t.contentType === 'video' && t._resolvedMediaUrl) {
      const planeRotation = floatingMode ? '0 0 0' : '38 0 0';
      const orbitAnim =
        motionMode === 'orbit'
          ? 'animation="property: rotation; to: 38 360 0; loop: true; dur: 11000; easing: linear;"'
          : motionMode === 'spin-float'
          ? 'animation="property: rotation; from: 38 -20 0; to: 38 20 0; dir: alternate; loop: true; dur: 3800; easing: easeInOutSine;"'
          : '';
      const floatAnim =
        floatingMode
          ? 'animation__float="property: position; dir: alternate; dur: 2400; easing: easeInOutSine; loop: true; to: 0 1.53 -2.2"'
          : 'animation__float="property: position; dir: alternate; dur: 2400; easing: easeInOutSine; loop: true; to: 0 0 0.3"';

      return `
        <a-entity position="0 0 0.02">
          <!-- Retícula holográfica dorada alrededor de la pieza física sobre la mesa -->
          ${floatingMode ? '' : `
            <a-ring color="#f59e0b" radius-inner="0.51" radius-outer="0.545" material="side: double; opacity: 0.72; transparent: true;"
              animation="property: rotation; to: 0 0 360; loop: true; dur: 12000; easing: linear;">
            </a-ring>
          `}
          <a-entity position="${basePos}" scale="${scale}" ${floatAnim}>
            <a-entity rotation="${planeRotation}" ${orbitAnim}>
              <a-plane
                width="1.65"
                height="0.93"
                holo-transparent-video="src: #video-asset-${t.id}; keyMode: ${keyMode}; softEdge: true;"
              ></a-plane>
            </a-entity>
          </a-entity>
        </a-entity>
      `;
    }

    // Imagen / Pintura animada con Shader IA
    if (t.contentType === 'image' && (t._resolvedMediaUrl || t._resolvedImagePath)) {
      const animEffect = cfg.aiEffect || 'cosmic-gold';
      const floatAnim =
        floatingMode
          ? 'animation__float="property: position; dir: alternate; dur: 2500; easing: easeInOutSine; loop: true; to: 0 1.52 -2.2"'
          : 'animation__float="property: position; dir: alternate; dur: 2500; easing: easeInOutSine; loop: true; to: 0 0 0.16"';

      return `
        <a-entity position="${basePos}" scale="${scale}" ${floatAnim}>
          <a-plane width="1.15" height="1.15" holo-ai-painting="src: #asset-${t.id}; effect: ${animEffect};"></a-plane>
          <a-ring color="#fbbf24" radius-inner="0.52" radius-outer="0.55" position="0 0 0.02" material="side: double; opacity: 0.65; transparent: true;"
            animation="property: rotation; to: 0 0 360; loop: true; dur: 9000; easing: linear;">
          </a-ring>
        </a-entity>
      `;
    }

    if (t.contentType === '3d') {
      const mUrl = t._resolvedMediaUrl || '';
      if (mUrl && (mUrl.endsWith('.jpg') || mUrl.endsWith('.png') || mUrl.endsWith('.webp') || mUrl.includes('burger'))) {
        return `
          <a-entity position="${basePos}" rotation="${rot}" scale="${scale}">
            <a-circle src="#asset-${t.id}" radius="0.52" material="side: double;"
              animation="property: rotation; to: 0 360 0; loop: true; dur: 8000; easing: linear;">
            </a-circle>
            <a-ring color="#e11d48" radius-inner="0.52" radius-outer="0.58" material="side: double;"
              animation="property: rotation; to: 0 360 0; loop: true; dur: 8000; easing: linear;">
            </a-ring>
          </a-entity>
        `;
      }
      if (!mUrl || mUrl === 'builtin:sculpture') {
        return `
          <a-entity position="${basePos}" rotation="${rot}" scale="${scale}">
            <a-torus-knot color="#f59e0b" radius="0.38" radius-tubular="0.06" metalness="0.65" roughness="0.25"
              animation="property: rotation; to: 0 360 360; loop: true; dur: 14000; easing: linear;">
            </a-torus-knot>
            <a-octahedron color="#38bdf8" radius="0.2" position="0 0 0"
              animation="property: rotation; to: 360 0 0; loop: true; dur: 7000; easing: linear;">
            </a-octahedron>
            <a-ring color="#38bdf8" radius-inner="0.58" radius-outer="0.63" rotation="70 0 0" material="side: double; opacity: 0.75"
              animation="property: rotation; to: 70 360 0; loop: true; dur: 9000; easing: linear;">
            </a-ring>
          </a-entity>
        `;
      }
      return `
        <a-gltf-model src="#asset-${t.id}" position="${basePos}" rotation="${rot}" scale="${scale}"
          animation="property: rotation; to: 0 360 0; loop: true; dur: 14000; easing: linear;">
        </a-gltf-model>
      `;
    }

    const safeTitle = (t.name || 'Exhibición Interactiva').replace(/"/g, "'");
    return `
      <a-entity position="${basePos}" rotation="${rot}" scale="${scale}"
        animation="property: position; dir: alternate; dur: 2200; easing: easeInOutSine; loop: true; to: ${floatingMode ? '0 1.55 -2.2' : '0 0.08 0.14'}">
        <a-plane width="1.42" height="0.82" color="#09090b" material="opacity: 0.92; side: double;"></a-plane>
        <a-plane width="1.46" height="0.86" position="0 0 -0.01" color="#f59e0b" material="opacity: 0.45; side: double;"></a-plane>
        <a-text value="${safeTitle}" align="center" color="#fbbf24" width="2.2" position="0 0.15 0.02"></a-text>
        <a-text value="Explora la ficha interactiva inferior" align="center" color="#e4e4e7" width="1.6" position="0 -0.1 0.02"></a-text>
      </a-entity>
    `;
  }

  function buildAssetsHTML(targetList) {
    let html = '<a-assets>';
    for (const t of targetList) {
      const mUrl = t._resolvedMediaUrl;
      const imgPath = t._resolvedImagePath;
      if (t.contentType === '3d' && mUrl && mUrl !== 'builtin:sculpture') {
        if (mUrl.endsWith('.jpg') || mUrl.endsWith('.png') || mUrl.endsWith('.webp') || mUrl.includes('burger')) {
          html += `<img id="asset-${t.id}" src="${mUrl}" crossorigin="anonymous" />`;
        } else {
          html += `<a-asset-item id="asset-${t.id}" src="${mUrl}"></a-asset-item>`;
        }
      } else if (t.contentType === 'image' && (mUrl || imgPath)) {
        html += `<img id="asset-${t.id}" src="${mUrl || imgPath}" crossorigin="anonymous" />`;
      } else if (t.contentType === 'video' && mUrl) {
        html += `<video id="video-asset-${t.id}" src="${mUrl}" preload="auto" loop muted playsinline webkit-playsinline crossorigin="anonymous"></video>`;
      }
    }
    html += '</a-assets>';
    return html;
  }

  async function resolveAllTargetAssets(list) {
    for (const t of list) {
      const rawImg = normalizeAssetUrl(t.imagePath);
      const rawMedia = normalizeAssetUrl(t.mediaUrl);
      t._resolvedImagePath = (window.DataClient ? await window.DataClient.resolveAssetUrl(rawImg) : rawImg) || rawImg;
      t._resolvedMediaUrl = (window.DataClient ? await window.DataClient.resolveAssetUrl(rawMedia) : rawMedia) || rawMedia;
    }
  }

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
        const png = new Image();
        png.onload = () => resolve(png);
        png.onerror = () => reject(new Error('Error procesando imagen ' + url));
        png.src = canvas.toDataURL('image/png');
      };
      img.onerror = () => reject(new Error('No se pudo cargar ' + url));
      img.src = url;
    });
  }

  async function compileTargetsInline() {
    compileNowBtn.disabled = true;
    loaderSpinner.classList.remove('hidden');
    loaderTitle.textContent = 'Compilando objetivos AR...';
    loaderDesc.textContent = 'Generando mapa binario .mind en el navegador.';
    try {
      const mod = await import('https://cdn.jsdelivr.net/npm/mind-ar@1.2.5/dist/mindar-image.prod.js');
      const Compiler = mod.Compiler || window.MINDAR?.IMAGE?.Compiler;
      if (!Compiler) throw new Error('Compilador MindAR no disponible.');

      const images = [];
      for (const t of targets) {
        images.push(await loadRasterizedImage(t._resolvedImagePath));
      }
      const compiler = new Compiler();
      await compiler.compileImageTargets(images, (progress) => {
        const pct = Math.min(100, Math.round(progress <= 1 ? progress * 100 : progress));
        loaderDesc.textContent = `Extrayendo características visuales: ${pct}%`;
      });
      const buffer = await compiler.exportData();
      const blob = new Blob([buffer], { type: 'application/octet-stream' });

      loaderDesc.textContent = 'Guardando archivo compilado...';
      if (window.DataClient) {
        await window.DataClient.saveMindForZone(museum.id, activeZone?.id, blob);
      }
      window.location.reload();
    } catch (err) {
      loaderSpinner.classList.add('hidden');
      loaderTitle.textContent = 'No se pudo compilar aquí';
      loaderDesc.textContent = err.message;
      compileNowBtn.disabled = false;
    }
  }

  compileNowBtn.addEventListener('click', compileTargetsInline);

  function mountSimulatorScene() {
    reticleFrame?.classList.add('hidden');
    fullscreenHint.classList.add('hidden');
    simBar.classList.remove('hidden');
    simBarLabel.textContent = 'Modo Simulador 3D';
    toggleModeBtn.textContent = 'Volver a Cámara AR';

    simTargetSelect.innerHTML = targets
      .map((t) => `<option value="${t.id}">#${t.index}: ${t.name}</option>`)
      .join('');
    const startTarget = targets.find((t) => t.id === initialTargetId) || targets[0];
    simTargetSelect.value = startTarget.id;

    const renderSimTarget = (targetId) => {
      stopNarration();
      const t = targets.find((item) => item.id === targetId) || targets[0];
      sceneContainer.innerHTML = `
        <a-scene embedded vr-mode-ui="enabled: false" background="color: #0b0e14" renderer="alpha: true; antialias: true; colorManagement: true">
          ${buildAssetsHTML([t])}
          <a-light type="ambient" intensity="0.95"></a-light>
          <a-light type="directional" position="2 4 3" intensity="1.2"></a-light>
          <a-plane position="0 0.25 -2.2" rotation="-90 0 0" width="6" height="6" color="#111827"></a-plane>
          <a-plane src="${t._resolvedImagePath}" position="0 1.45 -2.9" width="1.35" height="1.35" material="opacity: 0.32"></a-plane>
          ${buildTargetContentHTML(t, true)}
          <a-camera position="0 1.45 0"></a-camera>
        </a-scene>
      `;
      loadTargetGuide(t, true);
    };

    simTargetSelect.onchange = () => renderSimTarget(simTargetSelect.value);
    renderSimTarget(startTarget.id);
    loadingOverlay.classList.add('hidden');
  }

  async function mountAirModeScene() {
    reticleFrame?.classList.add('hidden');
    fullscreenHint.textContent = 'Modo En el Aire · Mueve tu teléfono para observar la pieza flotando';
    simBar.classList.remove('hidden');
    simBarLabel.textContent = 'Proyección en el Aire';
    toggleAirBtn.classList.add('active');
    toggleAirBtn.textContent = 'Cambiar a Escaneo Físico (.mind)';

    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false
        });
        airCameraFeed.srcObject = stream;
        airCameraFeed.classList.remove('hidden');
      }
    } catch {
      fullscreenHint.textContent = 'Modo En el Aire (activa cámara con HTTPS)';
    }

    simTargetSelect.innerHTML = targets.map((t) => `<option value="${t.id}">${t.name}</option>`).join('');
    const startTarget = targets.find((t) => t.id === initialTargetId) || targets[0];
    simTargetSelect.value = startTarget.id;

    const renderAirTarget = (targetId) => {
      stopNarration();
      const t = targets.find((item) => item.id === targetId) || targets[0];
      sceneContainer.innerHTML = `
        <a-scene embedded vr-mode-ui="enabled: false" renderer="alpha: true; antialias: true; colorManagement: true">
          ${buildAssetsHTML([t])}
          <a-light type="ambient" intensity="1.0"></a-light>
          <a-light type="directional" position="2 4 3" intensity="1.2"></a-light>
          ${buildTargetContentHTML(t, true)}
          <a-camera position="0 1.45 0" look-controls="magicWindowTrackingEnabled: true; touchEnabled: true"></a-camera>
        </a-scene>
      `;
      loadTargetGuide(t, true);
    };

    simTargetSelect.onchange = () => renderAirTarget(simTargetSelect.value);
    renderAirTarget(startTarget.id);
    loadingOverlay.classList.add('hidden');
  }

  async function mountRealArScene() {
    simBar.classList.add('hidden');
    fullscreenHint.classList.remove('hidden');

    const isLocalhost = ['localhost', '127.0.0.1'].includes(window.location.hostname);
    if (!window.isSecureContext && !isLocalhost) {
      loaderSpinner.classList.add('hidden');
      loaderTitle.textContent = 'Usa HTTPS para activar la cámara WebAR';
      loaderDesc.textContent = 'Abre la aplicación en Vercel HTTPS o en la app nativa macOS para acceder a la cámara.';
      loaderActions.classList.remove('hidden');
      fallbackAirBtn.href = `./ar.html?museumId=${encodeURIComponent(museum.id)}&air=1`;
      fallbackSimBtn.href = `./ar.html?museumId=${encodeURIComponent(museum.id)}&sim=1`;
      return;
    }

    const rawMindUrl = normalizeAssetUrl((activeZone && activeZone.mindFileUrl) || museum.mindFileUrl);
    const resolvedMindUrl = window.DataClient ? await window.DataClient.resolveAssetUrl(rawMindUrl) : rawMindUrl;

    if (!resolvedMindUrl) {
      loaderSpinner.classList.add('hidden');
      loaderTitle.textContent = 'Falta compilar el mapa .mind de esta zona';
      loaderDesc.textContent = 'Compila los objetivos ahora mismo directamente desde el navegador para habilitar la cámara.';
      compileNowBtn.classList.remove('hidden');
      loaderActions.classList.remove('hidden');
      fallbackAirBtn.href = `./ar.html?museumId=${encodeURIComponent(museum.id)}&air=1`;
      fallbackSimBtn.href = `./ar.html?museumId=${encodeURIComponent(museum.id)}&sim=1`;
      return;
    }

    const mindSrcWithCacheBust = resolvedMindUrl.startsWith('blob:')
      ? resolvedMindUrl
      : `${resolvedMindUrl}?v=${Date.now()}`;

    const mindarAttr = [
      `imageTargetSrc: ${mindSrcWithCacheBust}`,
      'uiScanning: no',
      'uiLoading: no',
      'maxTrack: 2',
      'filterMinCF: 0.001',
      'filterBeta: 1000',
      'warmupTolerance: 1',
      'missTolerance: 3'
    ].join('; ');

    const sceneEl = document.createElement('a-scene');
    sceneEl.setAttribute('mindar-image', mindarAttr);
    sceneEl.setAttribute('color-space', 'sRGB');
    sceneEl.setAttribute('renderer', 'colorManagement: true, physicallyCorrectLights: true, alpha: true');
    sceneEl.setAttribute('vr-mode-ui', 'enabled: false');
    sceneEl.setAttribute('device-orientation-permission-ui', 'enabled: false');

    let entitiesHTML = '';
    for (const t of targets) {
      entitiesHTML += `
        <a-entity id="ar-target-${t.id}" mindar-image-target="targetIndex: ${t.index}">
          ${buildTargetContentHTML(t, false)}
        </a-entity>
      `;
    }

    sceneEl.innerHTML = `
      ${buildAssetsHTML(targets)}
      <a-light type="ambient" intensity="1"></a-light>
      <a-light type="directional" position="1 3 2" intensity="1.15"></a-light>
      <a-camera position="0 0 0" look-controls="enabled: false"></a-camera>
      ${entitiesHTML}
    `;

    sceneContainer.innerHTML = '';
    sceneContainer.appendChild(sceneEl);

    sceneEl.addEventListener('arReady', () => {
      loadingOverlay.classList.add('hidden');
    });

    sceneEl.addEventListener('arError', () => {
      loaderSpinner.classList.add('hidden');
      loaderTitle.textContent = 'No se pudo activar la cámara';
      loaderDesc.textContent = 'Verifica los permisos de cámara en el navegador o prueba el Modo Simulador.';
      loaderActions.classList.remove('hidden');
      fallbackAirBtn.href = `./ar.html?museumId=${encodeURIComponent(museum.id)}&air=1`;
      fallbackSimBtn.href = `./ar.html?museumId=${encodeURIComponent(museum.id)}&sim=1`;
    });

    let activeTrackedCount = 0;
    for (const t of targets) {
      const entityEl = sceneEl.querySelector(`#ar-target-${t.id}`);
      if (!entityEl) continue;
      entityEl.addEventListener('targetFound', () => {
        activeTrackedCount++;
        fullscreenHint.style.opacity = '0';
        if (reticleFrame) reticleFrame.style.opacity = '0';
        const vid = document.getElementById(`video-asset-${t.id}`);
        if (vid) {
          vid.play().catch(() => {});
        }
        loadTargetGuide(t, true);
      });
      entityEl.addEventListener('targetLost', () => {
        activeTrackedCount = Math.max(0, activeTrackedCount - 1);
        if (activeTrackedCount === 0) {
          fullscreenHint.style.opacity = '1';
          if (reticleFrame) reticleFrame.style.opacity = '1';
        }
      });
    }
  }

  toggleModeBtn.addEventListener('click', () => {
    const nextSim = simMode ? '0' : '1';
    window.location.href = `./ar.html?museumId=${encodeURIComponent(museum.id)}&sim=${nextSim}`;
  });

  toggleAirBtn.addEventListener('click', () => {
    const nextAir = airMode ? '0' : '1';
    window.location.href = `./ar.html?museumId=${encodeURIComponent(museum.id)}&air=${nextAir}`;
  });

  // Inicialización principal (con fallback instantáneo y resolución IndexedDB)
  try {
    const museumsList = window.DataClient
      ? await window.DataClient.getMuseums()
      : await (await fetch('./api/museums')).json();
    museum = museumsList.find((m) => m.id === museumIdParam) || museumsList[0];
    if (!museum) throw new Error('No hay exhibiciones configuradas.');

    const paused = applyCeremonyStatus(museum.ceremonyStatus);
    if (paused) return;

    const zones = museum.zones || [];
    if (zones.length > 0) {
      activeZone = zones.find((z) => z.id === zoneIdParam) || zones[0];
      zoneSelect.innerHTML = zones
        .map((z) => `<option value="${z.id}">${z.name}${z.beaconId ? ` (${z.beaconId})` : ''}</option>`)
        .join('');
      zoneSelect.value = activeZone.id;
      zoneSelect.addEventListener('change', () => {
        const modeQ = simMode ? '&sim=1' : airMode ? '&air=1' : '';
        window.location.href = `./ar.html?museumId=${encodeURIComponent(museum.id)}&zoneId=${encodeURIComponent(zoneSelect.value)}${modeQ}`;
      });
    }

    targets = window.DataClient
      ? await window.DataClient.getTargets(museum.id, activeZone?.id)
      : await (await fetch(`./api/targets?museumId=${encodeURIComponent(museum.id)}`)).json();

    if (!targets.length && activeZone) {
      targets = window.DataClient
        ? await window.DataClient.getTargets(museum.id)
        : await (await fetch(`./api/targets?museumId=${encodeURIComponent(museum.id)}`)).json();
    }

    if (!targets.length) {
      loaderSpinner.classList.add('hidden');
      loaderTitle.textContent = `${museum.name} aún no tiene objetivos cargados`;
      loaderDesc.textContent = 'Abre el Estudio AR en Superadmin para escanear una pieza o cuadro.';
      loaderActions.classList.remove('hidden');
      fallbackAirBtn.classList.add('hidden');
      fallbackSimBtn.classList.add('hidden');
      return;
    }

    await resolveAllTargetAssets(targets);

    if (simMode) {
      mountSimulatorScene();
    } else if (airMode) {
      mountAirModeScene();
    } else {
      await mountRealArScene();
    }
  } catch (err) {
    loaderSpinner.classList.add('hidden');
    loaderTitle.textContent = 'Error cargando la experiencia';
    loaderDesc.textContent = err.message;
    loaderActions.classList.remove('hidden');
  }
});
