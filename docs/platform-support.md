# Platform Support

| OS | Startup Adapter | Port File Path | Verified Status |
| :--- | :--- | :--- | :--- |
| Windows 11 | `%APPDATA%\...\Startup\agy-prism-theme.cmd` | `%APPDATA%\antigravity\DevToolsActivePort` | JS tests `PASS`; Rust build `BLOCKED` (missing MSVC `link.exe`) |
| macOS | `~/Library/LaunchAgents/com.agy.prism-theme.plist` | `~/Library/Application Support/antigravity/DevToolsActivePort` | `UNVERIFIED` (not built/tested on macOS host) |
| Linux | `~/.config/systemd/user/agy-prism-theme.service` | `$XDG_CONFIG_HOME/antigravity/DevToolsActivePort` | `UNVERIFIED` (not built/tested on Linux host) |
