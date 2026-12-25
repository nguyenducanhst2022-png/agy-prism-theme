import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const root = path.resolve(import.meta.dirname, '..');
const payload = fs.readFileSync(path.join(root, 'dist', 'theme-payload.js'), 'utf8');
const portFile = [
  path.join(process.env.APPDATA || '', 'antigravity', 'DevToolsActivePort'),
  path.join(process.env.APPDATA || '', 'Antigravity', 'DevToolsActivePort'),
].find((p) => fs.existsSync(p));

if (!portFile) {
  console.error('FAIL: DevToolsActivePort not found');
  process.exit(1);
}

const port = Number(fs.readFileSync(portFile, 'utf8').split(/\r?\n/)[0].trim());
const targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
const page = targets.find(
  (t) =>
    t.type === 'page' &&
    t.webSocketDebuggerUrl &&
    /127\.0\.0\.1/.test(t.url || '') &&
    !/^(devtools|chrome-extension|data):/i.test(t.url || '')
);
if (!page) {
  console.error('FAIL: No Antigravity UI page target found');
  process.exit(1);
}

const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r, rej) => {
  ws.addEventListener('open', r, { once: true });
  ws.addEventListener('error', rej, { once: true });
});

let nextId = 1;
const errors = [];
ws.addEventListener('message', (ev) => {
  try {
    const m = JSON.parse(String(ev.data));
    if (m.method === 'Runtime.exceptionThrown') {
      errors.push(m.params?.exceptionDetails?.text || 'Runtime exception');
    }
  } catch {}
});

function rpc(method, params = {}, timeoutMs = 10000) {
  const id = nextId++;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      ws.removeEventListener('message', onMsg);
      reject(new Error(`CDP timeout on ${method}`));
    }, timeoutMs);
    const onMsg = (ev) => {
      const m = JSON.parse(String(ev.data));
      if (m.id !== id) return;
      clearTimeout(timer);
      ws.removeEventListener('message', onMsg);
      if (m.error) reject(new Error(JSON.stringify(m.error)));
      else resolve(m.result);
    };
    ws.addEventListener('message', onMsg);
    ws.send(JSON.stringify({ id, method, params }));
  });
}

async function evalJs(expression) {
  const r = await rpc('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) {
    throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text || 'Eval error');
  }
  return r.result?.value;
}

const takeShots = !process.argv.includes('--no-shots');
const shotsDir = path.join(root, 'docs', 'images', 'e2e');
if (takeShots) fs.mkdirSync(shotsDir, { recursive: true });

async function capture(name) {
  if (!takeShots) return;
  try {
    await new Promise((r) => setTimeout(r, 250));
    const res = await rpc('Page.captureScreenshot', { format: 'png' }, 10000);
    const file = path.join(shotsDir, name);
    fs.writeFileSync(file, Buffer.from(res.data, 'base64'));
    console.log(`  SHOT -> ${path.relative(root, file)}`);
  } catch (err) {
    console.log(`  SHOT_SKIP (${name}): ${err.message}`);
  }
}

async function openTab(label) {
  await evalJs(`(() => {
    const btn = [...document.querySelectorAll('#agy-prism-studio .ps-tab')].find(t => t.textContent.trim() === ${JSON.stringify(label)});
    if (btn) btn.click();
    return Boolean(btn);
  })()`);
}

await rpc('Runtime.enable');

// Ensure latest payload is mounted
await evalJs(payload);

const savedCfg = await evalJs('JSON.parse(JSON.stringify(window.__AGY_PRISM__.getConfig()))');
const results = [];
async function step(name, fn) {
  const t0 = performance.now();
  try {
    await fn();
    results.push({ name, ok: true, ms: Math.round(performance.now() - t0) });
    console.log(`PASS ${name} (${Math.round(performance.now() - t0)}ms)`);
  } catch (err) {
    results.push({ name, ok: false, err: err.message });
    console.log(`FAIL ${name}: ${err.message}`);
  }
}

