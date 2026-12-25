# Architecture — AGY Prism Theme 2.0

## Layers

1. **Rust Native CLI & Daemon (`src/`)**
   - `paths.rs`: Cross-platform root, config, media port (`47921`), and `DevToolsActivePort` discovery.
   - `config.rs`: Schema v2 config with automatic migration, `.bak` backup, atomic write-rename, and JSONL structured logging.
   - `builder.rs`: Single-pass bundler combining `themes/themes.json` + `engine/color-math.js`, `companions.js`, `studio.js`, `core.js` -> `dist/theme-payload.js`. Enforces zero `:has(` and zero live `backdrop-filter: blur(`.
   - `media.rs`: Loopback-only HTTP server (`127.0.0.1`) supporting `Range 206` video streaming, session token auth (`X-Prism-Token`), magic-byte upload checks, and safe path containment.
   - `ws.rs`: Pure-std RFC 6455 loopback WebSocket client (SHA-1 + masked frames).
   - `cdp.rs`: Strict Antigravity UI target filtering, injection evaluation, `doctor` health checks, and teardown cleanup.
   - `daemon.rs`: Hot-reload file stamp watcher, exponential backoff recovery (2s..16s), CDP binding persistence.
   - `installer.rs`: OS startup adapters (Windows Startup `.cmd`, macOS LaunchAgent plist, Linux `systemd --user` unit).

2. **JavaScript Runtime (`engine/`)**
   - `color-math.js`: Pure HEX/RGB/HSL conversion, relative luminance, WCAG contrast ratio, and ink readability helper (shared with Node unit tests).
   - `companions.js`: Expandable sprite registry, finite-state machine (`idle`, `thinking`, `working`, `done`, `error`), drag-and-drop coordinates, scale/opacity, OFF by default.
   - `studio.js`: Modal Studio 2.0 with Undo/Redo, HEX/RGB/HSL live color editor, custom preset saving, wallpaper parallax/ambient controls, companion controls, and config import/export.
   - `core.js`: Host CSS variable & active AI model accent detection, pre-baked offscreen canvas glass, GIF/Image/Video wallpaper layer, split-browser `evenodd` hole cutout, teardown cleanup.

3. **Official Theme Plugin (`plugin/`)**
   - Standalone JSON + SVG themes compatible with `~/.gemini/config/plugins/`.
