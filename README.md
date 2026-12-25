# AGY Prism Theme 2.0

[![MIT License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![CI](https://img.shields.io/badge/CI-Windows%20%7C%20macOS%20%7C%20Linux-2dd4bf.svg)](.github/workflows/ci.yml)

Cross-platform adaptive theme engine, Studio 2.0 UI, authenticated local video/GIF wallpaper server, Companion System 2.0 (OFF by default), and diagnostics CLI for **Antigravity**. Zero runtime dependencies (single native Rust CLI + silent daemon). Does **not** modify `app.asar` or the Windows Registry.

## Screenshots

### Studio 2.0 — Dark Mode (`Prism Aurora`)
![AGY Prism Studio 2.0 Dark Mode](docs/images/studio-dark.png)

### Studio 2.0 — Light Mode (`Prism Frost`)
![AGY Prism Studio 2.0 Light Mode](docs/images/studio-light.png)

### Companion System 2.0 — Characters & Pixel Art (OFF by default)
![Companion System 2.0 Showcase](docs/images/companions-showcase.png)

## Key Features
- **Adaptive Theme Engine:** 7 built-in presets (`Prism Adaptive`, `Prism Obsidian`, `Prism Aurora`, `Prism Amber`, `Prism Linen`, `Prism Frost`, `Prism Sakura`), host dark/light sync, AI model accent detection, HEX/RGB/HSL math, WCAG contrast guard (`>= 4.5:1`).
- **Studio 2.0** (`Ctrl+Shift+T` / `Cmd+Shift+T` or sidebar **Prism Studio**): Live color editor, Undo/Redo, custom preset saving, JSON import/export, glow/glass/dimming sliders, GIF/image/video wallpaper library, parallax + ambient motion + FPS cap.
- **Companion System 2.0 (OFF by default):** Expandable `register()` API, finite-state machine (`idle`, `thinking`, `working`, `done`, `error`), drag-and-drop position persistence, scale & opacity sliders.
- **Security & Recovery:** `X-Prism-Token` auth, loopback-only HTTP/WS, origin check, percent-decoded traversal guard, magic-byte upload checks, config schema v2 with `.bak` backup & `restore`, structured JSONL logs, `doctor --json`, `verify-install`, `export-diag`.
- **Official Theme Plugin (`plugin/`):** Zero-daemon JSON + SVG themes compatible with `~/.gemini/config/plugins/`.

## Build, Install & Verify
```powershell
# Windows
.\agy-prism.bat install
.\agy-prism.bat doctor
```
```bash
# macOS / Linux
bash scripts/install-unix.sh install
```
```bash
# No-Rust quick start: build JS payload & standalone Studio menu
node scripts/build-payload.mjs
# Open dist/studio-menu.html in browser, or inject live into running Antigravity Desktop (CDP):
node scripts/inject-live.mjs --open-menu
```
```powershell
# Official zero-daemon theme plugin (Windows)
Copy-Item -Recurse plugin "$env:USERPROFILE\.gemini\config\plugins\agy-prism-themes"
```
```bash
# Tests
node --test tests/engine.test.mjs
cargo fmt --check
cargo clippy --all-targets --all-features -- -D warnings
cargo test --all-targets
cargo build --release
```

## Live Verification Snapshot
- **JS unit & invariant tests:** `PASS` (`11/11`, `node --test tests/engine.test.mjs`).
- **Standalone payload build:** `PASS` (`93,561 bytes`, 7 themes, `:has=0`, `liveBlur=0`).
- **Live Antigravity Desktop CDP injection (`Windows 11`):** `PASS` (`themeActive=true`, `studioModalOpen=true`, `shellFound=true`, `composerFound=true`, `hasCount=0`, `liveBlur=false`, `companionActive=false`).
- **Known issue:** Sidebar trigger button selector (`aside, nav[aria-label], [data-testid="sidebar"]`) did not match the current Antigravity Desktop build (`sidebarFound=false`); reopen Studio anytime with **`Ctrl+Shift+T`** (`Cmd+Shift+T` on macOS).

## Documentation
- [ARCHITECTURE.md](ARCHITECTURE.md)
- [SECURITY.md](SECURITY.md)
- [CHANGELOG.md](CHANGELOG.md)
- [CONTRIBUTING.md](CONTRIBUTING.md)
- [docs/theme-schema.md](docs/theme-schema.md)
- [docs/testing.md](docs/testing.md)
- [docs/platform-support.md](docs/platform-support.md)