try {
  await step('T1 DOM mount, sidebar trigger & CSS guards', async () => {
    const s = await evalJs(`(() => {
      const st = document.getElementById('agy-prism-active-style');
      const txt = st ? st.textContent : '';
      return {
        themeActive: Boolean(st),
        hasCount: (txt.match(/:has\\(/g) || []).length,
        liveBlur: /backdrop-filter\\s*:\\s*(?!none\\b)[^;]*blur\\(/i.test(txt),
        shellFound: Boolean(document.querySelector('.agy-shell')),
        composerFound: Boolean(document.querySelector('.surface-composer, div.relative.flex.flex-col.rounded-lg.border')),
        sidebarTrigger: Boolean(document.getElementById('agy-prism-sidebar-btn'))
      };
    })()`);
    assert.equal(s.themeActive, true);
    assert.equal(s.hasCount, 0);
    assert.equal(s.liveBlur, false);
    assert.equal(s.shellFound, true);
    assert.equal(s.composerFound, true);
    assert.equal(s.sidebarTrigger, true);
  });

  await step('T2 Sidebar button opens Command Center 3.0 with 9 tabs', async () => {
    const out = await evalJs(`(() => {
      const old = document.getElementById('agy-prism-studio-backdrop');
      if (old) old.remove();
      document.getElementById('agy-prism-sidebar-btn').click();
      const modal = document.getElementById('agy-prism-studio');
      const tabs = [...document.querySelectorAll('#agy-prism-studio .ps-tab')].map(t => t.textContent.trim());
      return { open: Boolean(modal), ariaModal: modal?.getAttribute('aria-modal'), tabs };
    })()`);
    assert.equal(out.open, true);
    assert.equal(out.ariaModal, 'true');
    assert.deepEqual(out.tabs, [
      'Dashboard', 'Themes', 'Profiles', 'Color & Glass',
      'Wallpaper', 'Companions', 'Automation', 'Performance', 'System'
    ]);
    await capture('01-dashboard.png');
  });

  await step('T3 Click through all 9 tabs with aria-selected state', async () => {
    const checked = await evalJs(`(async () => {
      const tabs = [...document.querySelectorAll('#agy-prism-studio .ps-tab')];
      const names = tabs.map(t => t.textContent.trim());
      const results = [];
      for (const name of names) {
        const btn = [...document.querySelectorAll('#agy-prism-studio .ps-tab')].find(t => t.textContent.trim() === name);
        btn.click();
        await new Promise(r => setTimeout(r, 40));
        const activeBtn = [...document.querySelectorAll('#agy-prism-studio .ps-tab')].find(t => t.getAttribute('aria-selected') === 'true');
        const bodyLen = (document.querySelector('#agy-prism-studio .ps-body')?.children.length || 0);
        results.push({ name, selected: activeBtn?.textContent.trim(), bodyLen });
      }
      return results;
    })()`);
    assert.equal(checked.length, 9);
    for (const c of checked) {
      assert.equal(c.selected, c.name);
      assert.ok(c.bodyLen >= 1, `Tab ${c.name} rendered empty body`);
    }
  });

  await step('T4 Theme switching updates live CSS variable', async () => {
    const r = await evalJs(`(() => {
      window.__AGY_PRISM__.updateConfig({ theme: 'Prism Aurora', accentOverride: '', followModel: false });
      const aurora = getComputedStyle(document.documentElement).getPropertyValue('--prism-primary').trim();
      window.__AGY_PRISM__.updateConfig({ theme: 'Prism Frost', accentOverride: '', followModel: false });
      const frost = getComputedStyle(document.documentElement).getPropertyValue('--prism-primary').trim();
      return { aurora, frost };
    })()`);
    assert.equal(r.aurora, '#2dd4bf');
    assert.equal(r.frost, '#0284c7');
    await openTab('Themes');
    await capture('02-theme-frost.png');
  });

  await step('T5 Visual Profiles & ECO/QUALITY performance caps', async () => {
    const r = await evalJs(`(() => {
      window.__AGY_PRISM__.applyProfile('crimson-gaming');
      const g = window.__AGY_PRISM__.getConfig();
      const gCaps = window.__AGY_PRISM__.getEffectiveCaps();
      window.__AGY_PRISM__.applyProfile('obsidian-focus');
      const f = window.__AGY_PRISM__.getConfig();
      const fCaps = window.__AGY_PRISM__.getEffectiveCaps();
      return {
        gAccent: g.accentOverride, gMode: gCaps.mode,
        fMode: fCaps.mode, fParallax: fCaps.parallax, fAutoplay: fCaps.allowVideoAutoplay, fTheme: f.theme
      };
    })()`);
    assert.equal(r.gAccent, '#e11d48');
    assert.equal(r.gMode, 'quality');
    assert.equal(r.fMode, 'eco');
    assert.equal(r.fParallax, false);
    assert.equal(r.fAutoplay, false);
    assert.equal(r.fTheme, 'Prism Obsidian');
    await openTab('Profiles');
    await capture('03-profiles.png');
  });

  await step('T6 Undo / Redo reverts and re-applies live config', async () => {
    const r = await evalJs(`(() => {
      const before = window.__AGY_PRISM__.getConfig().activeProfile;
      const didUndo = window.__AGY_PRISM__.undo();
      const afterUndo = window.__AGY_PRISM__.getConfig().activeProfile;
      const didRedo = window.__AGY_PRISM__.redo();
      const afterRedo = window.__AGY_PRISM__.getConfig().activeProfile;
      return { before, didUndo, afterUndo, didRedo, afterRedo };
    })()`);
    assert.equal(r.before, 'obsidian-focus');
    assert.equal(r.didUndo, true);
    assert.equal(r.afterUndo, 'crimson-gaming');
    assert.equal(r.didRedo, true);
    assert.equal(r.afterRedo, 'obsidian-focus');
  });

  await step('T7 Broken video URL falls back to gradient (never black)', async () => {
    const r = await evalJs(`(async () => {
      window.__AGY_PRISM__.updateConfig({
        wallpaperMode: 'video',
        customVideo: 'http://127.0.0.1:47921/user-media/nonexistent-e2e-test.mp4',
        performanceMode: 'balanced'
      });
      await new Promise(r => setTimeout(r, 450));
      const bg = document.getElementById('agy-prism-bg-layer');
      return {
        hasBgImage: Boolean(bg && bg.style.backgroundImage && bg.style.backgroundImage !== 'none'),
        vidStillPresent: Boolean(bg && bg.querySelector('video'))
      };
    })()`);
    assert.equal(r.hasBgImage, true);
    assert.equal(r.vidStillPresent, false);
    await openTab('Wallpaper');
    await capture('04-video-fallback.png');
  });

  await step('T8 Companion enable, FSM preview, and clean destroy', async () => {
    const r = await evalJs(`(() => {
      window.__AGY_PRISM__.updateConfig({ companion: { enabled: true, id: 'mochi-cat', scale: 1.1, opacity: 0.9 } });
      return Boolean(document.getElementById('agy-prism-companion'));
    })()`);
    assert.equal(r, true);
    await openTab('Companions');
    await capture('05-companion-mochi.png');
    const existsOff = await evalJs(`(() => {
      window.__AGY_PRISM__.updateConfig({ companion: { enabled: false, id: 'mochi-cat' } });
      return Boolean(document.getElementById('agy-prism-companion'));
    })()`);
    assert.equal(existsOff, false);
  });

  await step('T9 Automation rule evaluation records execution history', async () => {
    const r = await evalJs(`(() => {
      window.__AGY_PRISM__.updateConfig({
        intelligenceEnabled: true,
        automationRules: [{
          id: 'e2e-rule',
          name: 'E2E Test Rule',
          enabled: true,
          priority: 50,
          trigger: 'manual',
          conditions: { timeWindow: [0, 24] },
          action: { type: 'setProfile', value: 'aurora-creative' }
        }]
      });
      const actions = window.__AGY_PRISM__.evaluateAutomation('manual');
      const hist = window.__AGY_PRISM__.getAutomationHistory();
      return { count: actions.length, ruleId: actions[0]?.ruleId, profile: window.__AGY_PRISM__.getConfig().activeProfile, histLen: hist.length };
    })()`);
    assert.equal(r.count, 1);
    assert.equal(r.ruleId, 'e2e-rule');
    assert.equal(r.profile, 'aurora-creative');
    assert.ok(r.histLen >= 1);
    await openTab('Automation');
    await capture('06-automation.png');
  });

  await step('T10 Package validator rejects code & traversal', async () => {
    const r = await evalJs(`(() => ({
      badCode: window.__AGY_PRISM__.importPackage({ name: 'x', type: 'theme', version: '1.0.0', script: 'alert(1)', payload: {} }),
      badTrav: window.__AGY_PRISM__.importPackage({ name: 'y', type: 'wallpaper', version: '1.0.0', payload: { customImage: '../etc/passwd' } }),
      good: window.__AGY_PRISM__.importPackage({ name: 'E2E Profile', type: 'profile', version: '1.0.0', payload: { glowStrength: 0.5 } })
    }))()`);
    assert.equal(r.badCode.ok, false);
    assert.equal(r.badTrav.ok, false);
    assert.equal(r.good.ok, true);
  });

  await step('T11 Close Studio via Escape key', async () => {
    const openAfter = await evalJs(`(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      return Boolean(document.getElementById('agy-prism-studio-backdrop'));
    })()`);
    assert.equal(openAfter, false);
  });

  await step('T12 Zero uncaught runtime exceptions', async () => {
    assert.deepEqual(errors, []);
  });
} finally {
  // Restore user's exact previous config
  await evalJs(`(() => {
    const c = document.getElementById('agy-prism-studio-backdrop');
    if (c) c.remove();
    window.__AGY_PRISM__.updateConfig(${JSON.stringify(savedCfg)}, true);
    return true;
  })()`);
  ws.close();
}

const passed = results.filter((r) => r.ok).length;
console.log(`\nSUMMARY: ${passed}/${results.length} passed`);
process.exit(passed === results.length ? 0 : 1);
