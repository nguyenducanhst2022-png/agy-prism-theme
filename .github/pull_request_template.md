## Summary
- What changed and why?

## Checklist
- [ ] Zero `:has(` selectors and zero live `backdrop-filter: blur(` rules
- [ ] Companions remain OFF by default
- [ ] `node --test tests/engine.test.mjs` passes
- [ ] `cargo fmt --check`, `cargo clippy --all-targets --all-features -- -D warnings`, `cargo test --all-targets`, and `cargo build --release` pass
- [ ] Updated docs if schema/CLI/security behavior changed
