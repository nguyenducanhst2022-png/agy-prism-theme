#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BIN="$ROOT/target/release/agy-prism"
ACTION="${1:-install}"

if [ ! -x "$BIN" ]; then
  echo "Building agy-prism release binaries..."
  cargo build --release --manifest-path "$ROOT/Cargo.toml"
fi

case "$ACTION" in
  install|build|doctor|status|start|stop|uninstall|daemon|themes)
    exec "$BIN" "$ACTION" --root "$ROOT"
    ;;
  --foreground)
    exec "$BIN" daemon --root "$ROOT"
    ;;
  *)
    echo "Usage: bash scripts/install-unix.sh [install|build|doctor|status|start|stop|uninstall|daemon|--foreground|themes]"
    exit 1
    ;;
esac
