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
   - `profiles.js`: 5 built-in Visual Profiles, `ECO` / `BALANCED` / `QUALITY` performance mode caps, and safe local package manifest validator.
   - `intelligence.js`: Deterministic event-driven `TRIGGER → CONDITION → ACTION` rule engine with priority, conflict resolution, overnight time windows, and bounded execution history.
   - `companions.js`: Expandable sprite registry, finite-state machine (`idle`, `thinking`, `working`, `done`, `error`), drag-and-drop coordinates, scale/opacity, OFF by default.
   - `studio.js`: **Command Center 3.0** modal (`Dashboard`, `Themes`, `Profiles`, `Color & Glass`, `Wallpaper`, `Companions`, `Automation`, `Performance`, `System`) with Undo/Redo, live color editor, validated package import, and full listener cleanup.
   - `core.js`: Unified Prism Core v3 config authority, host CSS variable & active AI model accent detection, pre-baked offscreen canvas glass, native Powertools-style sidebar button, visibility-aware media pause, and teardown cleanup.

3. **Official Theme Plugin (`plugin/`)**
   - Standalone JSON + SVG themes compatible with `~/.gemini/config/plugins/`.
