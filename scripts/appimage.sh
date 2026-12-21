#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
[[ $(uname -sm) == 'Linux x86_64' && $EUID -ne 0 ]] || { echo 'Use an unprivileged x86_64 Linux shell.' >&2; exit 1; }
export CARGO_BUILD_JOBS="${CARGO_BUILD_JOBS:-2}"
export CARGO_TARGET_DIR="$PWD/src-tauri/target"
export APPIMAGE_EXTRACT_AND_RUN=1
npm ci --ignore-scripts --no-audit --no-fund
npm run tauri -- build --ci --bundles appimage -- --locked
version=$(node -p "require('./package.json').version")
shopt -s nullglob
images=("$CARGO_TARGET_DIR"/release/bundle/appimage/*_"$version"_*.AppImage)
[[ ${#images[@]} == 1 ]] || { echo 'Expected one version-matched AppImage in target/release/bundle/appimage.' >&2; exit 1; }
artifact="ryoku-control-center-$version-x86_64.AppImage"
mkdir -p dist-packages/appimage
install -m755 "${images[0]}" "dist-packages/appimage/$artifact"
cd dist-packages/appimage
sha256sum "$artifact" > SHA256SUMS
sha256sum -c SHA256SUMS
printf 'AppImage directory: %s\n' "$PWD"
