import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const themesRaw = fs.readFileSync(path.join(root, 'themes', 'themes.json'), 'utf8');
const themes = JSON.parse(themesRaw);
const colorMath = fs.readFileSync(path.join(root, 'engine', 'color-math.js'), 'utf8');
const profiles = fs.readFileSync(path.join(root, 'engine', 'profiles.js'), 'utf8');
const intelligence = fs.readFileSync(path.join(root, 'engine', 'intelligence.js'), 'utf8');
const companions = fs.readFileSync(path.join(root, 'engine', 'companions.js'), 'utf8');
const studio = fs.readFileSync(path.join(root, 'engine', 'studio.js'), 'utf8');
const core = fs.readFileSync(path.join(root, 'engine', 'core.js'), 'utf8');

const buildVer = `prism-js-${Math.floor(Date.now() / 1000)}`;
const corePatched = core
  .replace('/*__THEMES_PLACEHOLDER__*/{}', JSON.stringify(themes))
  .replace('/*__BUILD_VER_PLACEHOLDER__*/"dev"', JSON.stringify(buildVer));

const bundle = `// AGY Prism Theme 3.0 payload (${buildVer})\n${colorMath}\n${profiles}\n${intelligence}\n${companions}\n${studio}\n${corePatched}\n`;

const hasCount = (bundle.match(/:has\(/g) || []).length;
const liveBlur = bundle
  .split(/\r?\n/)
  .filter((l) => /backdrop-filter:/i.test(l) && /blur\(/i.test(l) && !/none/i.test(l)).length;

if (hasCount > 0) throw new Error(`Build guard failed: found ${hasCount} :has() selector(s)`);
if (liveBlur > 0) throw new Error(`Build guard failed: found ${liveBlur} live backdrop-filter blur rule(s)`);

const distDir = path.join(root, 'dist');
fs.mkdirSync(distDir, { recursive: true });
const payloadPath = path.join(distDir, 'theme-payload.js');
fs.writeFileSync(payloadPath, bundle, 'utf8');

const logoSvg = fs.readFileSync(path.join(root, 'plugin', 'assets', 'prism-logo.svg'), 'utf8');
const faviconUri = `data:image/svg+xml;base64,${Buffer.from(logoSvg).toString('base64')}`;

const safeBundle = bundle.replace(/<\/script/gi, '<\\/script');
const html = `<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <link rel="icon" type="image/svg+xml" href="${faviconUri}" />
  <title>AGY Prism Studio 3.0 — Menu Tùy Chỉnh</title>
  <style>
    :root { --background: #0d111c; --foreground: #f1f5f9; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: var(--prism-ui-text, #f1f5f9);
      background: #0d111c;
    }
    .agy-shell {
      display: grid;
      grid-template-columns: 240px 1fr;
      min-height: 100vh;
    }
    aside {
      padding: 16px 12px;
      border-right: 1px solid var(--prism-border, rgba(148, 163, 184, 0.16));
      background: rgba(9, 13, 22, 0.42);
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .brand { font-size: 14px; font-weight: 700; padding: 6px 10px 12px; letter-spacing: 0.02em; }
    .nav-item {
      padding: 8px 10px;
      border-radius: 8px;
      font-size: 13px;
      color: var(--prism-ui-muted, #94a3b8);
    }
    main {
      padding: 28px 36px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 20px;
    }
    .hero { display: flex; flex-direction: column; gap: 12px; max-width: 720px; }
    .hero h1 { margin: 0; font-size: 26px; letter-spacing: -0.02em; }
    .hero p { margin: 0; font-size: 14px; color: var(--prism-ui-muted, #94a3b8); line-height: 1.5; }
    [data-testid="agent-response"] { padding: 16px 18px; max-width: 720px; font-size: 13.5px; line-height: 1.6; }
    .surface-composer {
      max-width: 720px;
      width: 100%;
      padding: 14px 16px;
      border-radius: 12px;
      border: 1px solid var(--prism-border, rgba(148, 163, 184, 0.24));
      background: var(--prism-card-bg, rgba(15, 21, 35, 0.72));
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .composer-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
    .pill {
      padding: 5px 10px;
      border-radius: 999px;
      font-size: 12px;
      border: 1px solid var(--prism-border, rgba(148, 163, 184, 0.24));
      background: transparent;
      color: inherit;
      cursor: pointer;
    }
    .open-btn {
      align-self: flex-start;
      padding: 9px 14px;
      border-radius: 10px;
      border: 1px solid var(--prism-primary, #818cf8);
      background: var(--prism-primary, #818cf8);
      color: #0b0f19;
      font-weight: 700;
      font-size: 13px;
      cursor: pointer;
    }
    @media (max-width: 720px) {
      .agy-shell { grid-template-columns: 1fr; }
      aside { border-right: none; border-bottom: 1px solid var(--prism-border, rgba(148, 163, 184, 0.16)); }
    }
  </style>
</head>
<body>
  <div class="agy-shell">
    <aside aria-label="Antigravity Sidebar">
      <div class="brand">Antigravity • AGY Prism</div>
      <div class="nav-item">New Chat</div>
      <div class="nav-item">Workspaces</div>
      <div class="nav-item">Extensions</div>
    </aside>
    <main>
      <div class="hero">
        <h1>AGY Prism Studio 2.0 — Menu Tùy Chỉnh</h1>
        <p>Thử trực tiếp 7 preset màu, HEX/RGB/HSL live accent, glow/glass/dimming, wallpaper motion, companion sprite (mặc định OFF), Undo/Redo và Import/Export JSON. Phím tắt: <strong>Ctrl+Shift+T</strong>.</p>
        <button class="open-btn" type="button" id="reopen-studio">Mở Menu Tùy Chỉnh</button>
        <div data-testid="agent-response">
          <strong>Live Preview Card:</strong> Mọi thay đổi trong Studio sẽ áp dụng ngay lên giao diện này và tự lưu vào <code>localStorage</code>. Bấm tab <strong>System → Copy Config JSON</strong> để xuất cấu hình.
        </div>
      </div>
      <div class="surface-composer" tabindex="0">
        <div style="font-size:13px;opacity:.85;">Composer focus ring preview — bấm vào khung này để xem hiệu ứng glow.</div>
        <div class="composer-row">
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="pill" data-testid="project-selector-trigger">agy-prism-theme</button>
            <button type="button" class="pill" data-testid="branch-pill-trigger">main</button>
            <button type="button" class="pill" data-testid="model-selector">Gemini Helium</button>
          </div>
          <span style="font-size:11.5px;opacity:.7;">WCAG Contrast Guard ≥ 4.5:1</span>
        </div>
      </div>
    </main>
  </div>
  <script>${safeBundle}</script>
  <script>
    document.getElementById('reopen-studio').addEventListener('click', () => {
      window.__AGY_PRISM__ && window.__AGY_PRISM__.openStudio();
    });
    window.addEventListener('DOMContentLoaded', () => {
      setTimeout(() => { window.__AGY_PRISM__ && window.__AGY_PRISM__.openStudio(); }, 80);
    });
  </script>
</body>
</html>
`;

const menuPath = path.join(distDir, 'studio-menu.html');
fs.writeFileSync(menuPath, html, 'utf8');

const sidecarDistDir = path.join(root, 'plugin', 'sidecars', 'prism-studio', 'dist');
fs.mkdirSync(sidecarDistDir, { recursive: true });
fs.writeFileSync(path.join(sidecarDistDir, 'theme-payload.js'), bundle, 'utf8');
fs.writeFileSync(path.join(sidecarDistDir, 'studio-menu.html'), html, 'utf8');

console.log(`PASS build-payload: ${bundle.length} bytes, ${Object.keys(themes).length} themes (:has=${hasCount}, liveBlur=${liveBlur})`);
console.log(`Wrote ${payloadPath}`);
console.log(`Wrote ${menuPath}`);
console.log(`Synced sidecar dist -> ${sidecarDistDir}`);
