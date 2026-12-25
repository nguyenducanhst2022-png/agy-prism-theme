# Contributing

## Rules
- Keep filenames kebab-case (no underscores except where required by Rust conventions).
- Never add CSS `:has(` selectors or live `backdrop-filter: blur(` rules.
- Companions must remain disabled by default (`enabled: false`, `id: "none"`).
- Do not modify `app.asar` or Windows Registry.

## Checks
```bash
node --check engine/color-math.js engine/companions.js engine/studio.js engine/core.js
node --test tests/engine.test.mjs
cargo fmt --check
cargo clippy --all-targets --all-features -- -D warnings
cargo test --all-targets
cargo build --release
```
