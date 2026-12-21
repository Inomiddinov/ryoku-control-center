#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
export CARGO_BUILD_JOBS="${CARGO_BUILD_JOBS:-2}"
npm ci --ignore-scripts --no-audit --no-fund
npm run lint
npm test
npm run build
for file in scripts/*.sh packaging/PKGBUILD; do bash -n "$file"; done
desktop-file-validate packaging/io.github.ryoku.controlcenter.desktop
xmllint --noout --nonet packaging/io.github.ryoku.controlcenter.policy
rustfmt --edition 2021 --check packaging/helper.rs
scratch=$(mktemp -d)
trap 'rm -rf -- "$scratch"' EXIT
rustc --edition=2021 --test packaging/helper.rs -o "$scratch/helper-test"
"$scratch/helper-test"
cd src-tauri
cargo fmt --check
cargo clippy --locked --all-targets -- -D warnings
cargo test --locked
cargo check --locked --features tauri/custom-protocol
