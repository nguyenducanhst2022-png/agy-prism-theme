import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.ANTIGRAVITY_SIDECAR_WEB_PORT || 0);
const mediaPort = Number(process.env.AGY_PRISM_MEDIA_PORT || 47921);
const htmlPath = path.join(__dirname, 'dist', 'studio-menu.html');
const payloadPath = path.join(__dirname, 'dist', 'theme-payload.js');
const mediaRoot = path.join(__dirname, 'user-media');
const mediaToken = crypto.randomBytes(16).toString('hex');

const MAX_SVG_BYTES = 512 * 1024;
const MAX_IMAGE_BYTES = 16 * 1024 * 1024;
const MAX_VIDEO_BYTES = 64 * 1024 * 1024;

const MIME = {
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml'
};

function isLoopbackHost(host) {
  if (!host) return false;
  const h = String(host).trim().toLowerCase();
  const bare = h.startsWith('[') ? h.slice(1).split(']')[0] : h.split(':')[0];
  return bare === '127.0.0.1' || bare === 'localhost' || bare === '::1';
}

function isAllowedOrigin(origin) {
  if (!origin) return true;
  const low = String(origin).trim().toLowerCase();
  return (
    low.startsWith('http://127.0.0.1:') ||
    low.startsWith('https://127.0.0.1:') ||
    low.startsWith('http://localhost:') ||
    low.startsWith('https://localhost:') ||
    low === 'http://127.0.0.1' ||
    low === 'https://127.0.0.1' ||
    low === 'http://localhost' ||
    low === 'https://localhost' ||
    low.startsWith('vscode-file://')
  );
}

function safeJoin(base, rel) {
  let decoded;
  try { decoded = decodeURIComponent(rel); } catch { return null; }
  if (!decoded || decoded.includes('\0') || decoded.includes('..') || decoded.includes('\\') || decoded.startsWith('/') || decoded.includes(':')) {
    return null;
  }
  const full = path.resolve(base, decoded);
  const resolvedBase = path.resolve(base);
  if (!full.startsWith(resolvedBase + path.sep)) return null;
  try {
    const stat = fs.statSync(full);
    return stat.isFile() ? full : null;
  } catch {
    return null;
  }
}

function constantTimeEq(a, b) {
  const ab = Buffer.from(String(a || ''));
  const bb = Buffer.from(String(b || ''));
  if (ab.length !== bb.length) return false;
  return crypto.timingSafeEqual(ab, bb);
}

function validateUpload(ext, buf) {
  if (ext === 'png') {
    if (buf.length > MAX_IMAGE_BYTES) return 'PNG exceeds 16 MB';
    if (!buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'Invalid PNG magic bytes';
    return null;
  }
  if (ext === 'jpg' || ext === 'jpeg') {
    if (buf.length > MAX_IMAGE_BYTES) return 'JPEG exceeds 16 MB';
    if (!(buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff)) return 'Invalid JPEG magic bytes';
    return null;
  }
  if (ext === 'gif') {
    if (buf.length > MAX_IMAGE_BYTES) return 'GIF exceeds 16 MB';
    const sig = buf.subarray(0, 6).toString('ascii');
    if (sig !== 'GIF87a' && sig !== 'GIF89a') return 'Invalid GIF magic bytes';
    return null;
  }
  if (ext === 'webp') {
    if (buf.length > MAX_IMAGE_BYTES) return 'WebP exceeds 16 MB';
    if (buf.length < 12 || buf.subarray(0, 4).toString('ascii') !== 'RIFF' || buf.subarray(8, 12).toString('ascii') !== 'WEBP') return 'Invalid WebP magic bytes';
    return null;
  }
  if (ext === 'svg') {
    if (buf.length > MAX_SVG_BYTES) return 'SVG exceeds 512 KB';
    const low = buf.toString('utf8').toLowerCase();
    const bad = ['<script', '<!doctype', 'javascript:', '<foreignobject', '<iframe', '<embed', '<object', 'data:text/html', 'onload=', 'onerror=', 'onclick=', 'onmouseover=', 'onanimationstart='];
    if (!low.includes('<svg') || bad.some((p) => low.includes(p))) return 'Unsafe or invalid SVG content';
    return null;
  }
  if (ext === 'mp4') {
    if (buf.length > MAX_VIDEO_BYTES) return 'MP4 exceeds 64 MB';
    if (buf.length < 12 || buf.subarray(4, 8).toString('ascii') !== 'ftyp') return 'Invalid MP4 signature';
    return null;
  }
  if (ext === 'webm') {
    if (buf.length > MAX_VIDEO_BYTES) return 'WebM exceeds 64 MB';
    if (!buf.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]))) return 'Invalid WebM signature';
    return null;
  }
  return 'Unsupported media extension';
}

