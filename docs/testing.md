# Testing

## JavaScript Unit & Invariant Tests
```bash
node --test tests/engine.test.mjs
```
Covers: HEX/RGB/HSL parsing & roundtrip, WCAG contrast math, companion registry & FSM transitions, zero `:has(`, zero live `backdrop-filter: blur(`, and preset mode coverage.

## Rust Unit & Integration Tests
```bash
cargo test --all-targets
```
Covers: payload build & guards, preset listing, CDP target filtering, chunked HTTP decoding, path traversal/origin/magic-byte security checks, schema v2 migration & `.bak` restore, media server `Range 206` & `401 Unauthorized` auth enforcement.

## Note on Current Environment
In the current Windows build host, MSVC `link.exe` and `rustfmt` are not installed, so Rust compile/test/clippy/fmt commands are marked `BLOCKED` until Visual Studio C++ Build Tools and `rustfmt` are installed.
