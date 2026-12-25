(() => {
  const THEMES = /*__THEMES_PLACEHOLDER__*/{};
  const BUILD_VER = /*__BUILD_VER_PLACEHOLDER__*/"dev";
  const THEME_NAMES = Object.keys(THEMES);
  const DEFAULT_THEME = THEME_NAMES[0] || 'Prism Adaptive';
  const STORAGE_KEY = 'agy_prism_config_v3';
  const LEGACY_STORAGE_KEY = 'agy_prism_config_v2';
  const STYLE_ID = 'agy-prism-active-style';
  const BG_LAYER_ID = 'agy-prism-bg-layer';
  const GLASS_CANVAS_ID = 'agy-prism-glass-canvas';
  const SIDEBAR_BTN_ID = 'agy-prism-sidebar-btn';
  const MAX_HISTORY = 30;

  if (window.__AGY_PRISM__ && typeof window.__AGY_PRISM__.destroy === 'function') {
    try { window.__AGY_PRISM__.destroy(); } catch (_) {}
  }

  const C = window.__AGY_PRISM_COLOR__;
  const P = window.__AGY_PRISM_PROFILES__;
  const I = window.__AGY_PRISM_INTELLIGENCE__;

  const MODEL_ACCENTS = [
    [/gemini|argon|neon|helium|hydrogen|carbon/i, '#60a5fa', '#818cf8'],
    [/claude|sonnet|opus|haiku|anthropic/i, '#f59e0b', '#fb7185'],
    [/gpt|openai|o1|o3|o4|codex/i, '#10b981', '#38bdf8'],
    [/deepseek|qwen/i, '#38bdf8', '#6366f1'],
    [/flash|lite/i, '#2dd4bf', '#60a5fa'],
    [/orchestrator|pro|ultra/i, '#a78bfa', '#38bdf8'],
    [/llama|mistral/i, '#fb923c', '#f472b6']
  ];

  function defaultConfig() {
    const t = THEMES[DEFAULT_THEME] || {};
    return {
      schemaVersion: 3,
      theme: DEFAULT_THEME,
      activeProfile: 'custom',
      performanceMode: 'balanced',
      intelligenceEnabled: false,
      automationRules: I ? cloneCfg(I.DEFAULT_RULES) : [],
      followHost: Boolean(t.followHost),
      followModel: t.followModel !== false,
      glowStrength: typeof t.glowStrength === 'number' ? t.glowStrength : 0.65,
      glassAlpha: typeof t.glassAlpha === 'number' ? t.glassAlpha : 0.64,
      glassBlur: typeof t.glassBlur === 'number' ? t.glassBlur : 14,
      dimming: typeof t.dimming === 'number' ? t.dimming : 0.2,
      wallpaperMode: 'gradient',
      customImage: '',
      customVideo: '',
      parallax: false,
      ambientMotion: false,
      targetFps: 30,
      accentOverride: '',
      customPresets: {},
      companion: {
        enabled: false,
        id: 'none',
        position: 'bottom-right',
        size: 'md',
        scale: 1.0,
        opacity: 1.0,
        x: null,
        y: null
      }
    };
  }

  function cloneCfg(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function clampNum(v, min, max, fallback) {
    const n = Number(v);
    return Number.isFinite(n) ? C.clamp(n, min, max) : fallback;
  }

  function sanitizeConfig(raw) {
    const base = defaultConfig();
    const src = (raw && typeof raw === 'object' && !Array.isArray(raw)) ? raw : {};
    const merged = { ...base, ...src };
    merged.schemaVersion = 3;
    merged.activeProfile = typeof merged.activeProfile === 'string' && merged.activeProfile.trim()
      ? merged.activeProfile.trim()
      : 'custom';
    merged.performanceMode = ['eco', 'balanced', 'quality'].includes(merged.performanceMode)
      ? merged.performanceMode
      : 'balanced';
    merged.intelligenceEnabled = Boolean(merged.intelligenceEnabled);
    merged.automationRules = I
      ? I.sanitizeRules(Array.isArray(merged.automationRules) ? merged.automationRules : base.automationRules)
      : [];
    merged.followHost = Boolean(merged.followHost);
    merged.followModel = Boolean(merged.followModel);
    merged.glowStrength = clampNum(merged.glowStrength, 0, 1, base.glowStrength);
    merged.glassAlpha = clampNum(merged.glassAlpha, 0.15, 0.96, base.glassAlpha);
    merged.glassBlur = clampNum(merged.glassBlur, 0, 28, base.glassBlur);
    merged.dimming = clampNum(merged.dimming, 0, 0.8, base.dimming);
    merged.targetFps = clampNum(merged.targetFps, 15, 60, base.targetFps);
    merged.parallax = Boolean(merged.parallax);
    merged.ambientMotion = Boolean(merged.ambientMotion);
    merged.wallpaperMode = ['gradient', 'image', 'video'].includes(merged.wallpaperMode) ? merged.wallpaperMode : 'gradient';
    merged.customImage = typeof merged.customImage === 'string' ? merged.customImage : '';
    merged.customVideo = typeof merged.customVideo === 'string' ? merged.customVideo : '';
    merged.accentOverride = (typeof merged.accentOverride === 'string' && merged.accentOverride.trim() && C.parseColor(merged.accentOverride))
      ? C.rgbToHex(C.parseColor(merged.accentOverride))
      : '';
    merged.customPresets = (merged.customPresets && typeof merged.customPresets === 'object' && !Array.isArray(merged.customPresets))
      ? merged.customPresets
      : {};
    const compSrc = (merged.companion && typeof merged.companion === 'object') ? merged.companion : {};
    merged.companion = {
      ...base.companion,
      ...compSrc,
      enabled: Boolean(compSrc.enabled),
      id: typeof compSrc.id === 'string' ? compSrc.id : 'none',
      scale: clampNum(compSrc.scale, 0.6, 1.8, 1.0),
      opacity: clampNum(compSrc.opacity, 0.2, 1.0, 1.0),
      x: typeof compSrc.x === 'number' && Number.isFinite(compSrc.x) ? compSrc.x : null,
      y: typeof compSrc.y === 'number' && Number.isFinite(compSrc.y) ? compSrc.y : null
    };
    if (!THEMES[merged.theme] && !merged.customPresets[merged.theme]) merged.theme = DEFAULT_THEME;
    return merged;
  }

  function cssUrlEscape(url) {
    return String(url || '').replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/[\r\n]/g, '');
  }

  function loadConfig() {
    const base = defaultConfig();
    const init = window.__AGY_PRISM_INIT_CONFIG__;
    let stored = null;
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
      if (raw) stored = JSON.parse(raw);
    } catch (_) {}
    const merged = { ...base, ...(init && typeof init === 'object' ? init : {}), ...(stored || {}) };
    merged.companion = { ...base.companion, ...((init && init.companion) || {}), ...((stored && stored.companion) || {}) };
    return sanitizeConfig(merged);
  }

  let config = loadConfig();
  let undoStack = [];
  let redoStack = [];
  let companionCtrl = null;
  const intelligenceEngine = I ? I.createEngine() : null;
  let effectsPaused = false;
  let hostObserver = null;
  let resizeObserver = null;
  let holeObserver = null;
  let debounceTimer = null;
  let parallaxRaf = 0;
  let lastParallaxMs = 0;
  let lastDetected = { hostBg: '', hostFg: '', hostIsLight: false, modelName: '', modelAccent: '', contrastRatio: 0 };

  function allThemes() {
    return { ...THEMES, ...(config.customPresets || {}) };
  }

  function detectHostAndModel() {
    const rootStyle = getComputedStyle(document.documentElement);
    const bodyStyle = getComputedStyle(document.body || document.documentElement);
    const rawBg = rootStyle.getPropertyValue('--background').trim() || bodyStyle.backgroundColor || '';
    const rawFg = rootStyle.getPropertyValue('--foreground').trim() || bodyStyle.color || '';
    const rawPrimary = rootStyle.getPropertyValue('--primary').trim() || '';
    const bgRgb = C.parseColor(rawBg);
    const fgRgb = C.parseColor(rawFg);
    const hostIsLight = bgRgb ? C.relativeLuminance(bgRgb) > 0.45 : window.matchMedia('(prefers-color-scheme: light)').matches;

    let modelName = '';
    let modelAccent = '';
    let modelSecondary = '';
    const candidates = document.querySelectorAll(
      '[data-testid*="model" i], button[aria-label*="model" i], [role="button"][aria-label*="model" i]'
    );
    for (const el of candidates) {
      const txt = (el.textContent || el.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ');
      if (txt && txt.length <= 64) {
        modelName = txt;
        const col = C.parseColor(getComputedStyle(el).color);
        if (C.isSaturated(col)) modelAccent = C.rgbToHex(col);
        break;
      }
    }
    if (!modelName) {
      const pills = document.querySelectorAll('.surface-composer button, footer button');
      for (const el of pills) {
        const txt = (el.textContent || '').trim().replace(/\s+/g, ' ');
        if (txt && txt.length <= 48 && MODEL_ACCENTS.some(([rx]) => rx.test(txt))) {
          modelName = txt;
          break;
        }
      }
    }
    if (modelName && !modelAccent) {
      for (const [rx, p, s] of MODEL_ACCENTS) {
        if (rx.test(modelName)) {
          modelAccent = p;
          modelSecondary = s;
          break;
        }
      }
    }
    if (!modelAccent && rawPrimary) {
      const pr = C.parseColor(rawPrimary);
      if (C.isSaturated(pr)) modelAccent = C.rgbToHex(pr);
    }

    lastDetected = {
      hostBg: bgRgb ? C.rgbToHex(bgRgb) : (hostIsLight ? '#f8fafc' : '#0d111c'),
      hostFg: fgRgb ? C.rgbToHex(fgRgb) : (hostIsLight ? '#0f172a' : '#f1f5f9'),
      hostIsLight,
      modelName,
      modelAccent,
      modelSecondary,
      contrastRatio: 0
    };
    return lastDetected;
  }

  function resolvePalette() {
    const mergedThemes = allThemes();
    const preset = mergedThemes[config.theme] || THEMES[DEFAULT_THEME] || {};
    const det = detectHostAndModel();
    const isLight = config.followHost ? det.hostIsLight : Boolean(preset.isLight);
    const baseRgb = config.followHost
      ? (C.parseColor(det.hostBg) || (isLight ? [246, 248, 252] : [13, 17, 28]))
      : (C.parseColor(`rgb(${preset.overlayRgb || (isLight ? '245, 248, 252' : '13, 17, 28')})`) || [13, 17, 28]);
    const overrideRgb = config.accentOverride ? C.parseColor(config.accentOverride) : null;
    const primaryHex = overrideRgb
      ? C.rgbToHex(overrideRgb)
      : ((config.followModel && det.modelAccent) ? det.modelAccent : (preset.primary || '#818cf8'));
    const primaryRgb = C.parseColor(primaryHex) || [129, 140, 248];
    const secondaryHex = (config.followModel && det.modelSecondary) ? det.modelSecondary : (preset.secondary || '#38bdf8');
    const secondaryRgb = C.parseColor(secondaryHex) || [56, 189, 248];
    const rawFg = config.followHost ? det.hostFg : (preset.uiTextColor || (isLight ? '#0f172a' : '#f1f5f9'));
    const fgRgb = C.parseColor(rawFg);
    const uiText = C.ensureReadableInk(fgRgb, baseRgb, 4.5);
    const uiMuted = isLight ? '#475569' : '#94a3b8';
    lastDetected.contrastRatio = C.contrastRatio(C.parseColor(uiText), baseRgb);

    const glow = C.clamp(Number(config.glowStrength ?? 0.65), 0, 1);
    const glassA = C.clamp(Number(config.glassAlpha ?? 0.64), 0.15, 0.96);
    const dimA = C.clamp(Number(config.dimming ?? 0.2), 0, 0.8);
    return {
      preset,
      isLight,
      baseRgb,
      primaryHex,
      primaryRgb,
      secondaryHex,
      secondaryRgb,
      uiText,
      uiMuted,
      glow,
      glassA,
      dimA,
      pureBg: config.followHost
        ? `radial-gradient(ellipse 78% 54% at 16% 12%, ${C.rgba(primaryRgb, 0.14 * glow + 0.04)}, transparent 62%), radial-gradient(ellipse 70% 52% at 86% 88%, ${C.rgba(secondaryRgb, 0.11 * glow + 0.03)}, transparent 62%), linear-gradient(160deg, ${C.rgbToHex(baseRgb)} 0%, ${C.rgba(baseRgb, 0.96)} 100%)`
        : (preset.pureBg || `linear-gradient(160deg, ${C.rgbToHex(baseRgb)}, #090d16)`)
    };
  }

  function mediaUrl(rel) {
    if (!rel) return '';
    if (/^(https?:|data:|blob:)/i.test(rel)) return rel;
    const base = window.__AGY_PRISM_MEDIA_BASE__;
    return base ? `${base}/${rel.replace(/^\/+/, '')}` : rel;
  }

  function getEffectiveCaps() {
    if (P && typeof P.resolvePerformanceCaps === 'function') {
      const caps = P.resolvePerformanceCaps(config.performanceMode, config);
      if (effectsPaused) {
        caps.parallax = false;
        caps.ambientMotion = false;
        caps.allowVideoAutoplay = false;
      }
      return caps;
    }
    return {
      mode: config.performanceMode || 'balanced',
      parallax: Boolean(config.parallax) && !effectsPaused,
      ambientMotion: Boolean(config.ambientMotion) && !effectsPaused,
      allowVideoAutoplay: !effectsPaused,
      targetFps: Number(config.targetFps || 30),
      glassBlur: Number(config.glassBlur ?? 14)
    };
  }

  function syncBackgroundLayer(p) {
    let layer = document.getElementById(BG_LAYER_ID);
    if (!layer) {
      layer = document.createElement('div');
      layer.id = BG_LAYER_ID;
      document.body.prepend(layer);
    }
    const mode = config.wallpaperMode;
    const imgSrc = mode === 'image' ? mediaUrl(config.customImage || p.preset.wallpaper) : '';
    const vidSrc = mode === 'video' ? mediaUrl(config.customVideo || p.preset.wallpaperVideo) : '';
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const caps = getEffectiveCaps();

    if (vidSrc) {
      let vid = layer.querySelector('video');
      if (!vid || vid.dataset.src !== vidSrc) {
        layer.innerHTML = '';
        vid = document.createElement('video');
        vid.dataset.src = vidSrc;
        vid.src = vidSrc;
        vid.muted = true;
        vid.loop = true;
        vid.playsInline = true;
        vid.preload = 'auto';
        vid.autoplay = !reduced && caps.allowVideoAutoplay;
        vid.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;opacity:0;transition:opacity 0.25s ease;';
        vid.addEventListener('loadeddata', () => {
          vid.style.opacity = '1';
          if (!document.hidden && !reduced && caps.allowVideoAutoplay) vid.play().catch(() => {});
        }, { once: true });
        vid.addEventListener('error', () => {
          // Codec/stream failed — fall back to theme gradient instead of showing a black screen.
          vid.remove();
          layer.style.backgroundImage = p.pureBg;
        }, { once: true });
        layer.appendChild(vid);
        const scrim = document.createElement('div');
        scrim.className = 'prism-scrim';
        layer.appendChild(scrim);
      }
      if (document.hidden || reduced || !caps.allowVideoAutoplay) vid.pause();
      else vid.play().catch(() => {});
      // Keep theme gradient underneath while buffering so frame-0 never flashes black.
      layer.style.backgroundImage = p.pureBg;
      layer.dataset.ambient = '0';
    } else if (imgSrc) {
      if (layer.querySelector('video')) layer.innerHTML = '';
      if (!layer.querySelector('.prism-scrim')) {
        const scrim = document.createElement('div');
        scrim.className = 'prism-scrim';
        layer.appendChild(scrim);
      }
      layer.style.backgroundImage = `url("${cssUrlEscape(imgSrc)}")`;
      layer.style.backgroundSize = 'cover';
      layer.style.backgroundPosition = p.preset.bgPosition || 'center center';
      layer.dataset.ambient = '0';
    } else {
      layer.innerHTML = '';
      layer.style.backgroundImage = p.pureBg;
      layer.dataset.ambient = caps.ambientMotion && !reduced ? '1' : '0';
    }

    const scrim = layer.querySelector('.prism-scrim');
    if (scrim) {
      scrim.style.cssText = `position:absolute;inset:0;pointer-events:none;background:${C.rgba(p.baseRgb, p.dimA)};`;
    }
    if (!caps.parallax || reduced) {
      layer.style.transform = '';
    }
    syncPrebakedGlass(p, imgSrc, caps.glassBlur);
  }

  function syncPrebakedGlass(p, imgSrc, effectiveBlur) {
    const blur = C.clamp(Number(effectiveBlur ?? config.glassBlur ?? 14), 0, 28);
    let canvas = document.getElementById(GLASS_CANVAS_ID);
    if (!imgSrc || blur <= 0 || /\.gif(\?|$)/i.test(imgSrc)) {
      if (canvas) canvas.remove();
      return;
    }
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = GLASS_CANVAS_ID;
      canvas.style.cssText = 'position:fixed;inset:0;z-index:-1;pointer-events:none;opacity:0.28;';
      document.body.prepend(canvas);
    }
    const w = Math.max(64, Math.round(window.innerWidth / 6));
    const h = Math.max(64, Math.round(window.innerHeight / 6));
    if (canvas.width === w && canvas.height === h && canvas.dataset.src === imgSrc && canvas.dataset.blur === String(blur)) {
      return;
    }
    canvas.width = w;
    canvas.height = h;
    canvas.dataset.src = imgSrc;
    canvas.dataset.blur = String(blur);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, w, h);
      ctx.filter = `blur(${Math.max(1, blur / 2)}px)`;
      ctx.drawImage(img, -12, -12, w + 24, h + 24);
    };
    img.src = imgSrc;
  }

  function syncBrowserHole() {
    const shell = document.querySelector('.agy-shell');
    const bg = document.getElementById(BG_LAYER_ID);
    if (!shell || !bg) return;
    const hasHole = document.body.dataset.hasBrowserHole === 'true';
    shell.setAttribute('data-prism-hole-active', hasHole ? '1' : '0');
    bg.style.clipPath = hasHole
      ? 'polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, 50% 0, 50% 100%, 100% 100%, 100% 0)'
      : '';
  }

  function injectStyle(p) {
    let el = document.getElementById(STYLE_ID);
    if (!el) {
      el = document.createElement('style');
      el.id = STYLE_ID;
      (document.head || document.documentElement).appendChild(el);
    }
    const borderColor = C.rgba(p.primaryRgb, p.isLight ? 0.2 : 0.24);
    const cardBg = C.rgba(p.isLight ? [255, 255, 255] : p.baseRgb.map((v) => Math.min(255, v + 8)), Math.min(0.94, p.glassA + 0.06));
    const modalBg = C.rgba(p.isLight ? [252, 253, 255] : p.baseRgb, 0.97);
    const modalHeaderBg = C.rgba(p.isLight ? [242, 246, 252] : p.baseRgb.map((v) => Math.min(255, v + 10)), 0.95);
    const glowShadow = `0 0 ${Math.round(18 + p.glow * 26)}px ${C.rgba(p.primaryRgb, 0.28 * p.glow)}`;

    // Strictly zero live backdrop-filter blur and zero relational parent selectors.
    el.textContent = `
      :root {
        --prism-primary: ${p.primaryHex};
        --prism-secondary: ${p.secondaryHex};
        --prism-ui-text: ${p.uiText};
        --prism-ui-muted: ${p.uiMuted};
        --prism-border: ${borderColor};
        --prism-card-bg: ${cardBg};
        --prism-card-selected-bg: ${C.rgba(p.primaryRgb, p.isLight ? 0.16 : 0.24)};
        --prism-modal-bg: ${modalBg};
        --prism-modal-header-bg: ${modalHeaderBg};
      }
      #${BG_LAYER_ID} {
        position: fixed;
        inset: -12px;
        z-index: -2;
        pointer-events: none;
        overflow: hidden;
        transition: opacity 0.25s ease, transform 0.18s ease-out;
        will-change: transform;
      }
      #${BG_LAYER_ID}[data-ambient="1"] {
        background-size: 135% 135%;
        animation: prism-ambient-drift 20s ease-in-out infinite alternate;
      }
      @keyframes prism-ambient-drift {
        0% { background-position: 0% 0%; }
        100% { background-position: 100% 100%; }
      }
      .agy-shell { background: transparent !important; }
      .surface-composer,
      div.relative.flex.flex-col.rounded-lg.border {
        border-color: ${borderColor} !important;
        box-shadow: ${glowShadow} !important;
        transition: border-color 0.2s ease, box-shadow 0.2s ease;
      }
      .surface-composer:focus-within {
        border-color: ${p.primaryHex} !important;
        box-shadow: 0 0 ${Math.round(22 + p.glow * 30)}px ${C.rgba(p.primaryRgb, 0.42 * p.glow)} !important;
      }
      [data-testid="project-selector-trigger"],
      [aria-label="Select Environment"],
      [data-testid="branch-pill-trigger"] {
        background-color: ${C.rgba(p.isLight ? [232, 238, 246] : p.baseRgb.map((v) => Math.min(255, v + 22)), 0.72)} !important;
        color: ${p.uiText} !important;
        border-color: ${borderColor} !important;
      }
      [data-testid="agent-response"] {
        background-color: ${C.rgba(p.isLight ? [255, 255, 255] : p.baseRgb, Math.min(0.86, p.glassA + 0.08))};
        border: 1px solid ${C.rgba(p.primaryRgb, 0.14)};
        border-radius: 12px;
      }
      #${SIDEBAR_BTN_ID} {
        display: flex;
        align-items: center;
        justify-content: flex-start;
        gap: 6px;
        width: 100%;
        height: 32px;
        margin: 0;
        padding: 4px 10px;
        border-radius: 8px;
        border: none;
        background: transparent;
        color: ${p.uiText};
        font: 400 13px/1.2 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        cursor: pointer;
        opacity: 0.88;
        transition: background-color 150ms ease, opacity 150ms ease;
      }
      #${SIDEBAR_BTN_ID}:hover {
        background-color: ${p.isLight ? 'rgba(15, 23, 42, 0.06)' : 'rgba(148, 163, 184, 0.14)'};
        opacity: 1;
      }
      #${SIDEBAR_BTN_ID} svg {
        width: 16px;
        height: 16px;
        flex: none;
        color: ${p.primaryHex};
      }
      @media (prefers-reduced-motion: reduce) {
        #${BG_LAYER_ID},
        #${BG_LAYER_ID}[data-ambient="1"],
        .surface-composer,
        #${SIDEBAR_BTN_ID} {
          animation: none !important;
          transition: none !important;
        }
      }
    `;
  }

  function findSidebarContainer() {
    const autoBtn = document.querySelector('[data-testid="automations-button"]');
    if (autoBtn && autoBtn.parentElement) return autoBtn.parentElement;
    const pluginsBtn = document.querySelector('[data-testid="plugins-button"]');
    if (pluginsBtn && pluginsBtn.parentElement && pluginsBtn.parentElement.parentElement) {
      return pluginsBtn.parentElement.parentElement;
    }
    const mgmtBtn = document.querySelector('[data-testid="agy-management-trigger"]');
    if (mgmtBtn && mgmtBtn.parentElement && mgmtBtn.parentElement.parentElement) {
      return mgmtBtn.parentElement.parentElement;
    }
    return document.querySelector('aside, nav[aria-label], [data-testid="sidebar"]');
  }

  function ensureSidebarTrigger() {
    const existing = document.getElementById(SIDEBAR_BTN_ID);
    const nav = findSidebarContainer();
    if (!nav) return;
    if (existing && nav.contains(existing)) return;
    if (existing) existing.remove();
    const btn = document.createElement('button');
    btn.id = SIDEBAR_BTN_ID;
    btn.type = 'button';
    btn.innerHTML = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true"><polygon points="12,3 4,20 12,16.5" fill="var(--prism-primary,#818cf8)" opacity="0.9"/><polygon points="12,3 12,16.5 20,20" fill="var(--prism-secondary,#2dd4bf)" opacity="0.85"/><polygon points="4,20 12,16.5 20,20" fill="#e2e8f0" opacity="0.45"/><polygon points="12,3 4,20 20,20" stroke="#f8fafc" stroke-opacity="0.7" stroke-width="1.2" stroke-linejoin="round"/></svg><span>Prism Studio</span>`;
    btn.title = 'Open AGY Prism Theme Studio (Ctrl+Shift+T)';
    btn.setAttribute('aria-label', 'Prism Studio');
    btn.addEventListener('click', () => openStudio());
    nav.appendChild(btn);
  }

  function persistConfig() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(config)); } catch (_) {}
    if (typeof window.agyPrismSaveConfig === 'function') {
      try { window.agyPrismSaveConfig(JSON.stringify(config)); } catch (_) {}
    }
  }

  function applyAll() {
    const p = resolvePalette();
    injectStyle(p);
    syncBackgroundLayer(p);
    syncBrowserHole();
    ensureSidebarTrigger();
    if (!companionCtrl && window.__AGY_PRISM_COMPANIONS__) {
      companionCtrl = window.__AGY_PRISM_COMPANIONS__.createController((x, y) => {
        updateConfig({ companion: { ...config.companion, x, y } }, true);
      });
    }
    if (companionCtrl) companionCtrl.apply(config.companion, p.primaryHex);
  }

  function scheduleRefresh() {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(applyAll, 140);
  }

  function pushHistory() {
    undoStack.push(cloneCfg(config));
    if (undoStack.length > MAX_HISTORY) undoStack.shift();
    redoStack = [];
  }

  function updateConfig(patch, skipHistory) {
    if (!patch || typeof patch !== 'object') return;
    if (!skipHistory) pushHistory();
    config = sanitizeConfig({
      ...config,
      ...patch,
      companion: patch.companion ? { ...config.companion, ...patch.companion } : config.companion,
      customPresets: patch.customPresets !== undefined ? patch.customPresets : config.customPresets
    });
    persistConfig();
    applyAll();
  }

  function undo() {
    if (!undoStack.length) return false;
    redoStack.push(cloneCfg(config));
    config = undoStack.pop();
    persistConfig();
    applyAll();
    return true;
  }

  function redo() {
    if (!redoStack.length) return false;
    undoStack.push(cloneCfg(config));
    config = redoStack.pop();
    persistConfig();
    applyAll();
    return true;
  }

  function resetConfig() {
    pushHistory();
    config = defaultConfig();
    persistConfig();
    applyAll();
  }

  function applyProfile(profileId) {
    if (!P) return false;
    const prof = P.getProfile(profileId);
    if (!prof) return false;
    updateConfig({ ...prof.settings, activeProfile: prof.id });
    return true;
  }

  function executeAction(action) {
    if (!action || typeof action !== 'object') return false;
    switch (action.type) {
      case 'setTheme': updateConfig({ theme: String(action.value || DEFAULT_THEME) }); return true;
      case 'setAccent': updateConfig({ accentOverride: String(action.value || '') }); return true;
      case 'setProfile': return applyProfile(String(action.value || ''));
      case 'setPerformanceMode': updateConfig({ performanceMode: String(action.value || 'balanced') }); return true;
      case 'setCompanionEnabled': updateConfig({ companion: { ...config.companion, enabled: Boolean(action.value) } }); return true;
      case 'setWallpaperMode': updateConfig({ wallpaperMode: String(action.value || 'gradient') }); return true;
      case 'pauseEffects': effectsPaused = Boolean(action.value); applyAll(); return true;
      default: return false;
    }
  }

  function evaluateAutomation(trigger, extra) {
    if (!config.intelligenceEnabled || !intelligenceEngine) return [];
    const ctx = {
      activeProfile: config.activeProfile,
      hostIsLight: lastDetected.hostIsLight,
      modelName: lastDetected.modelName,
      hidden: Boolean(document.hidden),
      hour: new Date().getHours(),
      ...(extra || {})
    };
    const actions = intelligenceEngine.run(config.automationRules, trigger, ctx);
    for (const a of actions) executeAction(a.action);
    return actions;
  }

  function importPackage(manifest) {
    if (!P || typeof P.validatePackage !== 'function') {
      return { ok: false, errors: ['Profiles module unavailable'] };
    }
    const res = P.validatePackage(manifest);
    if (!res.ok) return res;
    if (manifest.type === 'theme') {
      const next = { ...(config.customPresets || {}), [manifest.name]: manifest.payload };
      updateConfig({ customPresets: next, theme: manifest.name });
    } else if (manifest.type === 'profile') {
      updateConfig({ ...manifest.payload, activeProfile: 'custom' });
    } else if (manifest.type === 'wallpaper') {
      updateConfig({
        wallpaperMode: manifest.payload.wallpaperMode || 'image',
        customImage: manifest.payload.customImage || config.customImage,
        customVideo: manifest.payload.customVideo || config.customVideo
      });
    } else if (manifest.type === 'automation' && I) {
      const merged = I.sanitizeRules([...(config.automationRules || []), ...(Array.isArray(manifest.payload.rules) ? manifest.payload.rules : [manifest.payload])]);
      updateConfig({ automationRules: merged });
    }
    return { ok: true, errors: [] };
  }

  function openStudio() {
    if (window.__AGY_PRISM_STUDIO__) {
      window.__AGY_PRISM_STUDIO__.open({
        getState: () => cloneCfg(config),
        getThemes: () => allThemes(),
        getDetected: () => lastDetected,
        getEffectiveCaps,
        getActiveAccent: () => resolvePalette().primaryHex,
        canUndo: () => undoStack.length > 0,
        canRedo: () => redoStack.length > 0,
        undo,
        redo,
        updateConfig,
        applyProfile,
        evaluateAutomation,
        getAutomationHistory: () => intelligenceEngine ? intelligenceEngine.getHistory() : [],
        importPackage,
        resetConfig,
        previewCompanionState: (st) => companionCtrl && companionCtrl.previewState(st)
      });
    }
  }

  function onPointerMove(e) {
    const caps = getEffectiveCaps();
    if (!caps.parallax || document.hidden) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const minInterval = Math.max(16, Math.round(1000 / Math.max(10, Math.min(60, caps.targetFps))));
    const now = performance.now();
    if (now - lastParallaxMs < minInterval) return;
    lastParallaxMs = now;
    if (parallaxRaf) cancelAnimationFrame(parallaxRaf);
    const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * -10;
    const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * -10;
    parallaxRaf = requestAnimationFrame(() => {
      const layer = document.getElementById(BG_LAYER_ID);
      if (layer) layer.style.transform = `translate3d(${nx.toFixed(1)}px, ${ny.toFixed(1)}px, 0)`;
    });
  }

  function onKeydown(e) {
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 't') {
      e.preventDefault();
      openStudio();
    }
  }

  function onVisibility() {
    if (document.hidden) {
      evaluateAutomation('visibility-change', { hidden: true });
    } else if (effectsPaused) {
      effectsPaused = false;
      applyAll();
    }
    const caps = getEffectiveCaps();
    const vid = document.querySelector(`#${BG_LAYER_ID} video`);
    if (vid) {
      if (document.hidden || !caps.allowVideoAutoplay) vid.pause();
      else vid.play().catch(() => {});
    }
  }

  function destroy() {
    clearTimeout(debounceTimer);
    if (parallaxRaf) cancelAnimationFrame(parallaxRaf);
    if (hostObserver) hostObserver.disconnect();
    if (holeObserver) holeObserver.disconnect();
    if (resizeObserver) resizeObserver.disconnect();
    window.removeEventListener('keydown', onKeydown);
    window.removeEventListener('pointermove', onPointerMove);
    document.removeEventListener('visibilitychange', onVisibility);
    if (companionCtrl) companionCtrl.destroy();
    [STYLE_ID, BG_LAYER_ID, GLASS_CANVAS_ID, SIDEBAR_BTN_ID, 'agy-prism-studio-backdrop', 'agy-prism-studio-css'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.remove();
    });
    const shell = document.querySelector('.agy-shell');
    if (shell) shell.removeAttribute('data-prism-hole-active');
  }

  function start() {
    applyAll();
    evaluateAutomation('startup');
    window.addEventListener('keydown', onKeydown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    if (typeof MutationObserver === 'function') {
      holeObserver = new MutationObserver(() => syncBrowserHole());
      holeObserver.observe(document.body, { attributes: true, attributeFilter: ['data-has-browser-hole'] });
      hostObserver = new MutationObserver(() => scheduleRefresh());
      hostObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style', 'data-theme'] });
    }
    if (typeof ResizeObserver === 'function') {
      resizeObserver = new ResizeObserver(() => scheduleRefresh());
      resizeObserver.observe(document.documentElement);
    }
  }

  window.__AGY_PRISM__ = {
    version: BUILD_VER,
    openStudio,
    applyAll,
    updateConfig,
    applyProfile,
    evaluateAutomation,
    getEffectiveCaps,
    getAutomationHistory: () => intelligenceEngine ? intelligenceEngine.getHistory() : [],
    importPackage,
    sanitizeConfig,
    undo,
    redo,
    resetConfig,
    getConfig: () => config,
    getDetected: () => lastDetected,
    destroy
  };
  window.__AGY_PRISM_REMOVE__ = destroy;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
