# AGENTS.md — AGY Prism 3.0

## Architecture & Ownership
- `src/` — Rust CLI, daemon, media server, CDP, WebSocket, installer (config schema v3).
- `engine/` — Zero-dependency JS runtime (`color-math.js`, `profiles.js`, `intelligence.js`, `companions.js`, `studio.js`, `core.js`).
- `scripts/` — `build-payload.mjs` (JS bundler + standalone menu), `inject-live.mjs` (loopback CDP injector), OS installers.
- `plugin/` — Official zero-daemon Antigravity theme plugin (`~/.gemini/config/plugins/agy-prism-themes`).
- `tests/` — `engine.test.mjs` (Node unit & invariant tests), `integration.rs` (Rust integration & security tests).

## Non-Negotiable Rules
1. Zero `:has(` selectors and zero live `backdrop-filter: blur(` rules anywhere in `engine/` or built payloads.
2. Companions are **OFF by default** and pause polling when `document.hidden`.
3. Never read private prompts or conversations for theme/companion/automation decisions.
4. No executable code in imported packages (`validatePackage` rejects `script`/`code`/`eval`).
5. Loopback-only HTTP/WS with `Host` + `Origin` + `X-Prism-Token` + `Sec-WebSocket-Accept` validation.
6. Use kebab-case for new filenames.
7. Run `node --test tests/engine.test.mjs` and `node scripts/build-payload.mjs` after any `engine/` change.
8. Do not push to GitHub without explicit user authorization.
