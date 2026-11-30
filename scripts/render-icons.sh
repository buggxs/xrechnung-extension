#!/usr/bin/env bash
# Renders the PNG icons for the manifest from the SVG sources in images/
# with headless Chrome. No npm dependency needed.
# Usage: scripts/render-icons.sh  (set CHROME to override the Chrome binary)
set -euo pipefail

CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
IMAGES_DIR="$(cd "$(dirname "$0")/../images" && pwd)"
WORK_DIR="$(mktemp -d)"
trap 'rm -rf "$WORK_DIR"' EXIT

render() {
  local source="$1"
  local size="$2"
  local page="$WORK_DIR/icon-$size.html"
  printf '<!doctype html><html><body style="margin:0"><img src="file://%s" width="%s" height="%s" style="display:block"></body></html>' \
    "$IMAGES_DIR/$source" "$size" "$size" >"$page"
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars \
    --user-data-dir="$WORK_DIR/profile" \
    --force-device-scale-factor=1 \
    --default-background-color=00000000 \
    --window-size="$size,$size" \
    --screenshot="$IMAGES_DIR/icon-$size.png" \
    "file://$page" >/dev/null 2>&1
  echo "images/icon-$size.png"
}

render icon-16.svg 16
render icon.svg 32
render icon.svg 48
render icon.svg 128