function sanitizeFilename(name) {
  const base = String(name || 'media').split(/[\\/]/).pop() || 'media';
  const cleaned = base.toLowerCase().replace(/[^a-z0-9.-]/g, '-').replace(/^[.-]+|[.-]+$/g, '');
  return cleaned || 'media.bin';
}

function corsHeaders(origin) {
  const allow = origin && isAllowedOrigin(origin) ? origin.trim() : `http://127.0.0.1:${mediaPort}`;
  return {
    'X-Content-Type-Options': 'nosniff',
    'Access-Control-Allow-Origin': allow,
    'Access-Control-Allow-Headers': 'Content-Type, X-Prism-Token',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'
  };
}

function sendJson(res, status, origin, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, { 'Content-Type': 'application/json', ...corsHeaders(origin), 'Content-Length': Buffer.byteLength(body) });
  res.end(body);
}

function readJsonBody(req, maxBytes) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size > maxBytes) { reject(new Error('Payload too large')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))); }
      catch { reject(new Error('Invalid JSON')); }
    });
    req.on('error', reject);
  });
}

let activeMediaBase = null;

function startMediaServer() {
  fs.mkdirSync(mediaRoot, { recursive: true });
  const ms = http.createServer(async (req, res) => {
    const origin = req.headers.origin;
    if (!isLoopbackHost(req.headers.host)) return sendJson(res, 403, origin, { error: 'Host rejected' });
    if (!isAllowedOrigin(origin)) return sendJson(res, 403, origin, { error: 'Origin rejected' });
    if (req.method === 'OPTIONS') { res.writeHead(204, corsHeaders(origin)); res.end(); return; }

    const url = (req.url || '/').split('?')[0];
    if (req.method === 'GET' && url === '/health') {
      return sendJson(res, 200, origin, { ok: true, service: 'agy-prism-media-sidecar', authRequired: true });
    }
    if (req.method === 'GET' && url === '/media-list') {
      const images = [], videos = [];
      try {
        for (const fname of fs.readdirSync(mediaRoot)) {
          if (fname.startsWith('.')) continue;
          const full = path.join(mediaRoot, fname);
          if (!fs.statSync(full).isFile()) continue;
          const ext = path.extname(fname).toLowerCase();
          const item = { name: fname, url: `user-media/${fname}` };
          if (ext === '.mp4' || ext === '.webm') videos.push(item);
          else if (MIME[ext]) images.push(item);
        }
      } catch {}
      return sendJson(res, 200, origin, { images, videos });
    }
    if (req.method === 'GET' && url.startsWith('/user-media/')) {
      const file = safeJoin(mediaRoot, url.slice('/user-media/'.length));
      if (!file) return sendJson(res, 404, origin, { error: 'File not found' });
      const stat = fs.statSync(file);
      const mime = MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
      const range = req.headers.range;
      if (range && range.startsWith('bytes=')) {
        const [a, b] = range.slice(6).split('-');
        const start = Math.max(0, Number(a) || 0);
        const end = Math.min(stat.size - 1, b ? Number(b) : stat.size - 1);
        if (start <= end && start < stat.size) {
          res.writeHead(206, {
            ...corsHeaders(origin),
            'Content-Type': mime,
            'Accept-Ranges': 'bytes',
            'Content-Range': `bytes ${start}-${end}/${stat.size}`,
            'Content-Length': end - start + 1,
            'Cache-Control': 'public, max-age=86400'
          });
          fs.createReadStream(file, { start, end }).pipe(res);
          return;
        }
      }
      res.writeHead(200, {
        ...corsHeaders(origin),
        'Content-Type': mime,
        'Accept-Ranges': 'bytes',
        'Content-Length': stat.size,
        'Cache-Control': 'public, max-age=86400'
      });
      fs.createReadStream(file).pipe(res);
      return;
    }
    if (req.method === 'POST' && (url === '/upload' || url === '/delete-media')) {
      if (!constantTimeEq(req.headers['x-prism-token'], mediaToken)) {
        return sendJson(res, 401, origin, { error: 'Invalid X-Prism-Token' });
      }
      let payload;
      try { payload = await readJsonBody(req, MAX_VIDEO_BYTES * 2); }
      catch (e) { return sendJson(res, e.message === 'Payload too large' ? 413 : 400, origin, { error: e.message }); }
      if (url === '/delete-media') {
        const rel = String(payload?.url || '');
        if (rel.startsWith('user-media/')) {
          const file = safeJoin(mediaRoot, rel.slice('user-media/'.length));
          if (file) { fs.unlinkSync(file); return sendJson(res, 200, origin, { ok: true }); }
        }
        return sendJson(res, 404, origin, { error: 'Media not found' });
      }
      const name = sanitizeFilename(payload?.name);
      const ext = name.includes('.') ? name.split('.').pop().toLowerCase() : '';
      const dataUrl = String(payload?.dataUrl || '');
      const idx = dataUrl.indexOf(';base64,');
      if (idx < 0) return sendJson(res, 400, origin, { error: 'Expected base64 dataUrl' });
      const buf = Buffer.from(dataUrl.slice(idx + 8).trim(), 'base64');
      const err = validateUpload(ext, buf);
      if (err) return sendJson(res, 415, origin, { error: err });
      const fname = `${Math.floor(Date.now() / 1000)}-${name}`;
      fs.writeFileSync(path.join(mediaRoot, fname), buf);
      return sendJson(res, 200, origin, { ok: true, url: `user-media/${fname}`, name: fname });
    }
    return sendJson(res, 404, origin, { error: 'Route not found' });
  });

  ms.on('error', () => {
    // Port already in use (e.g. native Rust daemon running) — leave existing server untouched.
    activeMediaBase = `http://127.0.0.1:${mediaPort}`;
  });
  ms.listen(mediaPort, '127.0.0.1', () => {
    const addr = ms.address();
    if (addr && typeof addr === 'object') activeMediaBase = `http://127.0.0.1:${addr.port}`;
  });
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
  const script = `window.__AGY_PRISM_MEDIA_BASE__ = ${JSON.stringify(activeMediaBase || `http://127.0.0.1:${mediaPort}`)};\nwindow.__AGY_PRISM_MEDIA_TOKEN__ = ${JSON.stringify(mediaToken)};\n${payload}`;
  let count = 0;
  for (const p of pages) {
    await new Promise((resolve) => {
      const ws = new WebSocket(p.webSocketDebuggerUrl);
      const timer = setTimeout(() => { try { ws.close(); } catch {} resolve(); }, 3000);
      ws.addEventListener('open', () => {
        ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { expression: script, returnByValue: false } }));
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
    res.end(JSON.stringify({ ok: true, service: 'agy-prism-studio-sidecar', mediaBase: activeMediaBase }));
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
    let html = fs.readFileSync(htmlPath, 'utf8');
    const bootstrap = `<script>window.__AGY_PRISM_MEDIA_BASE__=${JSON.stringify(activeMediaBase || `http://127.0.0.1:${mediaPort}`)};window.__AGY_PRISM_MEDIA_TOKEN__=${JSON.stringify(mediaToken)};</script>`;
    html = html.replace('</head>', `${bootstrap}</head>`);
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'X-Content-Type-Options': 'nosniff' });
    res.end(html);
    return;
  }
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not found' }));
});

startMediaServer();
server.listen(port, '127.0.0.1', () => {
  // Best-effort auto-apply theme + media server credentials on Antigravity restart
  setTimeout(() => { injectLiveTheme().catch(() => {}); }, 2500);
});
