// AGY Prism Theme 3.0 payload (prism-js-1798173554)
(function (root) {
  function clamp(n, min, max) {
    return Math.max(min, Math.min(max, n));
  }

  function parseColor(str) {
    if (!str) return null;
    const s = String(str).trim();
    const hex = s.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
    if (hex) {
      let h = hex[1];
      if (h.length === 3) h = h.split('').map((c) => c + c).join('');
      return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
    }
    const rgb = s.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i);
    if (rgb) {
      return [clamp(Number(rgb[1]), 0, 255), clamp(Number(rgb[2]), 0, 255), clamp(Number(rgb[3]), 0, 255)];
    }
    const hsl = s.match(/hsla?\(\s*([\d.]+)[,\s]+([\d.]+)%[,\s]+([\d.]+)%/i);
    if (hsl) {
      return hslToRgb(Number(hsl[1]), Number(hsl[2]), Number(hsl[3]));
    }
    return null;
  }

  function rgbToHex(rgb) {
    if (!rgb) return '#000000';
    return '#' + rgb.map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
  }

  function rgba(rgb, a) {
    return `rgba(${Math.round(rgb[0])}, ${Math.round(rgb[1])}, ${Math.round(rgb[2])}, ${clamp(a, 0, 1).toFixed(3)})`;
  }

  function rgbToHsl(rgb) {
    const r = clamp(rgb[0], 0, 255) / 255;
    const g = clamp(rgb[1], 0, 255) / 255;
    const b = clamp(rgb[2], 0, 255) / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0;
    let s = 0;
    const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
    }
    return [Math.round(h) % 360, Math.round(s * 100), Math.round(l * 100)];
  }

  function hslToRgb(h, s, l) {
    const hh = ((Number(h) % 360) + 360) % 360;
    const ss = clamp(Number(s), 0, 100) / 100;
    const ll = clamp(Number(l), 0, 100) / 100;
    const c = (1 - Math.abs(2 * ll - 1)) * ss;
    const x = c * (1 - Math.abs(((hh / 60) % 2) - 1));
    const m = ll - c / 2;
    let r = 0, g = 0, b = 0;
    if (hh < 60) { r = c; g = x; }
    else if (hh < 120) { r = x; g = c; }
    else if (hh < 180) { g = c; b = x; }
    else if (hh < 240) { g = x; b = c; }
    else if (hh < 300) { r = x; b = c; }
    else { r = c; b = x; }
    return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
  }

  function relativeLuminance(rgb) {
    if (!rgb) return 0;
    const [r, g, b] = rgb.map((v) => {
      const x = clamp(v, 0, 255) / 255;
      return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  function contrastRatio(rgbA, rgbB) {
    const l1 = relativeLuminance(rgbA);
    const l2 = relativeLuminance(rgbB);
    const hi = Math.max(l1, l2);
    const lo = Math.min(l1, l2);
    return Number(((hi + 0.05) / (lo + 0.05)).toFixed(2));
  }

  function ensureReadableInk(fgRgb, bgRgb, minRatio) {
    const target = minRatio || 4.5;
    if (fgRgb && bgRgb && contrastRatio(fgRgb, bgRgb) >= target) {
      return rgbToHex(fgRgb);
    }
    const bgLum = relativeLuminance(bgRgb || [13, 17, 28]);
    return bgLum > 0.45 ? '#0f172a' : '#f8fafc';
  }

  function isSaturated(rgb) {
    if (!rgb) return false;
    return Math.max(rgb[0], rgb[1], rgb[2]) - Math.min(rgb[0], rgb[1], rgb[2]) > 26;
  }

  function formatRgb(rgb) {
    return `rgb(${Math.round(rgb[0])}, ${Math.round(rgb[1])}, ${Math.round(rgb[2])})`;
  }

  function formatHsl(rgb) {
    const [h, s, l] = rgbToHsl(rgb);
    return `hsl(${h}, ${s}%, ${l}%)`;
  }

  const api = {
    clamp,
    parseColor,
    rgbToHex,
    rgba,
    rgbToHsl,
    hslToRgb,
    relativeLuminance,
    contrastRatio,
    ensureReadableInk,
    isSaturated,
    formatRgb,
    formatHsl
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.__AGY_PRISM_COLOR__ = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);

(function (root) {
  const PROFILES = [
    {
      id: 'obsidian-focus',
      name: 'Obsidian Focus',
      version: 1,
      desc: 'Deep obsidian surface, low glow, calm static backdrop for deep work.',
      settings: {
        theme: 'Prism Obsidian',
        accentOverride: '',
        glowStrength: 0.45,
        glassAlpha: 0.68,
        glassBlur: 12,
        dimming: 0.2,
        wallpaperMode: 'gradient',
        parallax: false,
        ambientMotion: false,
        performanceMode: 'eco'
      }
    },
    {
      id: 'aurora-creative',
      name: 'Aurora Creative',
      version: 1,
      desc: 'Nordic teal, cyan shimmer, and gentle ambient drift.',
      settings: {
        theme: 'Prism Aurora',
        accentOverride: '',
        glowStrength: 0.72,
        glassAlpha: 0.62,
        glassBlur: 14,
        dimming: 0.18,
        wallpaperMode: 'gradient',
        parallax: false,
        ambientMotion: true,
        performanceMode: 'balanced'
      }
    },
    {
      id: 'frost-minimal',
      name: 'Frost Minimal',
      version: 1,
      desc: 'Airy light glass with crisp contrast and minimal motion.',
      settings: {
        theme: 'Prism Frost',
        accentOverride: '',
        glowStrength: 0.4,
        glassAlpha: 0.76,
        glassBlur: 12,
        dimming: 0.08,
        wallpaperMode: 'gradient',
        parallax: false,
        ambientMotion: false,
        performanceMode: 'eco'
      }
    },
    {
      id: 'crimson-gaming',
      name: 'Crimson Gaming',
      version: 1,
      desc: 'Obsidian base with restrained crimson accent and richer lighting.',
      settings: {
        theme: 'Prism Obsidian',
        accentOverride: '#e11d48',
        glowStrength: 0.8,
        glassAlpha: 0.6,
        glassBlur: 16,
        dimming: 0.22,
        wallpaperMode: 'gradient',
        parallax: true,
        ambientMotion: true,
        performanceMode: 'quality'
      }
    },
    {
      id: 'sakura-calm',
      name: 'Sakura Calm',
      version: 1,
      desc: 'Warm blush light surface with soft plum ink and zero parallax.',
      settings: {
        theme: 'Prism Sakura',
        accentOverride: '',
        glowStrength: 0.42,
        glassAlpha: 0.74,
        glassBlur: 12,
        dimming: 0.08,
        wallpaperMode: 'gradient',
        parallax: false,
        ambientMotion: false,
        performanceMode: 'eco'
      }
    }
  ];

  const PERFORMANCE_MODES = {
    eco: {
      id: 'eco',
      label: 'ECO',
      desc: 'Minimal animation, static wallpaper preference, max 20 FPS cap.',
      allowParallax: false,
      allowAmbient: false,
      allowVideoAutoplay: false,
      maxFps: 20,
      maxBlur: 10
    },
    balanced: {
      id: 'balanced',
      label: 'BALANCED',
      desc: 'Refined glass and controlled motion, max 30 FPS cap.',
      allowParallax: true,
      allowAmbient: true,
      allowVideoAutoplay: true,
      maxFps: 30,
      maxBlur: 18
    },
    quality: {
      id: 'quality',
      label: 'QUALITY',
      desc: 'Richer visual effects and smoother parallax, max 60 FPS cap.',
      allowParallax: true,
      allowAmbient: true,
      allowVideoAutoplay: true,
      maxFps: 60,
      maxBlur: 28
    }
  };

  const VALID_PACKAGE_TYPES = new Set(['theme', 'wallpaper', 'companion', 'profile', 'automation']);

  function getProfile(id) {
    return PROFILES.find((p) => p.id === id) || null;
  }

  function resolvePerformanceCaps(mode, config) {
    const perf = PERFORMANCE_MODES[mode] || PERFORMANCE_MODES.balanced;
    const cfg = config || {};
    return {
      mode: perf.id,
      parallax: Boolean(cfg.parallax) && perf.allowParallax,
      ambientMotion: Boolean(cfg.ambientMotion) && perf.allowAmbient,
      allowVideoAutoplay: perf.allowVideoAutoplay,
      targetFps: Math.max(15, Math.min(perf.maxFps, Number(cfg.targetFps || perf.maxFps))),
      glassBlur: Math.max(0, Math.min(perf.maxBlur, Number(cfg.glassBlur ?? 14)))
    };
  }

  function isSafeAssetPath(p) {
    if (typeof p !== 'string' || !p) return true;
    if (p.includes('..') || p.includes('\\') || p.includes('\0') || /^[a-z]+:/i.test(p) || p.startsWith('/')) {
      return false;
    }
    return true;
  }

  function validatePackage(manifest) {
    const errors = [];
    if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) {
      return { ok: false, errors: ['Package manifest must be a JSON object'] };
    }
    if (typeof manifest.name !== 'string' || !manifest.name.trim()) {
      errors.push('Missing package name');
    }
    if (!VALID_PACKAGE_TYPES.has(manifest.type)) {
      errors.push('Invalid package type (expected theme|wallpaper|companion|profile|automation)');
    }
    if (typeof manifest.version !== 'string' || !/^\d+\.\d+(\.\d+)?$/.test(manifest.version)) {
      errors.push('Invalid semver version string');
    }
    if (manifest.script || manifest.code || manifest.eval) {
      errors.push('Executable code fields are forbidden in Prism packages');
    }
    if (!manifest.payload || typeof manifest.payload !== 'object' || Array.isArray(manifest.payload)) {
      errors.push('Missing payload object');
    } else if (manifest.type === 'wallpaper') {
      if (!isSafeAssetPath(manifest.payload.customImage) || !isSafeAssetPath(manifest.payload.customVideo)) {
        errors.push('Unsafe asset path in wallpaper package');
      }
    }
    return { ok: errors.length === 0, errors };
  }

  const api = {
    list: PROFILES,
    modes: PERFORMANCE_MODES,
    getProfile,
    resolvePerformanceCaps,
    validatePackage
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.__AGY_PRISM_PROFILES__ = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);

(function (root) {
  const VALID_TRIGGERS = new Set([
    'startup',
    'theme-change',
    'visibility-change',
    'host-theme-change',
    'model-change',
    'schedule',
    'manual'
  ]);

  const VALID_ACTIONS = new Set([
    'setTheme',
    'setAccent',
    'setProfile',
    'setPerformanceMode',
    'setCompanionEnabled',
    'setWallpaperMode',
    'pauseEffects'
  ]);

  const MAX_HISTORY = 50;

  const DEFAULT_RULES = [
    {
      id: 'night-obsidian-focus',
      name: 'Night Obsidian Focus (22:00-06:00)',
      enabled: false,
      priority: 10,
      trigger: 'startup',
      conditions: { timeWindow: [22, 6] },
      action: { type: 'setProfile', value: 'obsidian-focus' }
    },
    {
      id: 'hidden-eco-mode',
      name: 'Pause Effects When Hidden',
      enabled: false,
      priority: 20,
      trigger: 'visibility-change',
      conditions: { hidden: true },
      action: { type: 'pauseEffects', value: true }
    }
  ];

  function inTimeWindow(windowPair, hour) {
    if (!Array.isArray(windowPair) || windowPair.length !== 2) return true;
    const start = Number(windowPair[0]);
    const end = Number(windowPair[1]);
    if (!Number.isFinite(start) || !Number.isFinite(end)) return true;
    const h = Number.isFinite(hour) ? hour : new Date().getHours();
    if (start === end) return true;
    if (start < end) return h >= start && h < end;
    return h >= start || h < end;
  }

  function validateRule(rule) {
    if (!rule || typeof rule !== 'object' || Array.isArray(rule)) {
      return { ok: false, error: 'Rule must be an object' };
    }
    if (typeof rule.id !== 'string' || !rule.id.trim()) {
      return { ok: false, error: 'Rule missing id' };
    }
    if (!VALID_TRIGGERS.has(rule.trigger)) {
      return { ok: false, error: `Invalid trigger: ${rule.trigger}` };
    }
    if (!rule.action || typeof rule.action !== 'object' || !VALID_ACTIONS.has(rule.action.type)) {
      return { ok: false, error: 'Invalid rule action' };
    }
    const sanitized = {
      id: rule.id.trim().slice(0, 64),
      name: typeof rule.name === 'string' && rule.name.trim() ? rule.name.trim().slice(0, 80) : rule.id.trim(),
      enabled: Boolean(rule.enabled),
      priority: Number.isFinite(Number(rule.priority)) ? Math.max(0, Math.min(100, Math.round(Number(rule.priority)))) : 10,
      trigger: rule.trigger,
      conditions: (rule.conditions && typeof rule.conditions === 'object' && !Array.isArray(rule.conditions)) ? rule.conditions : {},
      action: { type: rule.action.type, value: rule.action.value }
    };
    return { ok: true, rule: sanitized };
  }

  function sanitizeRules(rules) {
    if (!Array.isArray(rules)) return [];
    const seen = new Set();
    const out = [];
    for (const r of rules) {
      const res = validateRule(r);
      if (!res.ok || seen.has(res.rule.id)) continue;
      seen.add(res.rule.id);
      out.push(res.rule);
    }
    return out;
  }

  function matchesConditions(cond, ctx) {
    if (!cond || typeof cond !== 'object') return true;
    if (cond.profile && cond.profile !== ctx.activeProfile) return false;
    if (cond.mode === 'dark' && ctx.hostIsLight) return false;
    if (cond.mode === 'light' && !ctx.hostIsLight) return false;
    if (typeof cond.hidden === 'boolean' && cond.hidden !== Boolean(ctx.hidden)) return false;
    if (cond.modelMatch && typeof cond.modelMatch === 'string') {
      const model = String(ctx.modelName || '').toLowerCase();
      if (!model.includes(cond.modelMatch.toLowerCase())) return false;
    }
    if (cond.timeWindow && !inTimeWindow(cond.timeWindow, ctx.hour)) return false;
    return true;
  }

  function evaluateRules(rules, trigger, ctx) {
    const valid = sanitizeRules(rules)
      .filter((r) => r.enabled && (r.trigger === trigger || (trigger === 'manual' && r.trigger === 'manual')))
      .filter((r) => matchesConditions(r.conditions, ctx || {}))
      .sort((a, b) => b.priority - a.priority);

    const winners = new Map();
    const applied = [];
    for (const rule of valid) {
      const key = rule.action.type;
      if (winners.has(key)) continue;
      winners.set(key, rule.id);
      applied.push({
        ruleId: rule.id,
        ruleName: rule.name,
        trigger,
        priority: rule.priority,
        action: rule.action
      });
    }
    return applied;
  }

  function createEngine() {
    let history = [];

    function record(entry) {
      history.push({ ...entry, ts: Date.now() });
      if (history.length > MAX_HISTORY) history.shift();
    }

    function run(rules, trigger, ctx) {
      const actions = evaluateRules(rules, trigger, ctx);
      for (const a of actions) {
        record({ ruleId: a.ruleId, ruleName: a.ruleName, trigger: a.trigger, action: a.action });
      }
      return actions;
    }

    return {
      run,
      getHistory: () => history.slice(),
      clearHistory: () => { history = []; }
    };
  }

  const api = {
    DEFAULT_RULES,
    VALID_TRIGGERS: Array.from(VALID_TRIGGERS),
    VALID_ACTIONS: Array.from(VALID_ACTIONS),
    inTimeWindow,
    validateRule,
    sanitizeRules,
    matchesConditions,
    evaluateRules,
    createEngine
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.__AGY_PRISM_INTELLIGENCE__ = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);

(() => {
  const COMPANIONS = [
    {
      id: 'mochi-cat',
      name: 'Mochi Cat',
      kind: 'character',
      desc: 'Sleepy cream cat that blinks, naps, and perks up when tasks run.',
      svg: (accent) => `<svg viewBox="0 0 64 64" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <g class="pc-body">
          <path class="pc-tail" d="M47 46c8-1 10-9 5-13" fill="none" stroke="#f3e8dc" stroke-width="5" stroke-linecap="round"/>
          <path d="M16 26 L20 12 L29 21 L35 21 L44 12 L48 26 C53 33 52 49 32 50 C12 49 11 33 16 26Z" fill="#fff7ed" stroke="#47332a" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M20.5 22 L22 15.5 L26.5 20.5Z" fill="#fda4af" opacity="0.85"/>
          <path d="M43.5 22 L42 15.5 L37.5 20.5Z" fill="#fda4af" opacity="0.85"/>
          <circle cx="23" cy="37" r="3.4" fill="#fda4af" opacity="0.5"/>
          <circle cx="41" cy="37" r="3.4" fill="#fda4af" opacity="0.5"/>
          <g class="pc-eyes">
            <circle cx="25" cy="32" r="2.6" fill="#2d1f18"/>
            <circle cx="39" cy="32" r="2.6" fill="#2d1f18"/>
            <circle cx="25.9" cy="31.1" r="0.9" fill="#ffffff"/>
            <circle cx="39.9" cy="31.1" r="0.9" fill="#ffffff"/>
          </g>
          <path d="M29.5 36.5 Q32 39 34.5 36.5" fill="none" stroke="#47332a" stroke-width="2" stroke-linecap="round"/>
          <circle cx="32" cy="34.5" r="1.5" fill="#fb7185"/>
          <circle cx="32" cy="46.5" r="3" fill="${accent}" stroke="#47332a" stroke-width="1.4"/>
        </g>
        <g class="pc-spark" fill="${accent}">
          <path d="M51 12 l1.6 3.8 3.8 1.6-3.8 1.6-1.6 3.8-1.6-3.8-3.8-1.6 3.8-1.6z"/>
        </g>
      </svg>`
    },
    {
      id: 'nova-slime',
      name: 'Nova Slime',
      kind: 'character',
      desc: 'Bouncy translucent jelly drop that glows and shifts with your model accent.',
      svg: (accent) => `<svg viewBox="0 0 64 64" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <radialGradient id="prism-slime-g" cx="38%" cy="30%" r="70%">
            <stop offset="0%" stop-color="#ffffff" stop-opacity="0.92"/>
            <stop offset="48%" stop-color="${accent}" stop-opacity="0.88"/>
            <stop offset="100%" stop-color="${accent}" stop-opacity="0.62"/>
          </radialGradient>
        </defs>
        <ellipse cx="32" cy="52" rx="18" ry="4" fill="rgba(0,0,0,0.22)"/>
        <g class="pc-body">
          <path d="M12 42 C12 24 22 14 32 14 C42 14 52 24 52 42 C52 49 43 52 32 52 C21 52 12 49 12 42Z" fill="url(#prism-slime-g)" stroke="rgba(255,255,255,0.65)" stroke-width="2"/>
          <ellipse cx="24" cy="24" rx="5.5" ry="3" transform="rotate(-24 24 24)" fill="#ffffff" opacity="0.65"/>
          <g class="pc-eyes">
            <circle cx="25.5" cy="36" r="2.7" fill="#0f172a"/>
            <circle cx="38.5" cy="36" r="2.7" fill="#0f172a"/>
            <circle cx="26.4" cy="35" r="1" fill="#ffffff"/>
            <circle cx="39.4" cy="35" r="1" fill="#ffffff"/>
          </g>
          <path d="M29 40.5 Q32 43 35 40.5" fill="none" stroke="#0f172a" stroke-width="2" stroke-linecap="round"/>
          <circle cx="20" cy="40" r="2.6" fill="#fda4af" opacity="0.6"/>
          <circle cx="44" cy="40" r="2.6" fill="#fda4af" opacity="0.6"/>
        </g>
        <g class="pc-spark" fill="#fde047">
          <circle cx="50" cy="18" r="2.8"/>
          <circle cx="14" cy="20" r="1.8" fill="${accent}"/>
        </g>
      </svg>`
    },
    {
      id: 'byte-owl',
      name: 'Byte Owl',
      kind: 'character',
      desc: 'Tiny bookish owl with round glasses who tilts thoughtfully while you think.',
      svg: (accent) => `<svg viewBox="0 0 64 64" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <g class="pc-body">
          <path d="M19 20 L18 11 L26 16 L38 16 L46 11 L45 20 C51 26 52 44 46 49 C40 53 24 53 18 49 C12 44 13 26 19 20Z" fill="#334155" stroke="#0f172a" stroke-width="2.2" stroke-linejoin="round"/>
          <ellipse cx="32" cy="41" rx="12" ry="9" fill="#cbd5e1" opacity="0.9"/>
          <path d="M25 18 Q32 13 39 18" fill="none" stroke="${accent}" stroke-width="3" stroke-linecap="round"/>
          <g class="pc-eyes">
            <circle cx="24.5" cy="29" r="7" fill="#f8fafc" stroke="${accent}" stroke-width="2.2"/>
            <circle cx="39.5" cy="29" r="7" fill="#f8fafc" stroke="${accent}" stroke-width="2.2"/>
            <line x1="31.5" y1="29" x2="32.5" y2="29" stroke="${accent}" stroke-width="2"/>
            <circle cx="25" cy="29" r="2.8" fill="#0f172a"/>
            <circle cx="39" cy="29" r="2.8" fill="#0f172a"/>
            <circle cx="26" cy="27.8" r="1" fill="#ffffff"/>
            <circle cx="40" cy="27.8" r="1" fill="#ffffff"/>
          </g>
          <path d="M30 33 L34 33 L32 37.5Z" fill="#f59e0b" stroke="#78350f" stroke-width="1" stroke-linejoin="round"/>
          <path d="M24 50 L22 53 M26 50 L26 53 M38 50 L38 53 M40 50 L42 53" stroke="#f59e0b" stroke-width="2.2" stroke-linecap="round"/>
        </g>
        <g class="pc-spark" fill="${accent}">
          <path d="M52 13 l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z"/>
        </g>
      </svg>`
    },
    {
      id: 'pixel-sprout',
      name: 'Pixel Sprout',
      kind: 'pixel',
      desc: 'Tiny 12x12 pixel potted sprout that sways calmly and grows brighter on work.',
      svg: (accent) => `<svg viewBox="0 0 12 12" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges" aria-hidden="true">
        <g class="pc-body">
          <rect x="3" y="2" width="2" height="1" fill="#4ade80"/>
          <rect x="2" y="3" width="3" height="1" fill="#22c55e"/>
          <rect x="7" y="2" width="2" height="1" fill="#4ade80"/>
          <rect x="7" y="3" width="3" height="1" fill="#22c55e"/>
          <rect x="5" y="3" width="2" height="4" fill="#16a34a"/>
          <rect x="3" y="7" width="6" height="1" fill="#d97706"/>
          <rect x="3" y="8" width="6" height="3" fill="#b45309"/>
          <rect x="4" y="8" width="4" height="2" fill="#c2410c"/>
          <rect x="4" y="10" width="4" height="1" fill="#9a3412"/>
        </g>
        <rect class="pc-spark" x="9" y="1" width="1" height="1" fill="${accent}"/>
      </svg>`
    },
    {
      id: 'pixel-spark',
      name: 'Pixel Spark',
      kind: 'pixel',
      desc: 'Crisp 12x12 pixel star that breathes when idle and pulses during thinking.',
      svg: (accent) => `<svg viewBox="0 0 12 12" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges" aria-hidden="true">
        <g class="pc-body">
          <rect x="5" y="1" width="2" height="2" fill="${accent}"/>
          <rect x="5" y="9" width="2" height="2" fill="${accent}"/>
          <rect x="1" y="5" width="2" height="2" fill="${accent}"/>
          <rect x="9" y="5" width="2" height="2" fill="${accent}"/>
          <rect x="4" y="3" width="4" height="6" fill="${accent}"/>
          <rect x="3" y="4" width="6" height="4" fill="${accent}"/>
          <rect x="5" y="4" width="2" height="4" fill="#ffffff"/>
          <rect x="4" y="5" width="4" height="2" fill="#ffffff"/>
        </g>
        <rect class="pc-spark" x="9" y="2" width="1" height="1" fill="#fde047"/>
        <rect class="pc-spark" x="2" y="9" width="1" height="1" fill="#fde047"/>
      </svg>`
    },
    {
      id: 'pixel-bot',
      name: 'Pixel Bot',
      kind: 'pixel',
      desc: 'Mini 12x12 retro CRT robot whose antenna & screen react to app activity.',
      svg: (accent) => `<svg viewBox="0 0 12 12" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges" aria-hidden="true">
        <g class="pc-body">
          <rect class="pc-spark" x="5" y="1" width="2" height="1" fill="${accent}"/>
          <rect x="5" y="2" width="2" height="1" fill="#94a3b8"/>
          <rect x="2" y="3" width="8" height="6" fill="#475569"/>
          <rect x="3" y="4" width="6" height="4" fill="#0f172a"/>
          <g class="pc-eyes">
            <rect x="4" y="5" width="1" height="2" fill="${accent}"/>
            <rect x="7" y="5" width="1" height="2" fill="${accent}"/>
          </g>
          <rect x="1" y="5" width="1" height="2" fill="#64748b"/>
          <rect x="10" y="5" width="1" height="2" fill="#64748b"/>
          <rect x="4" y="9" width="1" height="2" fill="#64748b"/>
          <rect x="7" y="9" width="1" height="2" fill="#64748b"/>
        </g>
      </svg>`
    }
  ];

  const VALID_STATES = new Set(['idle', 'thinking', 'working', 'done', 'error']);
  const STATE_LABELS = {
    idle: 'Idle & cozy',
    thinking: 'Thinking...',
    working: 'Working on tools...',
    done: 'All done!',
    error: 'Something errored'
  };

  function register(def) {
    if (!def || !def.id || typeof def.svg !== 'function') return false;
    const idx = COMPANIONS.findIndex((c) => c.id === def.id);
    if (idx >= 0) COMPANIONS[idx] = def;
    else COMPANIONS.push(def);
    return true;
  }

  function nextState(prevState, rawDetected) {
    const detected = VALID_STATES.has(rawDetected) ? rawDetected : 'idle';
    if (detected === 'idle' && (prevState === 'thinking' || prevState === 'working')) {
      return 'done';
    }
    return detected;
  }

  const CSS = `
    #agy-prism-companion {
      position: fixed;
      z-index: 99980;
      width: 54px;
      height: 54px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: grab;
      user-select: none;
      touch-action: none;
      transition: opacity 0.2s ease;
    }
    #agy-prism-companion:active { cursor: grabbing; }
    #agy-prism-companion[data-kind="pixel"] svg { image-rendering: pixelated; }
    #agy-prism-companion .pc-badge {
      position: absolute;
      bottom: 100%;
      right: 0;
      margin-bottom: 6px;
      padding: 2px 8px;
      border-radius: 999px;
      font: 600 10px/1.4 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      background: var(--prism-modal-bg, rgba(15, 23, 42, 0.94));
      color: var(--prism-ui-text, #f1f5f9);
      border: 1px solid var(--prism-border, rgba(148, 163, 184, 0.3));
      white-space: nowrap;
      opacity: 0;
      transform: translateY(4px);
      transition: opacity 0.16s ease, transform 0.16s ease;
      pointer-events: none;
    }
    #agy-prism-companion:hover .pc-badge,
    #agy-prism-companion[data-show-badge="1"] .pc-badge { opacity: 1; transform: translateY(0); }
    #agy-prism-companion .pc-spark { opacity: 0; transition: opacity 0.2s ease; }
    #agy-prism-companion .pc-body { transform-origin: 50% 85%; }
    #agy-prism-companion .pc-eyes { transform-origin: 50% 50%; }
    #agy-prism-companion[data-state="idle"] .pc-body { animation: pc-breathe 3.6s ease-in-out infinite; }
    #agy-prism-companion[data-state="idle"] .pc-eyes { animation: pc-blink 5.5s infinite; }
    #agy-prism-companion[data-state="thinking"] .pc-body { animation: pc-think 1.35s ease-in-out infinite; }
    #agy-prism-companion[data-state="thinking"] .pc-spark { opacity: 1; animation: pc-twinkle 0.9s ease-in-out infinite; }
    #agy-prism-companion[data-state="working"] .pc-body { animation: pc-hop 0.62s ease-in-out infinite; }
    #agy-prism-companion[data-state="working"] .pc-spark { opacity: 1; animation: pc-twinkle 0.48s ease-in-out infinite; }
    #agy-prism-companion[data-state="done"] .pc-body { animation: pc-celebrate 0.75s cubic-bezier(.22, 1.4, .36, 1) 2; }
    #agy-prism-companion[data-state="done"] .pc-spark { opacity: 1; animation: pc-twinkle 0.45s ease-in-out infinite; }
    #agy-prism-companion[data-state="error"] .pc-body { animation: pc-shake 0.42s ease-in-out 2; filter: drop-shadow(0 0 6px rgba(244, 63, 94, 0.55)); }
    #agy-prism-companion[data-poke="1"] .pc-body { animation: pc-celebrate 0.5s cubic-bezier(.22, 1.4, .36, 1) 1; }
    @keyframes pc-breathe { 0%, 100% { transform: translateY(0) scale(1, 1); } 50% { transform: translateY(-2px) scale(1.02, 0.98); } }
    @keyframes pc-blink { 0%, 92%, 100% { transform: scaleY(1); } 95% { transform: scaleY(0.12); } }
    @keyframes pc-think { 0%, 100% { transform: rotate(-4deg) translateY(0); } 50% { transform: rotate(4deg) translateY(-4px); } }
    @keyframes pc-hop { 0%, 100% { transform: translateY(0) scale(1.04, 0.94); } 50% { transform: translateY(-6px) scale(0.96, 1.05); } }
    @keyframes pc-celebrate { 0%, 100% { transform: translateY(0) scale(1); } 45% { transform: translateY(-9px) scale(1.08); } }
    @keyframes pc-shake { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-3px); } 75% { transform: translateX(3px); } }
    @keyframes pc-twinkle { 0%, 100% { opacity: 0.4; transform: scale(0.85); } 50% { opacity: 1; transform: scale(1.12); } }
    @media (prefers-reduced-motion: reduce) {
      #agy-prism-companion .pc-body,
      #agy-prism-companion .pc-eyes,
      #agy-prism-companion .pc-spark { animation: none !important; }
    }
  `;

  function detectAppState() {
    const errEl = document.querySelector('[role="alert"][data-error], .toast-error, [data-testid="error-banner"]');
    if (errEl && errEl.offsetParent !== null) return 'error';
    const stopBtn = document.querySelector(
      'button[aria-label*="Stop" i], button[aria-label*="Cancel" i], [data-testid="stop-button"], [data-testid="cancel-generation"]'
    );
    if (stopBtn && stopBtn.offsetParent !== null) {
      const toolRow = document.querySelector('[data-testid*="tool" i][data-state="running"], .animate-spin');
      return toolRow ? 'working' : 'thinking';
    }
    if (document.querySelector('[data-streaming="true"], [data-is-streaming="true"]')) return 'thinking';
    return 'idle';
  }

  function createController(onPositionSave) {
    let styleEl = null;
    let hostEl = null;
    let state = 'idle';
    let doneTimer = null;
    let pokeTimer = null;
    let pollTimer = null;
    let dragState = null;

    function clampPos(x, y) {
      const maxX = Math.max(8, window.innerWidth - 60);
      const maxY = Math.max(8, window.innerHeight - 60);
      return [Math.max(8, Math.min(maxX, Math.round(x))), Math.max(8, Math.min(maxY, Math.round(y)))];
    }

    function applyPos(el, cfg) {
      el.style.top = 'auto';
      el.style.left = 'auto';
      el.style.right = 'auto';
      el.style.bottom = 'auto';
      if (typeof cfg.x === 'number' && typeof cfg.y === 'number') {
        const [cx, cy] = clampPos(cfg.x, cfg.y);
        el.style.left = `${cx}px`;
        el.style.top = `${cy}px`;
        return;
      }
      if (cfg.position === 'bottom-left') {
        el.style.left = '18px';
        el.style.bottom = '18px';
      } else if (cfg.position === 'composer') {
        const composer = document.querySelector('.surface-composer, div.relative.flex.flex-col.rounded-lg.border');
        if (composer) {
          const r = composer.getBoundingClientRect();
          if (r.width > 100 && r.top > 40) {
            el.style.right = `${Math.max(12, Math.round(window.innerWidth - r.right + 10))}px`;
            el.style.bottom = `${Math.max(12, Math.round(window.innerHeight - r.top + 4))}px`;
            return;
          }
        }
        el.style.right = '18px';
        el.style.bottom = '18px';
      } else {
        el.style.right = '18px';
        el.style.bottom = '18px';
      }
    }

    function setBadge(s) {
      if (!hostEl) return;
      hostEl.dataset.state = s;
      const b = hostEl.querySelector('.pc-badge');
      if (b) b.textContent = STATE_LABELS[s] || STATE_LABELS.idle;
    }

    function tick() {
      if (!hostEl || document.hidden) return;
      const detected = detectAppState();
      const transition = nextState(state, detected);
      if (transition !== state) {
        state = transition;
        setBadge(state);
        if (state === 'done') {
          hostEl.dataset.showBadge = '1';
          clearTimeout(doneTimer);
          doneTimer = setTimeout(() => {
            if (!hostEl) return;
            state = 'idle';
            hostEl.dataset.showBadge = '0';
            setBadge('idle');
          }, 2200);
        }
      }
    }

    function onPointerDown(e) {
      if (!hostEl || e.button !== 0) return;
      const rect = hostEl.getBoundingClientRect();
      dragState = { dx: e.clientX - rect.left, dy: e.clientY - rect.top, moved: false };
      hostEl.setPointerCapture(e.pointerId);
    }

    function onPointerMove(e) {
      if (!dragState || !hostEl) return;
      dragState.moved = true;
      const [x, y] = clampPos(e.clientX - dragState.dx, e.clientY - dragState.dy);
      hostEl.style.left = `${x}px`;
      hostEl.style.top = `${y}px`;
      hostEl.style.right = 'auto';
      hostEl.style.bottom = 'auto';
    }

    function onPointerUp(e) {
      if (!dragState || !hostEl) return;
      const moved = dragState.moved;
      dragState = null;
      try { hostEl.releasePointerCapture(e.pointerId); } catch (_) {}
      if (moved) {
        const rect = hostEl.getBoundingClientRect();
        const [x, y] = clampPos(rect.left, rect.top);
        if (typeof onPositionSave === 'function') onPositionSave(x, y);
      } else {
        hostEl.dataset.poke = '1';
        hostEl.dataset.showBadge = '1';
        clearTimeout(pokeTimer);
        pokeTimer = setTimeout(() => {
          if (hostEl) {
            hostEl.dataset.poke = '0';
            hostEl.dataset.showBadge = '0';
          }
        }, 1100);
      }
    }

    function syncPolling() {
      if (!hostEl || document.hidden) {
        clearInterval(pollTimer);
        pollTimer = null;
        return;
      }
      if (!pollTimer) pollTimer = setInterval(tick, 1000);
    }

    function onVisibilityChange() {
      syncPolling();
    }

    function apply(cfg, accent) {
      if (!cfg || !cfg.enabled || !cfg.id || cfg.id === 'none') {
        destroy();
        return;
      }
      const def = COMPANIONS.find((c) => c.id === cfg.id);
      if (!def) {
        destroy();
        return;
      }
      if (!styleEl || !document.head.contains(styleEl)) {
        styleEl = document.getElementById('agy-prism-companion-css') || document.createElement('style');
        styleEl.id = 'agy-prism-companion-css';
        styleEl.textContent = CSS;
        (document.head || document.documentElement).appendChild(styleEl);
      }
      if (!hostEl || !document.body.contains(hostEl)) {
        hostEl = document.createElement('div');
        hostEl.id = 'agy-prism-companion';
        hostEl.setAttribute('role', 'status');
        hostEl.addEventListener('pointerdown', onPointerDown);
        hostEl.addEventListener('pointermove', onPointerMove);
        hostEl.addEventListener('pointerup', onPointerUp);
        document.body.appendChild(hostEl);
        document.addEventListener('visibilitychange', onVisibilityChange);
      }
      const scale = Math.max(0.6, Math.min(1.8, Number(cfg.scale ?? 1)));
      const opacity = Math.max(0.2, Math.min(1, Number(cfg.opacity ?? 1)));
      hostEl.setAttribute('aria-label', `${def.name} companion (drag to move)`);
      hostEl.dataset.kind = def.kind;
      hostEl.style.transform = `scale(${scale})`;
      hostEl.style.opacity = String(opacity);
      hostEl.innerHTML = `<span class="pc-badge">${STATE_LABELS[state] || STATE_LABELS.idle}</span>${def.svg(accent || '#818cf8')}`;
      applyPos(hostEl, cfg);
      syncPolling();
    }

    function previewState(s) {
      if (!hostEl || !VALID_STATES.has(s)) return;
      state = s;
      setBadge(s);
      hostEl.dataset.showBadge = '1';
      clearTimeout(doneTimer);
      doneTimer = setTimeout(() => {
        if (!hostEl) return;
        state = detectAppState();
        hostEl.dataset.showBadge = '0';
        setBadge(state);
      }, 2400);
    }

    function destroy() {
      clearInterval(pollTimer);
      pollTimer = null;
      clearTimeout(doneTimer);
      clearTimeout(pokeTimer);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (hostEl) {
        hostEl.removeEventListener('pointerdown', onPointerDown);
        hostEl.removeEventListener('pointermove', onPointerMove);
        hostEl.removeEventListener('pointerup', onPointerUp);
        hostEl.remove();
      }
      hostEl = null;
      if (styleEl) styleEl.remove();
      styleEl = null;
    }

    return { apply, destroy, previewState, list: () => COMPANIONS, register };
  }

  window.__AGY_PRISM_COMPANIONS__ = {
    list: COMPANIONS,
    register,
    nextState,
    createController
  };
})();

(() => {
  const STUDIO_ID = 'agy-prism-studio-backdrop';

  const STUDIO_CSS = `
    #${STUDIO_ID} {
      position: fixed;
      inset: 0;
      z-index: 99995;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(5, 8, 16, 0.72);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }
    #agy-prism-studio {
      width: min(860px, 94vw);
      max-height: min(760px, 92vh);
      display: flex;
      flex-direction: column;
      border-radius: 16px;
      overflow: hidden;
      background: var(--prism-modal-bg, rgba(13, 17, 28, 0.98));
      color: var(--prism-ui-text, #f1f5f9);
      border: 1px solid var(--prism-border, rgba(148, 163, 184, 0.24));
      box-shadow: 0 28px 80px rgba(0, 0, 0, 0.54);
    }
    .ps-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 18px;
      background: var(--prism-modal-header-bg, rgba(20, 26, 42, 0.94));
      border-bottom: 1px solid var(--prism-border, rgba(148, 163, 184, 0.16));
      gap: 10px;
    }
    .ps-title { display: flex; align-items: center; gap: 10px; font-size: 14px; font-weight: 700; }
    .ps-dot { width: 10px; height: 10px; border-radius: 999px; background: var(--prism-primary, #818cf8); box-shadow: 0 0 12px var(--prism-primary, #818cf8); }
    .ps-actions { display: flex; align-items: center; gap: 6px; }
    .ps-close { border: none; background: transparent; color: var(--prism-ui-muted, #94a3b8); font-size: 18px; padding: 4px 8px; border-radius: 8px; cursor: pointer; }
    .ps-close:hover { background: rgba(148, 163, 184, 0.18); color: var(--prism-ui-text, #f1f5f9); }
    .ps-tabs { display: flex; flex-wrap: wrap; gap: 4px; padding: 6px 14px 0; border-bottom: 1px solid var(--prism-border, rgba(148, 163, 184, 0.14)); }
    .ps-tab { border: none; background: transparent; color: var(--prism-ui-muted, #94a3b8); font-size: 12px; font-weight: 600; padding: 8px 12px; border-bottom: 2px solid transparent; cursor: pointer; }
    .ps-tab[data-active="1"] { color: var(--prism-ui-text, #f1f5f9); border-bottom-color: var(--prism-primary, #818cf8); }
    .ps-body { padding: 14px 18px 20px; overflow-y: auto; flex: 1; display: flex; flex-direction: column; gap: 12px; }
    .ps-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 12px; border-radius: 10px; background: var(--prism-card-bg, rgba(20, 27, 45, 0.78)); border: 1px solid var(--prism-border, rgba(148, 163, 184, 0.14)); flex-wrap: wrap; }
    .ps-row-label { display: flex; flex-direction: column; gap: 2px; min-width: 180px; }
    .ps-row-label strong { font-size: 12.5px; }
    .ps-row-label span { font-size: 11px; color: var(--prism-ui-muted, #94a3b8); }
    .ps-filter { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
    .ps-chip { border: 1px solid var(--prism-border, rgba(148, 163, 184, 0.24)); background: transparent; color: var(--prism-ui-muted, #94a3b8); font-size: 11.5px; font-weight: 600; padding: 5px 11px; border-radius: 999px; cursor: pointer; }
    .ps-chip[data-active="1"] { background: var(--prism-primary, #818cf8); color: #0b0f19; border-color: transparent; }
    .ps-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(215px, 1fr)); gap: 10px; }
    .ps-card { text-align: left; border-radius: 12px; padding: 10px; cursor: pointer; border: 1px solid var(--prism-border, rgba(148, 163, 184, 0.18)); background: var(--prism-card-bg, rgba(20, 27, 45, 0.78)); color: inherit; }
    .ps-card[data-active="1"] { background: var(--prism-card-selected-bg, rgba(44, 54, 96, 0.78)); border-color: var(--prism-primary, #818cf8); box-shadow: 0 0 0 1px var(--prism-primary, #818cf8); }
    .ps-swatch { height: 42px; border-radius: 8px; margin-bottom: 8px; border: 1px solid rgba(255, 255, 255, 0.12); position: relative; overflow: hidden; }
    .ps-swatch-pill { position: absolute; right: 8px; bottom: 8px; width: 24px; height: 7px; border-radius: 999px; }
    .ps-card-name { font-size: 12.5px; font-weight: 700; }
    .ps-card-desc { font-size: 10.5px; color: var(--prism-ui-muted, #94a3b8); margin-top: 2px; line-height: 1.35; }
    .ps-slider-wrap { display: flex; align-items: center; gap: 10px; min-width: 195px; }
    .ps-slider-wrap input[type="range"] { flex: 1; accent-color: var(--prism-primary, #818cf8); }
    .ps-slider-val { font-size: 11.5px; font-variant-numeric: tabular-nums; min-width: 40px; text-align: right; color: var(--prism-ui-muted, #94a3b8); }
    .ps-btn { border: 1px solid var(--prism-border, rgba(148, 163, 184, 0.28)); background: var(--prism-card-bg, rgba(30, 41, 59, 0.72)); color: var(--prism-ui-text, #f1f5f9); font-size: 11.5px; font-weight: 600; padding: 6px 10px; border-radius: 8px; cursor: pointer; }
    .ps-btn:disabled { opacity: 0.4; cursor: default; }
    .ps-btn-primary { background: var(--prism-primary, #818cf8); color: #0b0f19; border-color: transparent; }
    .ps-input { border: 1px solid var(--prism-border, rgba(148, 163, 184, 0.28)); background: rgba(0, 0, 0, 0.22); color: var(--prism-ui-text, #f1f5f9); font-size: 12px; padding: 5px 8px; border-radius: 8px; min-width: 150px; }
    .ps-switch { width: 38px; height: 22px; border-radius: 999px; background: rgba(100, 116, 139, 0.45); border: none; position: relative; cursor: pointer; }
    .ps-switch[data-on="1"] { background: var(--prism-primary, #818cf8); }
    .ps-switch::after { content: ""; position: absolute; top: 3px; left: 3px; width: 16px; height: 16px; border-radius: 999px; background: #fff; transition: transform 0.16s ease; }
    .ps-switch[data-on="1"]::after { transform: translateX(16px); }
    .ps-media-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 8px; }
    .ps-media-card { border-radius: 10px; overflow: hidden; border: 1px solid var(--prism-border, rgba(148, 163, 184, 0.2)); background: var(--prism-card-bg, rgba(15, 23, 42, 0.72)); }
    .ps-media-card[data-active="1"] { border-color: var(--prism-primary, #818cf8); }
    .ps-media-thumb { width: 100%; height: 82px; object-fit: cover; background: #0b0f19; display: block; cursor: pointer; }
    .ps-media-foot { display: flex; align-items: center; justify-content: space-between; padding: 5px 8px; gap: 4px; font-size: 10.5px; }
    .ps-media-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1; }
    .ps-code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11px; padding: 10px; border-radius: 10px; background: rgba(0, 0, 0, 0.28); color: inherit; overflow-x: auto; white-space: pre-wrap; margin: 0; }
    .ps-status-pill { display: inline-flex; align-items: center; gap: 6px; font-size: 11px; padding: 4px 10px; border-radius: 999px; border: 1px solid var(--prism-border, rgba(148, 163, 184, 0.22)); }
    .ps-status-dot { width: 8px; height: 8px; border-radius: 999px; }
  `;

  function esc(v) {
    return String(v || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function authHeaders() {
    const h = { 'Content-Type': 'application/json' };
    if (window.__AGY_PRISM_MEDIA_TOKEN__) h['X-Prism-Token'] = window.__AGY_PRISM_MEDIA_TOKEN__;
    return h;
  }

  function makeSwitch(on, onChange) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ps-switch';
    btn.dataset.on = on ? '1' : '0';
    btn.setAttribute('role', 'switch');
    btn.setAttribute('aria-checked', on ? 'true' : 'false');
    btn.addEventListener('click', () => {
      const next = btn.dataset.on !== '1';
      btn.dataset.on = next ? '1' : '0';
      btn.setAttribute('aria-checked', next ? 'true' : 'false');
      onChange(next);
    });
    return btn;
  }

  function makeRow(title, desc, control) {
    const row = document.createElement('div');
    row.className = 'ps-row';
    const label = document.createElement('div');
    label.className = 'ps-row-label';
    label.innerHTML = `<strong>${esc(title)}</strong><span>${esc(desc)}</span>`;
    row.appendChild(label);
    row.appendChild(control);
    return row;
  }

  function makeSlider(min, max, step, val, fmt, onInput) {
    const wrap = document.createElement('div');
    wrap.className = 'ps-slider-wrap';
    const input = document.createElement('input');
    input.type = 'range';
    input.min = String(min);
    input.max = String(max);
    input.step = String(step);
    input.value = String(val);
    const out = document.createElement('span');
    out.className = 'ps-slider-val';
    out.textContent = fmt(val);
    input.addEventListener('input', () => {
      const n = Number(input.value);
      out.textContent = fmt(n);
      onInput(n);
    });
    wrap.appendChild(input);
    wrap.appendChild(out);
    return wrap;
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const fr = new FileReader();
      fr.onload = () => resolve(String(fr.result));
      fr.onerror = () => reject(fr.error);
      fr.readAsDataURL(file);
    });
  }

  function downscaleImageToWebp(file, maxEdge) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const objUrl = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(objUrl);
        const scale = Math.min(1, maxEdge / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.width * scale));
        c.height = Math.max(1, Math.round(img.height * scale));
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/webp', 0.88));
      };
      img.onerror = (e) => { URL.revokeObjectURL(objUrl); reject(e); };
      img.src = objUrl;
    });
  }

  let activeClose = null;

  function open(api) {
    const existing = document.getElementById(STUDIO_ID);
    if (existing) {
      if (activeClose) activeClose();
      else existing.remove();
      return;
    }

    const prevFocus = document.activeElement;

    let styleEl = document.getElementById('agy-prism-studio-css');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'agy-prism-studio-css';
      styleEl.textContent = STUDIO_CSS;
      (document.head || document.documentElement).appendChild(styleEl);
    }

    const backdrop = document.createElement('div');
    backdrop.id = STUDIO_ID;

    const modal = document.createElement('div');
    modal.id = 'agy-prism-studio';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'AGY Prism Command Center 3.0');

    const onKey = (e) => {
      if (e.key === 'Escape') {
        closeStudio();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && document.activeElement?.tagName !== 'INPUT') {
        e.preventDefault();
        if (e.shiftKey ? api.redo() : api.undo()) sync();
      }
    };

    function closeStudio() {
      window.removeEventListener('keydown', onKey);
      backdrop.remove();
      activeClose = null;
      if (prevFocus && typeof prevFocus.focus === 'function') {
        try { prevFocus.focus(); } catch (_) {}
      }
    }
    activeClose = closeStudio;

    backdrop.addEventListener('click', (e) => { if (e.target === backdrop) closeStudio(); });

    const header = document.createElement('div');
    header.className = 'ps-header';
    header.innerHTML = `<div class="ps-title"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true"><polygon points="12,3 4,20 12,16.5" fill="var(--prism-primary,#818cf8)" opacity="0.95"/><polygon points="12,3 12,16.5 20,20" fill="var(--prism-secondary,#2dd4bf)" opacity="0.88"/><polygon points="4,20 12,16.5 20,20" fill="#e2e8f0" opacity="0.45"/><polygon points="12,3 4,20 20,20" stroke="#f8fafc" stroke-opacity="0.75" stroke-width="1.2" stroke-linejoin="round"/></svg><span>AGY Prism Command Center 3.0</span></div>`;
    const actions = document.createElement('div');
    actions.className = 'ps-actions';
    const undoBtn = document.createElement('button');
    undoBtn.className = 'ps-btn';
    undoBtn.textContent = 'Undo';
    undoBtn.addEventListener('click', () => { if (api.undo()) sync(); });
    const redoBtn = document.createElement('button');
    redoBtn.className = 'ps-btn';
    redoBtn.textContent = 'Redo';
    redoBtn.addEventListener('click', () => { if (api.redo()) sync(); });
    const closeBtn = document.createElement('button');
    closeBtn.className = 'ps-close';
    closeBtn.textContent = '×';
    closeBtn.setAttribute('aria-label', 'Close studio');
    closeBtn.addEventListener('click', closeStudio);
    actions.append(undoBtn, redoBtn, closeBtn);
    header.appendChild(actions);

    const tabs = document.createElement('div');
    tabs.className = 'ps-tabs';
    tabs.setAttribute('role', 'tablist');
    const tabDefs = [
      ['dashboard', 'Dashboard'],
      ['themes', 'Themes'],
      ['profiles', 'Profiles'],
      ['color', 'Color & Glass'],
      ['wallpaper', 'Wallpaper'],
      ['companions', 'Companions'],
      ['automation', 'Automation'],
      ['performance', 'Performance'],
      ['system', 'System']
    ];
    let activeTab = 'dashboard';
    let modeFilter = 'all';
    const body = document.createElement('div');
    body.className = 'ps-body';

    function sync() {
      undoBtn.disabled = !api.canUndo();
      redoBtn.disabled = !api.canRedo();
      renderTabs();
      renderBody();
    }

    function renderTabs() {
      tabs.innerHTML = '';
      for (const [id, label] of tabDefs) {
        const b = document.createElement('button');
        b.className = 'ps-tab';
        b.setAttribute('role', 'tab');
        b.setAttribute('aria-selected', activeTab === id ? 'true' : 'false');
        b.textContent = label;
        b.dataset.active = activeTab === id ? '1' : '0';
        b.addEventListener('click', () => { activeTab = id; sync(); });
        tabs.appendChild(b);
      }
    }

    async function uploadFile(file, kind) {
      const base = window.__AGY_PRISM_MEDIA_BASE__;
      if (!base) throw new Error('Local media server is offline. Start agy-prism daemon first.');
      let dataUrl = '';
      if (kind === 'image' && /^image\/(png|jpeg|webp)$/i.test(file.type)) {
        dataUrl = await downscaleImageToWebp(file, 2560);
      } else {
        dataUrl = await readFileAsDataUrl(file);
      }
      const res = await fetch(`${base}/upload`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ kind, name: file.name, dataUrl })
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || `Upload failed (${res.status})`);
      return json;
    }

    function renderThemes() {
      const state = api.getState();
      const det = api.getDetected();
      const bar = document.createElement('div');
      bar.className = 'ps-filter';
      bar.innerHTML = `
        <span class="ps-status-pill"><span class="ps-status-dot" style="background:${esc(det.hostBg || '#0d111c')}"></span>Host: ${det.hostIsLight ? 'Light' : 'Dark'}</span>
        <span class="ps-status-pill"><span class="ps-status-dot" style="background:${esc(det.modelAccent || '#818cf8')}"></span>Model: ${esc(det.modelName || 'Fallback')}</span>
        <span class="ps-status-pill">Contrast: ${det.contrastRatio || '—'}:1</span>
      `;
      body.appendChild(bar);

      body.appendChild(makeRow('Follow host colors', 'Adapt light/dark base and readable ink from Antigravity.', makeSwitch(state.followHost, (v) => { api.updateConfig({ followHost: v }); sync(); })));
      body.appendChild(makeRow('Follow active AI model accent', 'Harmonize glow and borders with the active model.', makeSwitch(state.followModel, (v) => { api.updateConfig({ followModel: v }); sync(); })));

      const filterBar = document.createElement('div');
      filterBar.className = 'ps-filter';
      for (const [f, label] of [['all', 'All'], ['dark', 'Dark'], ['light', 'Light'], ['auto', 'Adaptive']]) {
        const c = document.createElement('button');
        c.className = 'ps-chip';
        c.textContent = label;
        c.dataset.active = modeFilter === f ? '1' : '0';
        c.addEventListener('click', () => { modeFilter = f; renderBody(); });
        filterBar.appendChild(c);
      }
      body.appendChild(filterBar);

      const grid = document.createElement('div');
      grid.className = 'ps-grid';
      for (const [name, t] of Object.entries(api.getThemes())) {
        const mode = t.mode || (t.isLight ? 'light' : 'dark');
        if (modeFilter !== 'all' && mode !== modeFilter) continue;
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'ps-card';
        card.dataset.active = state.theme === name ? '1' : '0';
        card.innerHTML = `<div class="ps-swatch" style="background:${esc(t.pureBg || t.bg)}"><span class="ps-swatch-pill" style="background:${esc(t.primary)}"></span></div><div class="ps-card-name">${esc(name)}</div><div class="ps-card-desc">${esc(t.concept || '')}</div>`;
        card.addEventListener('click', () => {
          api.updateConfig({ theme: name, accentOverride: '', followHost: Boolean(t.followHost), followModel: t.followModel !== false });
          sync();
        });
        grid.appendChild(card);
      }
      body.appendChild(grid);
    }

    function renderColorAndGlass() {
      const state = api.getState();
      const C = window.__AGY_PRISM_COLOR__;
      const activeHex = state.accentOverride || api.getActiveAccent();
      const rgb = C.parseColor(activeHex) || [129, 140, 248];

      const colorWrap = document.createElement('div');
      colorWrap.className = 'ps-filter';
      const picker = document.createElement('input');
      picker.type = 'color';
      picker.value = C.rgbToHex(rgb);
      const textIn = document.createElement('input');
      textIn.className = 'ps-input';
      textIn.value = activeHex;
      textIn.placeholder = 'HEX, rgb(), or hsl()';
      const applyBtn = document.createElement('button');
      applyBtn.className = 'ps-btn ps-btn-primary';
      applyBtn.textContent = 'Apply';
      applyBtn.addEventListener('click', () => {
        const parsed = C.parseColor(textIn.value);
        if (!parsed) { alert('Enter a valid HEX, rgb(...), or hsl(...) color.'); return; }
        api.updateConfig({ accentOverride: C.rgbToHex(parsed) });
        sync();
      });
      picker.addEventListener('input', () => {
        textIn.value = picker.value;
        api.updateConfig({ accentOverride: picker.value }, true);
      });
      const resetAccent = document.createElement('button');
      resetAccent.className = 'ps-btn';
      resetAccent.textContent = 'Auto';
      resetAccent.addEventListener('click', () => { api.updateConfig({ accentOverride: '' }); sync(); });
      colorWrap.append(picker, textIn, applyBtn, resetAccent);
      body.appendChild(makeRow(
        'Live accent color (HEX / RGB / HSL)',
        `${C.rgbToHex(rgb)}  •  ${C.formatRgb(rgb)}  •  ${C.formatHsl(rgb)}`,
        colorWrap
      ));

      body.appendChild(makeRow('Glow intensity', 'Composer focus ring & ambient accent radiance.', makeSlider(0, 1, 0.05, state.glowStrength, (v) => `${Math.round(v * 100)}%`, (v) => api.updateConfig({ glowStrength: v }, true))));
      body.appendChild(makeRow('Glass opacity', 'Panel translucency (zero live backdrop-filter blur).', makeSlider(0.15, 0.96, 0.02, state.glassAlpha, (v) => `${Math.round(v * 100)}%`, (v) => api.updateConfig({ glassAlpha: v }, true))));
      body.appendChild(makeRow('Pre-baked glass blur', 'Offscreen canvas blur radius.', makeSlider(0, 28, 1, state.glassBlur, (v) => `${Math.round(v)}px`, (v) => api.updateConfig({ glassBlur: v }, true))));
      body.appendChild(makeRow('Backdrop dimming', 'Contrast scrim over image, GIF, or video.', makeSlider(0, 0.8, 0.02, state.dimming, (v) => `${Math.round(v * 100)}%`, (v) => api.updateConfig({ dimming: v }, true))));

      const saveWrap = document.createElement('div');
      saveWrap.className = 'ps-filter';
      const nameIn = document.createElement('input');
      nameIn.className = 'ps-input';
      nameIn.placeholder = 'Preset name...';
      const saveBtn = document.createElement('button');
      saveBtn.className = 'ps-btn ps-btn-primary';
      saveBtn.textContent = 'Save Preset';
      saveBtn.addEventListener('click', () => {
        const name = nameIn.value.trim();
        if (!name) return;
        const base = api.getThemes()[state.theme] || {};
        const nextPresets = { ...(state.customPresets || {}), [name]: { ...base, concept: 'Custom preset', primary: api.getActiveAccent() } };
        api.updateConfig({ customPresets: nextPresets, theme: name });
        sync();
      });
      saveWrap.append(nameIn, saveBtn);
      body.appendChild(makeRow('Save current look as preset', 'Stored locally in your Prism config.', saveWrap));
    }

    async function renderWallpaper() {
      const state = api.getState();
      const modeWrap = document.createElement('div');
      modeWrap.className = 'ps-filter';
      for (const [m, label] of [['gradient', 'Gradient'], ['image', 'Image / GIF'], ['video', 'Local Video']]) {
        const c = document.createElement('button');
        c.className = 'ps-chip';
        c.textContent = label;
        c.dataset.active = state.wallpaperMode === m ? '1' : '0';
        c.addEventListener('click', () => { api.updateConfig({ wallpaperMode: m }); sync(); });
        modeWrap.appendChild(c);
      }
      body.appendChild(makeRow('Wallpaper mode', 'Pure CSS gradient, image/GIF, or local video (Range 206).', modeWrap));
      body.appendChild(makeRow('Subtle parallax', 'Pointer-reactive backdrop shift (auto-off with reduced motion).', makeSwitch(Boolean(state.parallax), (v) => api.updateConfig({ parallax: v }))));
      body.appendChild(makeRow('Ambient gradient motion', 'Slow drifting gradient animation in gradient mode.', makeSwitch(Boolean(state.ambientMotion), (v) => api.updateConfig({ ambientMotion: v }))));
      body.appendChild(makeRow('Parallax FPS cap', 'Throttles pointer updates to save CPU/GPU.', makeSlider(15, 60, 5, state.targetFps || 30, (v) => `${Math.round(v)} fps`, (v) => api.updateConfig({ targetFps: v }, true))));

      const uploadRow = document.createElement('div');
      uploadRow.className = 'ps-filter';
      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.accept = state.wallpaperMode === 'video' ? 'video/mp4,video/webm' : 'image/png,image/jpeg,image/webp,image/gif,image/svg+xml';
      fileInput.style.display = 'none';
      const uploadBtn = document.createElement('button');
      uploadBtn.className = 'ps-btn ps-btn-primary';
      uploadBtn.textContent = state.wallpaperMode === 'video' ? 'Upload Video' : 'Upload Image / GIF';
      uploadBtn.addEventListener('click', () => fileInput.click());
      fileInput.addEventListener('change', async () => {
        const f = fileInput.files && fileInput.files[0];
        if (!f) return;
        uploadBtn.textContent = 'Uploading...';
        try {
          const kind = state.wallpaperMode === 'video' ? 'video' : 'image';
          const res = await uploadFile(f, kind);
          if (res.url) api.updateConfig(kind === 'video' ? { wallpaperMode: 'video', customVideo: res.url } : { wallpaperMode: 'image', customImage: res.url });
        } catch (err) { alert(String(err.message || err)); }
        sync();
      });
      const clearBtn = document.createElement('button');
      clearBtn.className = 'ps-btn';
      clearBtn.textContent = 'Clear';
      clearBtn.addEventListener('click', () => {
        api.updateConfig(state.wallpaperMode === 'video' ? { customVideo: '' } : { customImage: '' });
        sync();
      });
      uploadRow.append(fileInput, uploadBtn, clearBtn);
      body.appendChild(makeRow('Local media', window.__AGY_PRISM_MEDIA_BASE__ ? `Authenticated local server: ${window.__AGY_PRISM_MEDIA_BASE__}` : 'Media server offline.', uploadRow));

      const base = window.__AGY_PRISM_MEDIA_BASE__;
      if (base && state.wallpaperMode !== 'gradient') {
        try {
          const res = await fetch(`${base}/media-list`);
          if (res.ok) {
            const list = await res.json();
            const bucket = state.wallpaperMode === 'video' ? (list.videos || []) : (list.images || []);
            if (bucket.length) {
              const grid = document.createElement('div');
              grid.className = 'ps-media-grid';
              for (const item of bucket) {
                const activeUrl = state.wallpaperMode === 'video' ? state.customVideo : state.customImage;
                const card = document.createElement('div');
                card.className = 'ps-media-card';
                card.dataset.active = activeUrl === item.url ? '1' : '0';
                const el = state.wallpaperMode === 'video'
                  ? `<video class="ps-media-thumb" src="${esc(base + '/' + item.url)}#t=0.5" preload="metadata" muted loop playsinline></video>`
                  : `<img class="ps-media-thumb" src="${esc(base + '/' + item.url)}" alt="${esc(item.name)}" />`;
                card.innerHTML = `${el}<div class="ps-media-foot"><span class="ps-media-name" title="${esc(item.name)}">${esc(item.name)}</span></div>`;
                const thumbEl = card.querySelector('.ps-media-thumb');
                if (state.wallpaperMode === 'video') {
                  thumbEl.addEventListener('mouseenter', () => { thumbEl.play().catch(() => {}); });
                  thumbEl.addEventListener('mouseleave', () => { thumbEl.pause(); });
                  thumbEl.addEventListener('error', () => { card.dataset.broken = '1'; });
                }
                thumbEl.addEventListener('click', () => {
                  api.updateConfig(state.wallpaperMode === 'video' ? { customVideo: item.url } : { customImage: item.url });
                  sync();
                });
                const del = document.createElement('button');
                del.className = 'ps-btn';
                del.style.padding = '2px 6px';
                del.textContent = '×';
                del.addEventListener('click', async () => {
                  await fetch(`${base}/delete-media`, { method: 'POST', headers: authHeaders(), body: JSON.stringify({ url: item.url }) });
                  if (activeUrl === item.url) api.updateConfig(state.wallpaperMode === 'video' ? { customVideo: '' } : { customImage: '' });
                  sync();
                });
                card.querySelector('.ps-media-foot').appendChild(del);
                grid.appendChild(card);
              }
              body.appendChild(grid);
            }
          }
        } catch (_) {}
      }
    }

    function renderCompanions() {
      const state = api.getState();
      const comp = state.companion || { enabled: false, id: 'none', position: 'bottom-right', scale: 1, opacity: 1, x: null, y: null };
      body.appendChild(makeRow('Enable companion sprite', 'Off by default. Drag anywhere on screen once enabled.', makeSwitch(Boolean(comp.enabled), (v) => {
        api.updateConfig({ companion: { ...comp, enabled: v, id: v && (!comp.id || comp.id === 'none') ? 'mochi-cat' : comp.id } });
        sync();
      })));
      body.appendChild(makeRow('Scale', 'Resize companion sprite smoothly.', makeSlider(0.6, 1.8, 0.05, comp.scale ?? 1, (v) => `${v.toFixed(2)}x`, (v) => api.updateConfig({ companion: { ...comp, scale: v } }, true))));
      body.appendChild(makeRow('Opacity', 'Blend companion subtly into your workspace.', makeSlider(0.2, 1, 0.05, comp.opacity ?? 1, (v) => `${Math.round(v * 100)}%`, (v) => api.updateConfig({ companion: { ...comp, opacity: v } }, true))));

      const resetPos = document.createElement('button');
      resetPos.className = 'ps-btn';
      resetPos.textContent = 'Reset Position';
      resetPos.addEventListener('click', () => { api.updateConfig({ companion: { ...comp, x: null, y: null, position: 'bottom-right' } }); sync(); });
      body.appendChild(makeRow('Snap position', 'Clear custom drag coordinates.', resetPos));

      const list = (window.__AGY_PRISM_COMPANIONS__ && window.__AGY_PRISM_COMPANIONS__.list) || [];
      const grid = document.createElement('div');
      grid.className = 'ps-grid';
      const accent = api.getActiveAccent();
      for (const item of list) {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'ps-card';
        card.dataset.active = comp.enabled && comp.id === item.id ? '1' : '0';
        card.innerHTML = `<div style="display:flex;align-items:center;gap:10px;"><div style="width:46px;height:46px;flex:none;${item.kind === 'pixel' ? 'image-rendering:pixelated;' : ''}">${item.svg(accent)}</div><div><div class="ps-card-name">${esc(item.name)} <span style="font-size:10px;opacity:.65">(${esc(item.kind)})</span></div><div class="ps-card-desc">${esc(item.desc)}</div></div></div>`;
        card.addEventListener('click', () => { api.updateConfig({ companion: { ...comp, enabled: true, id: item.id } }); sync(); });
        grid.appendChild(card);
      }
      body.appendChild(grid);

      if (comp.enabled) {
        const testRow = document.createElement('div');
        testRow.className = 'ps-filter';
        for (const st of ['idle', 'thinking', 'working', 'done', 'error']) {
          const b = document.createElement('button');
          b.className = 'ps-btn';
          b.textContent = st;
          b.addEventListener('click', () => api.previewCompanionState(st));
          testRow.appendChild(b);
        }
        body.appendChild(makeRow('Preview animation state', 'Test finite-state transitions live.', testRow));
      }
    }

    function renderSystem() {
      const btnWrap = document.createElement('div');
      btnWrap.className = 'ps-filter';
      const exportBtn = document.createElement('button');
      exportBtn.className = 'ps-btn';
      exportBtn.textContent = 'Copy Config JSON';
      exportBtn.addEventListener('click', () => {
        navigator.clipboard?.writeText(JSON.stringify(api.getState(), null, 2));
        exportBtn.textContent = 'Copied!';
        setTimeout(() => { exportBtn.textContent = 'Copy Config JSON'; }, 1200);
      });
      const importBtn = document.createElement('button');
      importBtn.className = 'ps-btn';
      importBtn.textContent = 'Import JSON';
      importBtn.addEventListener('click', () => {
        const raw = prompt('Paste AGY Prism config JSON:');
        if (!raw) return;
        try {
          const parsed = JSON.parse(raw);
          if (!parsed || typeof parsed !== 'object') throw new Error('Must be JSON object');
          api.updateConfig(parsed);
          sync();
        } catch (err) { alert(`Invalid JSON: ${err.message}`); }
      });
      const importPkgBtn = document.createElement('button');
      importPkgBtn.className = 'ps-btn';
      importPkgBtn.textContent = 'Import Package';
      importPkgBtn.addEventListener('click', () => {
        const raw = prompt('Paste AGY Prism package manifest JSON (type: theme|profile|wallpaper|automation):');
        if (!raw) return;
        try {
          const parsed = JSON.parse(raw);
          const res = api.importPackage ? api.importPackage(parsed) : { ok: false, errors: ['Package importer unavailable'] };
          if (!res.ok) alert(`Package rejected:\n- ${(res.errors || []).join('\n- ')}`);
          else sync();
        } catch (err) { alert(`Invalid JSON: ${err.message}`); }
      });
      const resetBtn = document.createElement('button');
      resetBtn.className = 'ps-btn';
      resetBtn.textContent = 'Reset Defaults';
      resetBtn.addEventListener('click', () => { api.resetConfig(); sync(); });
      btnWrap.append(exportBtn, importBtn, importPkgBtn, resetBtn);
      body.appendChild(makeRow('Import, export & reset', 'Shortcut: Ctrl+Shift+T (Cmd+Shift+T on macOS). Validated local packages only (no code execution).', btnWrap));

      const diag = document.createElement('pre');
      diag.className = 'ps-code';
      diag.textContent = JSON.stringify({
        schemaVersion: api.getState().schemaVersion,
        detected: api.getDetected(),
        effectiveCaps: api.getEffectiveCaps ? api.getEffectiveCaps() : null,
        mediaServer: window.__AGY_PRISM_MEDIA_BASE__ || null,
        shellFound: Boolean(document.querySelector('.agy-shell')),
        composerFound: Boolean(document.querySelector('.surface-composer, div.relative.flex.flex-col.rounded-lg.border')),
        browserHole: document.body.dataset.hasBrowserHole || null,
        reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        config: api.getState()
      }, null, 2);
      body.appendChild(diag);
    }

    function renderDashboard() {
      const state = api.getState();
      const det = api.getDetected();
      const caps = api.getEffectiveCaps ? api.getEffectiveCaps() : { mode: state.performanceMode || 'balanced', targetFps: state.targetFps || 30 };
      const statusBar = document.createElement('div');
      statusBar.className = 'ps-filter';
      statusBar.innerHTML = `
        <span class="ps-status-pill"><span class="ps-status-dot" style="background:${esc(det.hostBg || '#0d111c')}"></span>Host: ${det.hostIsLight ? 'Light' : 'Dark'}</span>
        <span class="ps-status-pill"><span class="ps-status-dot" style="background:${esc(det.modelAccent || '#818cf8')}"></span>Model: ${esc(det.modelName || 'Fallback')}</span>
        <span class="ps-status-pill">Contrast: ${det.contrastRatio || '—'}:1</span>
        <span class="ps-status-pill">Perf: ${esc(String(caps.mode).toUpperCase())} (${caps.targetFps}fps)</span>
      `;
      body.appendChild(statusBar);

      const quickWrap = document.createElement('div');
      quickWrap.className = 'ps-filter';
      for (const [id, label] of [['themes', 'Themes'], ['profiles', 'Profiles'], ['color', 'Color Studio'], ['automation', 'Automation']]) {
        const b = document.createElement('button');
        b.className = 'ps-btn';
        b.textContent = label;
        b.addEventListener('click', () => { activeTab = id; sync(); });
        quickWrap.appendChild(b);
      }
      body.appendChild(makeRow('Quick Navigation', `Theme: ${state.theme} • Profile: ${state.activeProfile || 'custom'}`, quickWrap));

      const perfWrap = document.createElement('div');
      perfWrap.className = 'ps-filter';
      for (const m of ['eco', 'balanced', 'quality']) {
        const c = document.createElement('button');
        c.className = 'ps-chip';
        c.textContent = m.toUpperCase();
        c.dataset.active = state.performanceMode === m ? '1' : '0';
        c.addEventListener('click', () => { api.updateConfig({ performanceMode: m }); sync(); });
        perfWrap.appendChild(c);
      }
      body.appendChild(makeRow('Performance Mode', 'Governs effective FPS, parallax, ambient motion, and video autoplay.', perfWrap));
      body.appendChild(makeRow('Adaptive Intelligence', 'Deterministic event-driven rule engine (no LLM, never reads prompts).', makeSwitch(Boolean(state.intelligenceEnabled), (v) => { api.updateConfig({ intelligenceEnabled: v }); sync(); })));
    }

    function renderProfiles() {
      const state = api.getState();
      const P = window.__AGY_PRISM_PROFILES__;
      const list = (P && P.list) || [];
      const grid = document.createElement('div');
      grid.className = 'ps-grid';
      for (const prof of list) {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'ps-card';
        card.dataset.active = state.activeProfile === prof.id ? '1' : '0';
        card.innerHTML = `<div class="ps-card-name">${esc(prof.name)}</div><div class="ps-card-desc">${esc(prof.desc)}</div><div class="ps-card-desc" style="margin-top:6px;opacity:.8;">Theme: ${esc(prof.settings.theme)} • ${esc(prof.settings.performanceMode.toUpperCase())}</div>`;
        card.addEventListener('click', () => {
          if (api.applyProfile) api.applyProfile(prof.id);
          sync();
        });
        grid.appendChild(card);
      }
      body.appendChild(grid);
    }

    function renderAutomation() {
      const state = api.getState();
      const rules = Array.isArray(state.automationRules) ? state.automationRules : [];
      body.appendChild(makeRow('Enable Automation Engine', 'Runs TRIGGER → CONDITION → ACTION rules on real host events.', makeSwitch(Boolean(state.intelligenceEnabled), (v) => { api.updateConfig({ intelligenceEnabled: v }); sync(); })));

      const runWrap = document.createElement('div');
      runWrap.className = 'ps-filter';
      const runStartup = document.createElement('button');
      runStartup.className = 'ps-btn ps-btn-primary';
      runStartup.textContent = 'Test Startup Trigger';
      runStartup.addEventListener('click', () => {
        if (api.evaluateAutomation) api.evaluateAutomation('startup');
        sync();
      });
      runWrap.appendChild(runStartup);
      body.appendChild(makeRow('Manual Rule Evaluation', 'Runs enabled rules matching the trigger immediately.', runWrap));

      for (const rule of rules) {
        const ctrl = document.createElement('div');
        ctrl.className = 'ps-filter';
        ctrl.appendChild(makeSwitch(Boolean(rule.enabled), (v) => {
          const next = rules.map((r) => r.id === rule.id ? { ...r, enabled: v } : r);
          api.updateConfig({ automationRules: next });
          sync();
        }));
        const del = document.createElement('button');
        del.className = 'ps-btn';
        del.textContent = 'Delete';
        del.addEventListener('click', () => {
          api.updateConfig({ automationRules: rules.filter((r) => r.id !== rule.id) });
          sync();
        });
        ctrl.appendChild(del);
        body.appendChild(makeRow(
          `${rule.name} (p${rule.priority})`,
          `Trigger: ${rule.trigger} → Action: ${rule.action.type}(${String(rule.action.value)})`,
          ctrl
        ));
      }

      const history = api.getAutomationHistory ? api.getAutomationHistory() : [];
      const histEl = document.createElement('pre');
      histEl.className = 'ps-code';
      histEl.textContent = history.length ? JSON.stringify(history.slice(-10), null, 2) : 'No automation executions recorded yet.';
      body.appendChild(histEl);
    }

    function renderPerformance() {
      const state = api.getState();
      const P = window.__AGY_PRISM_PROFILES__;
      const modes = (P && P.modes) || {};
      const caps = api.getEffectiveCaps ? api.getEffectiveCaps() : {};
      const grid = document.createElement('div');
      grid.className = 'ps-grid';
      for (const m of Object.values(modes)) {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'ps-card';
        card.dataset.active = state.performanceMode === m.id ? '1' : '0';
        card.innerHTML = `<div class="ps-card-name">${esc(m.label)}</div><div class="ps-card-desc">${esc(m.desc)}</div>`;
        card.addEventListener('click', () => { api.updateConfig({ performanceMode: m.id }); sync(); });
        grid.appendChild(card);
      }
      body.appendChild(grid);
      const pre = document.createElement('pre');
      pre.className = 'ps-code';
      pre.textContent = JSON.stringify({ effectiveCaps: caps, reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches }, null, 2);
      body.appendChild(pre);
    }

    function renderBody() {
      body.innerHTML = '';
      if (activeTab === 'dashboard') renderDashboard();
      else if (activeTab === 'themes') renderThemes();
      else if (activeTab === 'profiles') renderProfiles();
      else if (activeTab === 'color') renderColorAndGlass();
      else if (activeTab === 'wallpaper') renderWallpaper();
      else if (activeTab === 'companions') renderCompanions();
      else if (activeTab === 'automation') renderAutomation();
      else if (activeTab === 'performance') renderPerformance();
      else renderSystem();
    }

    sync();
    modal.append(header, tabs, body);
    backdrop.appendChild(modal);
    document.body.appendChild(backdrop);
    closeBtn.focus();

    window.addEventListener('keydown', onKey);
  }

  window.__AGY_PRISM_STUDIO__ = { open };
})();

