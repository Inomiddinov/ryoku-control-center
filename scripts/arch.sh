#!/usr/bin/env bash
# Build from local reviewed sources. No sudo or automatic installation.
set -euo pipefail
cd "$(dirname "$0")/.."
[[ $(uname -sm) == 'Linux x86_64' && $EUID -ne 0 ]] || { echo 'Use an unprivileged x86_64 Arch shell.' >&2; exit 1; }
command -v makepkg >/dev/null
name=ryoku-control-center
version=$(node -p "require('./package.json').version")
[[ $version =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]
grep -Fxq "pkgver=$version" packaging/PKGBUILD
export PKGDEST="$PWD/dist-packages/arch"
mkdir -p "$PKGDEST"
stage=$(mktemp -d "$PKGDEST/.build.XXXXXXXX")
trap 'rm -rf -- "$stage"' EXIT
sourcefile="$name-$version.tar.gz"
cp packaging/PKGBUILD "$stage/"
tar --sort=name --mtime=@0 --owner=0 --group=0 --numeric-owner \
  --exclude='src-tauri/target' --exclude='src-tauri/gen' \
  --transform="s|^|$name-$version/|" -czf "$stage/$sourcefile" \
  LICENSE package.json package-lock.json index.html tsconfig.json \
  vite.config.ts tailwind.config.cjs postcss.config.cjs eslint.config.js \
  public src src-tauri packaging scripts
cd "$stage"
RYOKU_SOURCE_SHA256=$(sha256sum "$sourcefile" | cut -d' ' -f1)
export RYOKU_SOURCE_SHA256
export SRCDEST="$stage"
export PKGEXT=.pkg.tar.zst
makepkg --cleanbuild
cd "$PKGDEST"
sha256sum "$name-$version"-*-x86_64.pkg.tar.zst > SHA256SUMS
sha256sum -c SHA256SUMS
printf 'Package directory: %s\n' "$PKGDEST"
