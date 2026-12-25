# Changelog

## 3.0.0
- Added `engine/profiles.js`: 5 built-in portable Visual Profiles (`Obsidian Focus`, `Aurora Creative`, `Frost Minimal`, `Crimson Gaming`, `Sakura Calm`), `ECO` / `BALANCED` / `QUALITY` performance mode caps, and code-free local package manifest validator.
- Added `engine/intelligence.js`: deterministic event-driven `TRIGGER → CONDITION → ACTION` automation engine (priority sorting, conflict resolution, overnight time windows, bounded history, zero polling, never reads prompts).
- Upgraded `engine/core.js` to unified config schema v3 (backward-compatible migration from `agy_prism_config_v2`).
- Upgraded `engine/studio.js` to **AGY Prism Command Center 3.0** (`Dashboard`, `Themes`, `Profiles`, `Color & Glass`, `Wallpaper`, `Companions`, `Automation`, `Performance`, `System` with validated package import).
- Added native Powertools-style **Prism Studio** sidebar button matching Antigravity 2.0's live DOM (`[data-testid="automations-button"]` / `[data-testid="plugins-button"]`).
- Added JS-only payload builder (`scripts/build-payload.mjs`) and live CDP injector (`scripts/inject-live.mjs`).
- Upgraded `src/config.rs`, `src/builder.rs`, `src/main.rs`, and `Cargo.toml` to `3.0.0` / schema v3.

## 2.0.0
- Added `engine/color-math.js` (HEX/RGB/HSL conversion, WCAG contrast ratio, automatic readable ink guard).
- Hardened `src/media.rs`: per-daemon OS-CSPRNG `X-Prism-Token` auth, `Host` header DNS-rebinding guard, loopback `Origin` check (rejecting `null`), percent-decoded traversal guard, extension + magic-byte validation, hardened SVG sanitization, file size limits, bounded body reads, socket timeouts.
- Hardened `src/ws.rs`: reject non-loopback WebSocket hosts, verify `Sec-WebSocket-Accept`, enforce `16 MB` frame payload limit, resolve `localhost` cleanly.
- Hardened `src/daemon.rs` and `src/installer.rs`: duplicate daemon PID guard, `PidGuard` cleanup on exit, explicit `STARTING`/`RUNNING`/`FAILED` state logs, escaped LaunchAgent plist & quoted systemd `ExecStart`.
- Hardened JS engine: `core.js` `sanitizeConfig()` range/type validation & CSS `url()` escaping, `studio.js` `closeStudio()` Escape listener cleanup & focus/ARIA attributes, `companions.js` pause polling completely when hidden.
- Synced `Cargo.toml` version to `2.0.0` (`main.rs` uses `env!("CARGO_PKG_VERSION")`).
- Added config schema v2 migration, automatic `.bak` backup, and `agy-prism restore`.
- Added structured JSONL logging, exponential backoff daemon recovery, `doctor --json`, `verify-install`, and `export-diag`.
- Upgraded Studio 2.0: Undo/Redo, HEX/RGB/HSL live color editor, custom preset saving, JSON import/export, parallax/ambient/FPS controls, companion scale/opacity/reset position.
- Upgraded Companion System 2.0: expandable `register()` API, finite-state machine, drag-and-drop position persistence, OFF by default.
- Added GIF support, parallax (rAF + FPS cap), ambient gradient motion, and visibility pause/resume.
- Added Node.js unit test suite (`tests/engine.test.mjs`) and expanded Rust integration/security tests (`tests/integration.rs`).

## 1.0.0
- Initial release with 7 presets, Studio modal, 6 companions/pixel sprites (OFF by default), Rust CLI/daemon/media server, and official `plugin/` bundle.
