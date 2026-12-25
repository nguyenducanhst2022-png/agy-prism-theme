# Security Policy — AGY Prism Theme 2.0

## Controls Implemented

- **Loopback Binding Only:** Media server binds strictly to `127.0.0.1` and validates `Host` header (`127.0.0.1`, `localhost`, `[::1]`) against DNS rebinding. WebSocket client (`src/ws.rs`) rejects non-loopback hosts, verifies `Sec-WebSocket-Accept`, and caps frame payloads at `16 MB`.
- **Session Token Auth:** `POST /upload` and `POST /delete-media` require a per-daemon OS-CSPRNG `X-Prism-Token` (`SystemFunction036` on Windows, `/dev/urandom` on Unix) checked with constant-time comparison (`401 Unauthorized` otherwise).
- **Origin Validation:** Rejects non-loopback and `null` `Origin` headers with `403 Forbidden`. Does not emit wildcard `Access-Control-Allow-Origin: *`.
- **Path Traversal Protection:** Percent-decodes paths, rejects `..`, `\`, `:`, leading `/`, null bytes, and verifies canonical path containment under `themes/user-media/` or `themes/assets/`.
- **Upload Allowlist & Magic Bytes:** Accepts only `png`, `jpg`, `jpeg`, `webp`, `gif`, `svg`, `mp4`, `webm`. Verifies magic bytes; rejects SVG containing `<script`, `<!doctype`, `<foreignobject`, `<iframe`, `<embed`, `<object`, `javascript:`, `data:text/html`, inline `on*` handlers, or remote `xlink:href`. Enforces size caps (`512 KB` SVG, `16 MB` image/GIF, `64 MB` video).
- **Timeouts:** Read/write socket timeouts prevent hung worker threads.
- **No App Binary Mutation:** Never modifies `app.asar` or Windows Registry.

## Known Residual Risks

- Any local process with access to the CDP debugging port can read `window.__AGY_PRISM_MEDIA_TOKEN__` from an injected page. This is inherent to localhost CDP tooling.
- `cargo audit` was not executed in this environment because Rust MSVC `link.exe` is unavailable; no new crates were added beyond `base64`, `serde`, `serde_json`, `windows-sys`.
