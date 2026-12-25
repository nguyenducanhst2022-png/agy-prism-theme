import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const root = path.resolve(import.meta.dirname, '..');
const color = require(path.join(root, 'engine', 'color-math.js'));

test('color-math parses HEX, RGB, and HSL', () => {
  assert.deepEqual(color.parseColor('#818cf8'), [129, 140, 248]);
  assert.deepEqual(color.parseColor('#fff'), [255, 255, 255]);
  assert.deepEqual(color.parseColor('rgb(10, 20, 30)'), [10, 20, 30]);
  const hslRgb = color.parseColor('hsl(234, 89%, 74%)');
  assert.ok(hslRgb && hslRgb.length === 3);
  assert.equal(color.parseColor('invalid'), null);
});

test('color-math roundtrips RGB <-> HSL and checks contrast', () => {
  const rgb = [2, 132, 199];
  const [h, s, l] = color.rgbToHsl(rgb);
  assert.ok(h >= 195 && h <= 205);
  assert.ok(s >= 90);
  assert.ok(l >= 35 && l <= 45);
  assert.equal(color.contrastRatio([255, 255, 255], [0, 0, 0]), 21);
  assert.equal(color.ensureReadableInk([18, 18, 18], [20, 20, 20], 4.5), '#f8fafc');
  assert.equal(color.ensureReadableInk([245, 245, 245], [250, 250, 250], 4.5), '#0f172a');
});

test('companions registry and state machine work in isolation', () => {
  const code = fs.readFileSync(path.join(root, 'engine', 'companions.js'), 'utf8');
  const sandbox = { window: {}, document: { hidden: false } };
  vm.runInNewContext(code, sandbox);
  const api = sandbox.window.__AGY_PRISM_COMPANIONS__;
  assert.ok(api.list.length >= 6);
  assert.equal(api.nextState('idle', 'thinking'), 'thinking');
  assert.equal(api.nextState('thinking', 'idle'), 'done');
  assert.equal(api.nextState('working', 'idle'), 'done');
  assert.equal(api.nextState('idle', 'error'), 'error');
  assert.equal(api.nextState('idle', 'unknown-state'), 'idle');
  assert.equal(api.register({ id: 'test-pet', name: 'Test Pet', kind: 'pixel', svg: () => '<svg/>' }), true);
  assert.ok(api.list.some((c) => c.id === 'test-pet'));
});

