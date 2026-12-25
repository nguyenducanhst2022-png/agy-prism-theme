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
