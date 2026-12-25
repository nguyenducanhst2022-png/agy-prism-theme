import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.ANTIGRAVITY_SIDECAR_WEB_PORT || 0);
const htmlPath = path.join(__dirname, 'dist', 'studio-menu.html');
const payloadPath = path.join(__dirname, 'dist', 'theme-payload.js');

function isLoopbackHost(host) {
  if (!host) return false;
  const h = String(host).trim().toLowerCase();
  const bare = h.startsWith('[') ? h.slice(1).split(']')[0] : h.split(':')[0];
  return bare === '127.0.0.1' || bare === 'localhost' || bare === '::1';
}

function getPortFile() {
  const candidates = [];
  if (process.platform === 'win32') {
    const base = process.env.APPDATA || '';
    candidates.push(path.join(base, 'antigravity', 'DevToolsActivePort'));
    candidates.push(path.join(base, 'Antigravity', 'DevToolsActivePort'));
  } else if (process.platform === 'darwin') {
    const sup = path.join(process.env.HOME || '', 'Library', 'Application Support');
    candidates.push(path.join(sup, 'antigravity', 'DevToolsActivePort'));
    candidates.push(path.join(sup, 'Antigravity', 'DevToolsActivePort'));
  } else {
    const xdg = process.env.XDG_CONFIG_HOME || path.join(process.env.HOME || '', '.config');
    candidates.push(path.join(xdg, 'antigravity', 'DevToolsActivePort'));
    candidates.push(path.join(xdg, 'Antigravity', 'DevToolsActivePort'));
  }
  return candidates.find((p) => fs.existsSync(p)) || null;
}

async function injectLiveTheme() {
  const portFile = getPortFile();
  if (!portFile || !fs.existsSync(payloadPath)) return 0;
  const cdpPort = Number(fs.readFileSync(portFile, 'utf8').split(/\r?\n/)[0].trim());
  if (!cdpPort || cdpPort <= 0) return 0;
  const res = await fetch(`http://127.0.0.1:${cdpPort}/json`);
  const targets = await res.json();
  const pages = targets.filter((t) => {
    if (t.type !== 'page' || !t.webSocketDebuggerUrl) return false;
    if (/^(devtools|chrome-extension|data):/i.test(t.url || '')) return false;
    return (
      t.url.startsWith('https://127.0.0.1:') ||
      t.url.includes('workbench') ||
      t.url.includes('launchpad') ||
      (t.url.startsWith('http://127.0.0.1:') && (t.title.endsWith('Antigravity') || t.url.includes('project=')))
    );
  });
  const payload = fs.readFileSync(payloadPath, 'utf8');
  let count = 0;
  for (const p of pages) {
    await new Promise((resolve) => {
      const ws = new WebSocket(p.webSocketDebuggerUrl);
      const timer = setTimeout(() => { try { ws.close(); } catch {} resolve(); }, 3000);
      ws.addEventListener('open', () => {
        ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { expression: payload, returnByValue: false } }));
      });
      ws.addEventListener('message', (ev) => {
        try {
          const msg = JSON.parse(String(ev.data));
          if (msg.id === 1) { count++; clearTimeout(timer); ws.close(); resolve(); }
        } catch {}
      });
      ws.addEventListener('error', () => { clearTimeout(timer); resolve(); });
    });
  }
  return count;
}

const server = http.createServer(async (req, res) => {
  if (!isLoopbackHost(req.headers.host)) {
    res.writeHead(403, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Host rejected' }));
    return;
  }
  const url = (req.url || '/').split('?')[0];
  if (req.method === 'GET' && url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, service: 'agy-prism-studio-sidecar' }));
    return;
  }
  if (req.method === 'POST' && url === '/inject') {
    try {
      const n = await injectLiveTheme();
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, injected: n }));
    } catch (e) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: false, error: String(e.message || e) }));
    }
    return;
  }
  if (req.method === 'GET' && (url === '/' || url === '/index.html')) {
    if (!fs.existsSync(htmlPath)) {
      res.writeHead(503, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Run node scripts/build-payload.mjs first.');
      return;
    }
    const html = fs.readFileSync(htmlPath, 'utf8');
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'X-Content-Type-Options': 'nosniff' });
    res.end(html);
    return;
  }
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not found' }));
});

server.listen(port, '127.0.0.1', () => {
  // Best-effort auto-apply theme on Antigravity restart without blocking sidecar UI
  setTimeout(() => { injectLiveTheme().catch(() => {}); }, 2500);
});