test('engine files contain zero :has() and zero live backdrop-filter blur', () => {
  for (const name of ['color-math.js', 'companions.js', 'studio.js', 'core.js']) {
    const src = fs.readFileSync(path.join(root, 'engine', name), 'utf8');
    assert.equal((src.match(/:has\(/g) || []).length, 0, `${name} contains :has(`);
    const liveBlur = src
      .split(/\r?\n/)
      .filter((l) => /backdrop-filter:/i.test(l) && /blur\(/i.test(l) && !/none/i.test(l));
    assert.equal(liveBlur.length, 0, `${name} contains live backdrop-filter blur`);
  }
});

test('themes.json contains dark, light, and adaptive presets', () => {
  const themes = JSON.parse(fs.readFileSync(path.join(root, 'themes', 'themes.json'), 'utf8'));
  const modes = new Set(Object.values(themes).map((t) => t.mode));
  assert.ok(modes.has('dark'));
  assert.ok(modes.has('light'));
  assert.ok(modes.has('auto'));
  assert.ok(Object.keys(themes).length >= 7);
});

test('all themes.json presets meet WCAG >= 4.5:1 text contrast on base surface', () => {
  const themes = JSON.parse(fs.readFileSync(path.join(root, 'themes', 'themes.json'), 'utf8'));
  for (const [name, t] of Object.entries(themes)) {
    const bg = color.parseColor(`rgb(${t.overlayRgb})`);
    const fg = color.parseColor(t.uiTextColor);
    assert.ok(bg && fg, `${name} missing parseable overlayRgb/uiTextColor`);
    const ratio = color.contrastRatio(fg, bg);
    assert.ok(ratio >= 4.5, `${name} contrast ${ratio}:1 < 4.5:1`);
  }
});

test('core.js sanitizeConfig clamps ranges and rejects invalid values', () => {
  const colorCode = fs.readFileSync(path.join(root, 'engine', 'color-math.js'), 'utf8');
  const coreCode = fs.readFileSync(path.join(root, 'engine', 'core.js'), 'utf8')
    .replace('/*__THEMES_PLACEHOLDER__*/{}', fs.readFileSync(path.join(root, 'themes', 'themes.json'), 'utf8'));
  const noop = () => {};
  const fakeEl = () => ({
    id: '', style: { cssText: '', setProperty: noop }, dataset: {}, textContent: '', innerHTML: '',
    setAttribute: noop, removeAttribute: noop, addEventListener: noop, removeEventListener: noop,
    appendChild: noop, prepend: noop, remove: noop, querySelector: () => null, querySelectorAll: () => []
  });
  const sandbox = {
    window: {
      innerWidth: 1280, innerHeight: 720,
      addEventListener: noop, removeEventListener: noop,
      matchMedia: () => ({ matches: false })
    },
    document: {
      readyState: 'loading', hidden: false,
      documentElement: fakeEl(), head: fakeEl(), body: fakeEl(),
      getElementById: () => null, querySelector: () => null, querySelectorAll: () => [],
      createElement: fakeEl, addEventListener: noop, removeEventListener: noop
    },
    localStorage: { getItem: () => null, setItem: noop },
    getComputedStyle: () => ({ getPropertyValue: () => '', backgroundColor: '#0d111c', color: '#f1f5f9' }),
    performance: { now: () => 0 },
    setTimeout, clearTimeout, setInterval, clearInterval,
    requestAnimationFrame: () => 0, cancelAnimationFrame: noop
  };
  sandbox.window.document = sandbox.document;
  vm.runInNewContext(colorCode + '\n' + coreCode, sandbox);
  const cleaned = sandbox.window.__AGY_PRISM__.sanitizeConfig({
    theme: 'NonExistent',
    glowStrength: 99,
    glassAlpha: -5,
    glassBlur: 500,
    dimming: 2,
    targetFps: 5,
    wallpaperMode: 'ftp',
    accentOverride: 'not-a-color',
    customPresets: ['bad'],
    companion: { enabled: 1, id: 'mochi-cat', scale: 9, opacity: 0.01, x: NaN, y: 120 }
  });
  assert.equal(cleaned.schemaVersion, 2);
  assert.equal(cleaned.theme, 'Prism Adaptive');
  assert.equal(cleaned.glowStrength, 1);
  assert.equal(cleaned.glassAlpha, 0.15);
  assert.equal(cleaned.glassBlur, 28);
  assert.equal(cleaned.dimming, 0.8);
  assert.equal(cleaned.targetFps, 15);
  assert.equal(cleaned.wallpaperMode, 'gradient');
  assert.equal(cleaned.accentOverride, '');
  assert.deepEqual(Object.keys(cleaned.customPresets), []);
  assert.equal(cleaned.companion.scale, 1.8);
  assert.equal(cleaned.companion.opacity, 0.2);
  assert.equal(cleaned.companion.x, null);
  assert.equal(cleaned.companion.y, 120);
});

test('studio.js removes keydown listener via closeStudio', () => {
  const src = fs.readFileSync(path.join(root, 'engine', 'studio.js'), 'utf8');
  assert.ok(src.includes('function closeStudio()'));
  assert.ok(src.includes("window.removeEventListener('keydown', onKey)"));
  assert.ok(src.includes('aria-modal'));
  assert.ok(src.includes('aria-selected'));
});

test('plugin/themes JSON files are valid', () => {
  const dir = path.join(root, 'plugin', 'themes');
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json'));
  assert.ok(files.length >= 4);
  for (const f of files) {
    const data = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    assert.ok(data && typeof data === 'object', `${f} must be JSON object`);
  }
});

test('version metadata synced across Cargo.toml and main.rs', () => {
  const cargo = fs.readFileSync(path.join(root, 'Cargo.toml'), 'utf8');
  assert.ok(cargo.includes('version = "2.0.0"'));
  const mainRs = fs.readFileSync(path.join(root, 'src', 'main.rs'), 'utf8');
  assert.ok(mainRs.includes('env!("CARGO_PKG_VERSION")'));
});

test('rust security guards present in media.rs and ws.rs', () => {
  const media = fs.readFileSync(path.join(root, 'src', 'media.rs'), 'utf8');
  assert.ok(media.includes('is_allowed_host'));
  assert.ok(media.includes('SystemFunction036'));
  assert.ok(media.includes('<foreignobject'));
  assert.ok(!media.includes('low == "null"'));
  const ws = fs.readFileSync(path.join(root, 'src', 'ws.rs'), 'utf8');
  assert.ok(ws.includes('Sec-WebSocket-Accept mismatch'));
  assert.ok(ws.includes('MAX_WS_PAYLOAD_BYTES'));
});
