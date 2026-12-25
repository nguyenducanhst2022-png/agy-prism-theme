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