(() => {
  const THEMES = {"Prism Adaptive":{"id":"prism-adaptive","concept":"Auto Dark/Light • Follows Antigravity host colors & active AI model accent","mode":"auto","isLight":false,"followHost":true,"followModel":true,"primary":"#7c8cff","secondary":"#38bdf8","glow":"rgba(124, 140, 255, 0.24)","secondaryGlow":"rgba(56, 189, 248, 0.16)","overlayRgb":"13, 17, 28","pureBg":"radial-gradient(ellipse 80% 60% at 15% 10%, rgba(124, 140, 255, 0.16), transparent 65%), radial-gradient(ellipse 70% 55% at 85% 90%, rgba(56, 189, 248, 0.12), transparent 65%), linear-gradient(160deg, #0d111c 0%, #111827 55%, #0b0f19 100%)","wallpaper":"","wallpaperVideo":"","mediaType":"image","bgPosition":"center center","bg":"linear-gradient(145deg, rgba(22, 28, 46, 0.88), rgba(14, 18, 30, 0.94))","frameBg":"linear-gradient(135deg, rgba(124, 140, 255, 0.52), rgba(56, 189, 248, 0.36))","textColor":"#f1f5f9","uiTextColor":"#f1f5f9","uiMutedColor":"#94a3b8","borderColor":"rgba(148, 163, 184, 0.22)","innerBorder":"1px solid rgba(148, 163, 184, 0.14)","sidebarBg":"rgba(13, 17, 28, 0.62)","sidebarHoverBg":"rgba(124, 140, 255, 0.14)","headerBg":"rgba(13, 17, 28, 0.62)","headerBorder":"rgba(148, 163, 184, 0.14)","aiCardBg":"rgba(17, 24, 39, 0.72)","aiCardBorder":"rgba(148, 163, 184, 0.16)","inputGlassBg":"rgba(15, 21, 35, 0.72)","inputCardBg":"linear-gradient(145deg, rgba(18, 24, 40, 0.88), rgba(12, 16, 28, 0.94))","btnBg":"rgba(30, 41, 59, 0.66)","pillBg":"rgba(30, 41, 59, 0.62)","pillHoverBg":"rgba(51, 65, 85, 0.78)","pillTextColor":"#e2e8f0","pillBorder":"rgba(148, 163, 184, 0.24)","modalBg":"rgba(13, 17, 28, 0.97)","modalHeaderBg":"rgba(20, 26, 42, 0.92)","cardBg":"rgba(20, 27, 45, 0.82)","cardSelectedBg":"rgba(44, 54, 96, 0.78)","glassAlpha":0.62,"glassBlur":14,"glowStrength":0.65,"dimming":0.22},"Prism Obsidian":{"id":"prism-obsidian","concept":"Dark • Deep obsidian slate with electric indigo edge light","mode":"dark","isLight":false,"followHost":false,"followModel":true,"primary":"#818cf8","secondary":"#a78bfa","glow":"rgba(129, 140, 248, 0.26)","secondaryGlow":"rgba(167, 139, 250, 0.16)","overlayRgb":"9, 11, 18","pureBg":"radial-gradient(ellipse 75% 55% at 18% 8%, rgba(99, 102, 241, 0.18), transparent 60%), radial-gradient(ellipse 65% 50% at 88% 88%, rgba(167, 139, 250, 0.12), transparent 60%), linear-gradient(165deg, #090b12 0%, #0f1320 50%, #07090f 100%)","wallpaper":"","wallpaperVideo":"","mediaType":"image","bgPosition":"center center","bg":"linear-gradient(145deg, rgba(18, 22, 38, 0.90), rgba(10, 12, 22, 0.96))","frameBg":"linear-gradient(135deg, rgba(129, 140, 248, 0.64), rgba(167, 139, 250, 0.42))","textColor":"#f8fafc","uiTextColor":"#f1f5f9","uiMutedColor":"#94a3b8","borderColor":"rgba(129, 140, 248, 0.28)","innerBorder":"1px solid rgba(129, 140, 248, 0.16)","sidebarBg":"rgba(9, 11, 18, 0.64)","sidebarHoverBg":"rgba(129, 140, 248, 0.15)","headerBg":"rgba(9, 11, 18, 0.64)","headerBorder":"rgba(129, 140, 248, 0.14)","aiCardBg":"rgba(13, 17, 28, 0.72)","aiCardBorder":"rgba(129, 140, 248, 0.16)","inputGlassBg":"rgba(12, 15, 26, 0.72)","inputCardBg":"linear-gradient(145deg, rgba(17, 21, 36, 0.90), rgba(10, 13, 24, 0.95))","btnBg":"rgba(26, 32, 54, 0.68)","pillBg":"rgba(26, 32, 54, 0.66)","pillHoverBg":"rgba(44, 52, 86, 0.80)","pillTextColor":"#e2e8f0","pillBorder":"rgba(129, 140, 248, 0.26)","modalBg":"rgba(10, 13, 22, 0.97)","modalHeaderBg":"rgba(16, 20, 34, 0.94)","cardBg":"rgba(16, 21, 36, 0.86)","cardSelectedBg":"rgba(40, 44, 88, 0.82)","glassAlpha":0.64,"glassBlur":16,"glowStrength":0.7,"dimming":0.18},"Prism Aurora":{"id":"prism-aurora","concept":"Dark • Nordic midnight teal, cyan shimmer & soft violet mist","mode":"dark","isLight":false,"followHost":false,"followModel":false,"primary":"#2dd4bf","secondary":"#38bdf8","glow":"rgba(45, 212, 191, 0.26)","secondaryGlow":"rgba(56, 189, 248, 0.18)","overlayRgb":"6, 16, 22","pureBg":"radial-gradient(ellipse 80% 55% at 15% 15%, rgba(45, 212, 191, 0.19), transparent 60%), radial-gradient(ellipse 75% 55% at 85% 20%, rgba(56, 189, 248, 0.15), transparent 62%), radial-gradient(ellipse 65% 45% at 55% 95%, rgba(167, 139, 250, 0.13), transparent 65%), linear-gradient(170deg, #061016 0%, #091a24 52%, #07121b 100%)","wallpaper":"","wallpaperVideo":"","mediaType":"image","bgPosition":"center center","bg":"linear-gradient(145deg, rgba(10, 28, 38, 0.88), rgba(6, 18, 26, 0.95))","frameBg":"linear-gradient(135deg, rgba(45, 212, 191, 0.62), rgba(56, 189, 248, 0.45), rgba(167, 139, 250, 0.36))","textColor":"#f0fdfa","uiTextColor":"#ecfeff","uiMutedColor":"#86b6c2","borderColor":"rgba(45, 212, 191, 0.28)","innerBorder":"1px solid rgba(45, 212, 191, 0.15)","sidebarBg":"rgba(6, 16, 22, 0.62)","sidebarHoverBg":"rgba(45, 212, 191, 0.14)","headerBg":"rgba(6, 16, 22, 0.62)","headerBorder":"rgba(45, 212, 191, 0.14)","aiCardBg":"rgba(8, 22, 30, 0.72)","aiCardBorder":"rgba(45, 212, 191, 0.16)","inputGlassBg":"rgba(8, 22, 30, 0.70)","inputCardBg":"linear-gradient(145deg, rgba(10, 26, 36, 0.90), rgba(6, 16, 24, 0.95))","btnBg":"rgba(14, 40, 52, 0.68)","pillBg":"rgba(14, 40, 52, 0.66)","pillHoverBg":"rgba(22, 62, 78, 0.82)","pillTextColor":"#ccfbf1","pillBorder":"rgba(45, 212, 191, 0.28)","modalBg":"rgba(7, 17, 24, 0.97)","modalHeaderBg":"rgba(11, 26, 36, 0.94)","cardBg":"rgba(12, 28, 38, 0.86)","cardSelectedBg":"rgba(16, 58, 68, 0.82)","glassAlpha":0.62,"glassBlur":14,"glowStrength":0.75,"dimming":0.18},"Prism Amber":{"id":"prism-amber","concept":"Dark • Warm espresso charcoal with amber gold & soft rose glow","mode":"dark","isLight":false,"followHost":false,"followModel":false,"primary":"#f59e0b","secondary":"#fb7185","glow":"rgba(245, 158, 11, 0.25)","secondaryGlow":"rgba(251, 113, 133, 0.16)","overlayRgb":"20, 15, 13","pureBg":"radial-gradient(ellipse 75% 55% at 82% 14%, rgba(245, 158, 11, 0.17), transparent 60%), radial-gradient(ellipse 70% 50% at 15% 88%, rgba(251, 113, 133, 0.12), transparent 62%), linear-gradient(160deg, #140f0d 0%, #1d1612 52%, #110c0a 100%)","wallpaper":"","wallpaperVideo":"","mediaType":"image","bgPosition":"center center","bg":"linear-gradient(145deg, rgba(36, 26, 20, 0.89), rgba(22, 16, 13, 0.95))","frameBg":"linear-gradient(135deg, rgba(245, 158, 11, 0.62), rgba(251, 113, 133, 0.38))","textColor":"#fef3c7","uiTextColor":"#faf0e6","uiMutedColor":"#b8a396","borderColor":"rgba(245, 158, 11, 0.30)","innerBorder":"1px solid rgba(245, 158, 11, 0.16)","sidebarBg":"rgba(20, 15, 13, 0.64)","sidebarHoverBg":"rgba(245, 158, 11, 0.14)","headerBg":"rgba(20, 15, 13, 0.64)","headerBorder":"rgba(245, 158, 11, 0.14)","aiCardBg":"rgba(26, 19, 16, 0.72)","aiCardBorder":"rgba(245, 158, 11, 0.16)","inputGlassBg":"rgba(24, 18, 14, 0.72)","inputCardBg":"linear-gradient(145deg, rgba(32, 23, 18, 0.90), rgba(20, 14, 11, 0.95))","btnBg":"rgba(48, 34, 24, 0.68)","pillBg":"rgba(48, 34, 24, 0.66)","pillHoverBg":"rgba(70, 48, 32, 0.82)","pillTextColor":"#fde68a","pillBorder":"rgba(245, 158, 11, 0.30)","modalBg":"rgba(19, 14, 12, 0.97)","modalHeaderBg":"rgba(30, 22, 18, 0.94)","cardBg":"rgba(30, 22, 18, 0.86)","cardSelectedBg":"rgba(68, 44, 22, 0.82)","glassAlpha":0.64,"glassBlur":14,"glowStrength":0.72,"dimming":0.18},"Prism Linen":{"id":"prism-linen","concept":"Light • Warm alabaster paper with ink slate & terracotta accent","mode":"light","isLight":true,"followHost":false,"followModel":true,"primary":"#c2410c","secondary":"#0f766e","glow":"rgba(194, 65, 12, 0.16)","secondaryGlow":"rgba(15, 118, 110, 0.12)","overlayRgb":"248, 244, 238","pureBg":"radial-gradient(ellipse 75% 55% at 15% 12%, rgba(251, 191, 136, 0.34), transparent 62%), radial-gradient(ellipse 70% 50% at 88% 88%, rgba(153, 246, 228, 0.24), transparent 62%), linear-gradient(160deg, #faf6f0 0%, #f4ede3 55%, #f8f3ec 100%)","wallpaper":"","wallpaperVideo":"","mediaType":"image","bgPosition":"center center","bg":"linear-gradient(145deg, rgba(255, 252, 247, 0.92), rgba(246, 239, 230, 0.95))","frameBg":"linear-gradient(135deg, rgba(194, 65, 12, 0.34), rgba(15, 118, 110, 0.22))","textColor":"#1c1917","uiTextColor":"#1c1917","uiMutedColor":"#57534e","borderColor":"rgba(120, 86, 56, 0.22)","innerBorder":"1px solid rgba(120, 86, 56, 0.12)","sidebarBg":"rgba(250, 246, 240, 0.72)","sidebarHoverBg":"rgba(194, 65, 12, 0.10)","headerBg":"rgba(250, 246, 240, 0.72)","headerBorder":"rgba(120, 86, 56, 0.14)","aiCardBg":"rgba(255, 253, 249, 0.80)","aiCardBorder":"rgba(120, 86, 56, 0.14)","inputGlassBg":"rgba(255, 252, 248, 0.82)","inputCardBg":"linear-gradient(145deg, rgba(255, 253, 250, 0.94), rgba(248, 242, 235, 0.96))","btnBg":"rgba(235, 226, 214, 0.78)","pillBg":"rgba(235, 226, 214, 0.74)","pillHoverBg":"rgba(222, 210, 196, 0.90)","pillTextColor":"#292524","pillBorder":"rgba(120, 86, 56, 0.22)","modalBg":"rgba(252, 249, 244, 0.98)","modalHeaderBg":"rgba(244, 237, 228, 0.96)","cardBg":"rgba(255, 255, 255, 0.88)","cardSelectedBg":"rgba(255, 237, 224, 0.95)","glassAlpha":0.72,"glassBlur":12,"glowStrength":0.45,"dimming":0.08},"Prism Frost":{"id":"prism-frost","concept":"Light • Airy ice-white glass with crisp sky blue & slate ink","mode":"light","isLight":true,"followHost":false,"followModel":false,"primary":"#0284c7","secondary":"#4f46e5","glow":"rgba(2, 132, 199, 0.18)","secondaryGlow":"rgba(79, 70, 229, 0.12)","overlayRgb":"240, 247, 255","pureBg":"radial-gradient(ellipse 80% 55% at 18% 10%, rgba(186, 230, 253, 0.55), transparent 62%), radial-gradient(ellipse 70% 55% at 85% 90%, rgba(199, 210, 254, 0.42), transparent 62%), linear-gradient(165deg, #f8fbff 0%, #eef5fc 55%, #f3f7fc 100%)","wallpaper":"","wallpaperVideo":"","mediaType":"image","bgPosition":"center center","bg":"linear-gradient(145deg, rgba(255, 255, 255, 0.92), rgba(238, 246, 255, 0.95))","frameBg":"linear-gradient(135deg, rgba(2, 132, 199, 0.36), rgba(79, 70, 229, 0.24))","textColor":"#0f172a","uiTextColor":"#0f172a","uiMutedColor":"#475569","borderColor":"rgba(2, 132, 199, 0.22)","innerBorder":"1px solid rgba(2, 132, 199, 0.12)","sidebarBg":"rgba(244, 249, 255, 0.72)","sidebarHoverBg":"rgba(2, 132, 199, 0.10)","headerBg":"rgba(244, 249, 255, 0.72)","headerBorder":"rgba(2, 132, 199, 0.14)","aiCardBg":"rgba(255, 255, 255, 0.80)","aiCardBorder":"rgba(2, 132, 199, 0.14)","inputGlassBg":"rgba(255, 255, 255, 0.84)","inputCardBg":"linear-gradient(145deg, rgba(255, 255, 255, 0.95), rgba(241, 247, 254, 0.96))","btnBg":"rgba(224, 238, 252, 0.78)","pillBg":"rgba(224, 238, 252, 0.74)","pillHoverBg":"rgba(202, 226, 250, 0.92)","pillTextColor":"#0f172a","pillBorder":"rgba(2, 132, 199, 0.22)","modalBg":"rgba(248, 251, 255, 0.98)","modalHeaderBg":"rgba(235, 244, 253, 0.96)","cardBg":"rgba(255, 255, 255, 0.90)","cardSelectedBg":"rgba(224, 242, 254, 0.96)","glassAlpha":0.72,"glassBlur":14,"glowStrength":0.5,"dimming":0.08},"Prism Sakura":{"id":"prism-sakura","concept":"Light • Soft blush cream with plum ink & gentle rose bloom","mode":"light","isLight":true,"followHost":false,"followModel":false,"primary":"#be185d","secondary":"#7c3aed","glow":"rgba(190, 24, 93, 0.16)","secondaryGlow":"rgba(124, 58, 237, 0.12)","overlayRgb":"253, 244, 248","pureBg":"radial-gradient(ellipse 80% 55% at 85% 12%, rgba(251, 207, 232, 0.52), transparent 62%), radial-gradient(ellipse 70% 50% at 15% 88%, rgba(221, 214, 254, 0.40), transparent 62%), linear-gradient(160deg, #fff9fc 0%, #fceef5 55%, #f9f0f8 100%)","wallpaper":"","wallpaperVideo":"","mediaType":"image","bgPosition":"center center","bg":"linear-gradient(145deg, rgba(255, 252, 254, 0.92), rgba(252, 239, 246, 0.95))","frameBg":"linear-gradient(135deg, rgba(190, 24, 93, 0.34), rgba(124, 58, 237, 0.22))","textColor":"#2d1626","uiTextColor":"#2d1626","uiMutedColor":"#6b475f","borderColor":"rgba(190, 24, 93, 0.20)","innerBorder":"1px solid rgba(190, 24, 93, 0.12)","sidebarBg":"rgba(255, 248, 252, 0.72)","sidebarHoverBg":"rgba(190, 24, 93, 0.09)","headerBg":"rgba(255, 248, 252, 0.72)","headerBorder":"rgba(190, 24, 93, 0.13)","aiCardBg":"rgba(255, 255, 255, 0.80)","aiCardBorder":"rgba(190, 24, 93, 0.13)","inputGlassBg":"rgba(255, 252, 254, 0.84)","inputCardBg":"linear-gradient(145deg, rgba(255, 253, 255, 0.95), rgba(252, 240, 246, 0.96))","btnBg":"rgba(248, 224, 236, 0.78)","pillBg":"rgba(248, 224, 236, 0.74)","pillHoverBg":"rgba(242, 206, 224, 0.92)","pillTextColor":"#3f1d34","pillBorder":"rgba(190, 24, 93, 0.20)","modalBg":"rgba(255, 249, 252, 0.98)","modalHeaderBg":"rgba(252, 236, 244, 0.96)","cardBg":"rgba(255, 255, 255, 0.90)","cardSelectedBg":"rgba(252, 231, 243, 0.96)","glassAlpha":0.72,"glassBlur":12,"glowStrength":0.48,"dimming":0.08}};
  const BUILD_VER = "prism-js-1798173554";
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

