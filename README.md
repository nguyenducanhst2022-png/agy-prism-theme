<p align="center">
  <img src="docs/images/prism-logo.svg" alt="AGY Prism Logo" width="112" height="112" />
</p>

# AGY Prism 3.0

[![MIT License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![CI](https://img.shields.io/badge/CI-Windows%20%7C%20macOS%20%7C%20Linux-2dd4bf.svg)](.github/workflows/ci.yml)

Cross-platform **Adaptive Visual Ecosystem** for **Google Antigravity** — featuring **Command Center 3.0**, 5 portable Visual Profiles, `ECO / BALANCED / QUALITY` performance modes, deterministic event-driven Automation (`TRIGGER → CONDITION → ACTION`), authenticated local video/GIF wallpaper server, Companion System 2.0 (OFF by default), and a persistent native Antigravity sidecar plugin. Does **not** modify `app.asar` or the Windows Registry.

---

## Live Screenshots (Captured Inside Antigravity Desktop)

### Command Center 3.0 — Dashboard & Native Sidebar Entry (`Prism Studio` below `Powertools`)
![AGY Prism Command Center 3.0 Live Dashboard](docs/images/live-command-center-3.png)

### Visual Profiles (`Obsidian Focus`, `Aurora Creative`, `Frost Minimal`, `Crimson Gaming`, `Sakura Calm`)
![AGY Prism 3.0 Visual Profiles Tab](docs/images/live-profiles-tab.png)

### Automation Engine (`TRIGGER → CONDITION → ACTION`)
![AGY Prism 3.0 Automation Tab](docs/images/live-automation-tab.png)

### Studio Previews & Companion Showcase
![AGY Prism Studio Dark Mode](docs/images/studio-dark.png)
![AGY Prism Studio Light Mode](docs/images/studio-light.png)
![Companion System 2.0 Showcase](docs/images/companions-showcase.png)

---

## What's New in 3.0
- **Prism Command Center 3.0 (`engine/studio.js`):** 9 real, functional tabs — `Dashboard`, `Themes`, `Profiles`, `Color & Glass`, `Wallpaper`, `Companions`, `Automation`, `Performance`, `System`. Full keyboard support (`Ctrl+Shift+T` / `Cmd+Shift+T`, `Escape`, `Ctrl+Z` / `Ctrl+Shift+Z`), ARIA tab roles, and clean listener teardown.
- **Persistent Native Sidecar Plugin (`plugin/sidecars/prism-studio/`):** Registers `Prism Studio` right beside `Powertools` using Antigravity's official `SIDECAR_UI_ENTRYPOINT_AUX_PANE` mechanism (`restart_policy: "always"`). Survives restarts without needing a Rust daemon.
- **Visual Profiles & Performance Modes (`engine/profiles.js`):**
  - 5 built-in portable profiles: `Obsidian Focus`, `Aurora Creative`, `Frost Minimal`, `Crimson Gaming`, `Sakura Calm`.
  - 3 resource-aware modes: `ECO` (max 20 FPS, static wallpaper, blur cap 10px), `BALANCED` (max 30 FPS, blur cap 18px), `QUALITY` (max 60 FPS, blur cap 28px).
  - Strict local package manifest validator (`validatePackage`) — rejects `script`/`code`/`eval` and traversal paths.
- **Deterministic Intelligence & Automation (`engine/intelligence.js`):**
  - Event-driven `TRIGGER → CONDITION → ACTION` engine with priority sorting, conflict resolution, overnight time windows (e.g., `22:00–06:00`), and bounded execution history (max 50).
  - Zero busy polling, zero LLM dependency, never reads private prompts or conversations.
- **Unified Schema v3 (`src/config.rs`, `engine/core.js`):** Automatic backward-compatible migration from v1/v2 (`agy_prism_config_v2`), strict numeric clamping, `.bak` backup, and `restore`.
- **Hardened Security (`src/media.rs`, `src/ws.rs`):** Loopback-only HTTP/WS, `Host` DNS-rebinding guard, `Origin` check (rejecting `null`), OS-CSPRNG `X-Prism-Token` (`SystemFunction036` / `/dev/urandom`), magic-byte upload validation, hardened SVG XSS sanitizer, `Sec-WebSocket-Accept` handshake check, and `16 MB` WS frame cap.

---

## Quick Start

### 1. Persistent Antigravity Sidecar Plugin (Recommended, No Rust Required)
```powershell
# Build JS bundle & sync into plugin/sidecars/prism-studio/dist/
node scripts/build-payload.mjs

# Install plugin into Antigravity (Windows)
Copy-Item -Recurse -Force plugin "$env:USERPROFILE\.gemini\config\plugins\agy-prism-themes"
```
Restart Antigravity Desktop once. **Prism Studio** will remain permanently in the left sidebar beside **Powertools**.

### 2. Standalone Browser Menu or Live CDP Injection (No Restart)
```bash
# Build dist/theme-payload.js & dist/studio-menu.html
node scripts/build-payload.mjs

# Option A: Open dist/studio-menu.html directly in any browser
# Option B: Inject live into running Antigravity Desktop via CDP
node scripts/inject-live.mjs --open-menu
```

### 3. Native Rust CLI & Daemon (Optional — for Local Video Wallpaper Server)
```powershell
# Windows
.\agy-prism.bat install
.\agy-prism.bat doctor
```
```bash
# macOS / Linux
bash scripts/install-unix.sh install
```

---

## Verification & Live Status

| Check | Result | Evidence |
| :--- | :--- | :--- |
| JS syntax (`engine/*.js` + sidecar `main.mjs`) | **`PASS`** | `node --check` exits `0` |
| JS unit & invariant tests | **`PASS`** | `14/14` passing (`node --test tests/engine.test.mjs`) |
| Standalone bundle & guards | **`PASS`** | `119,043 bytes`, 7 themes, `:has=0`, `liveBlur=0` |
| Sidecar HTTP smoke test | **`PASS`** | `GET /health` → `200`, `GET /` → `200` (`123,917 bytes`) |
| Live Antigravity Desktop (Windows 11) | **`PASS`** | `themeActive=true`, `sidebarFound=true`, `studioTriggerFound=true`, `shellFound=true`, `composerFound=true`, `contrast=20.14:1` |
| Rust compile / `cargo test` | **`BLOCKED` locally** | Missing MSVC `link.exe` on current Windows host (CI matrix runs on GitHub Actions) |
| macOS / Linux runtime | **`NOT TESTED`** | Pending verification on native hosts |

---

## Documentation
- [AGENTS.md](AGENTS.md)
- [ARCHITECTURE.md](ARCHITECTURE.md)
- [SECURITY.md](SECURITY.md)
- [CHANGELOG.md](CHANGELOG.md)
- [CONTRIBUTING.md](CONTRIBUTING.md)
- [docs/theme-schema.md](docs/theme-schema.md)
- [docs/testing.md](docs/testing.md)
- [docs/platform-support.md](docs/platform-support.md)
