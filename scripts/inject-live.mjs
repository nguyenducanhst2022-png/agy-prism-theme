import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const payloadPath = path.join(root, 'dist', 'theme-payload.js');
const portFileCandidates = [
  path.join(process.env.APPDATA || '', 'antigravity', 'DevToolsActivePort'),
  path.join(process.env.APPDATA || '', 'Antigravity', 'DevToolsActivePort'),
];

const portFile = portFileCandidates.find((p) => fs.existsSync(p));
if (!portFile) {
  console.error('FAIL: DevToolsActivePort not found');
  process.exit(1);
}

const port = Number(fs.readFileSync(portFile, 'utf8').split(/\r?\n/)[0].trim());
if (!port || port <= 0) {
  console.error(`FAIL: invalid CDP port in ${portFile}`);
  process.exit(1);
}

const payload = fs.readFileSync(payloadPath, 'utf8');
const res = await fetch(`http://127.0.0.1:${port}/json`);
const targets = await res.json();

const pages = targets.filter((t) => {
  if (t.type !== 'page' || !t.webSocketDebuggerUrl) return false;
  if (/^(devtools|chrome-extension|data):/i.test(t.url || '')) return false;
  return (
    t.url.startsWith('https://127.0.0.1:') ||
    t.url.includes('workbench') ||
    t.url.includes('launchpad') ||
    (t.url.startsWith('http://127.0.0.1:') &&
      (t.title === 'Antigravity' || t.title.endsWith('Antigravity') || (t.url.includes('/c/') && t.url.includes('project='))))
  );
});

if (!pages.length) {
  console.log(`WARN: 0 matching Antigravity UI pages on port ${port} (total targets=${targets.length})`);
  for (const t of targets) console.log(`  - [${t.type}] ${t.title} :: ${t.url}`);
  process.exit(2);
}

function cdpEval(wsUrl, expression) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    const timer = setTimeout(() => { try { ws.close(); } catch {} reject(new Error('CDP timeout')); }, 5000);
    ws.addEventListener('open', () => {
      ws.send(JSON.stringify({
        id: 1,
        method: 'Runtime.evaluate',
        params: { expression, returnByValue: true, awaitPromise: true }
      }));
    });
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(String(ev.data));
      if (msg.id !== 1) return;
      clearTimeout(timer);
      ws.close();
      if (msg.error) return reject(new Error(JSON.stringify(msg.error)));
      if (msg.result?.exceptionDetails) return reject(new Error(JSON.stringify(msg.result.exceptionDetails)));
      resolve(msg.result?.result?.value);
    });
    ws.addEventListener('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
  });
}

const openMenu = process.argv.includes('--open-menu');
const injectExpr = openMenu
  ? `${payload}\n;(() => { window.__AGY_PRISM__ && window.__AGY_PRISM__.openStudio(); return true; })()`
  : payload;

const inspectExpr = `(() => {
  const styleEl = document.getElementById('agy-prism-active-style');
  const styleText = styleEl ? styleEl.textContent : '';
  return {
    title: document.title,
    url: location.href,
    themeActive: Boolean(styleEl),
    styleBytes: styleText.length,
    hasCount: (styleText.match(/:has\\(/g) || []).length,
    liveBlur: /backdrop-filter\\s*:\\s*(?!none\\b)[^;]*blur\\(/i.test(styleText),
    shellFound: Boolean(document.querySelector('.agy-shell')),
    composerFound: Boolean(document.querySelector('.surface-composer, div.relative.flex.flex-col.rounded-lg.border')),
    sidebarFound: Boolean(document.querySelector('[data-testid="automations-button"], [data-testid="plugins-button"], [data-testid="agy-management-trigger"], aside, nav[aria-label], [data-testid="sidebar"]')),
    studioTriggerFound: Boolean(document.getElementById('agy-prism-sidebar-btn')),
    studioModalOpen: Boolean(document.getElementById('agy-prism-studio')),
    companionActive: Boolean(document.getElementById('agy-prism-companion'))
  };
})()`;

for (const p of pages) {
  await cdpEval(p.webSocketDebuggerUrl, injectExpr);
  const info = await cdpEval(p.webSocketDebuggerUrl, inspectExpr);
  console.log(`PASS injected -> ${p.title}`);
  console.log(JSON.stringify(info, null, 2));
}
