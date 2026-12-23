# Changelog

## 0.1.2

- Build the AppImage on Ubuntu 22.04 and reject bundled ELF files requiring glibc newer than 2.35.

## 0.1.1

- Reject generated configuration files above 1 MiB before making changes. Restore the saved theme on opening Theme Studio and reject whitespace-only labels.
- Refresh the power profile after switching. Filter and page through installed packages independently of repository searches.
- Expand Russian and Uzbek UI translations.
- Update rusqlite, sha2, TypeScript build tooling and the Tailwind PostCSS plugin.
- Verify and publish AppImage and Arch packages with a shared SHA256SUMS manifest.

## 0.1.0

Initial development version for Arch Linux and CachyOS on x86_64.

### Added

- Tauri 2 desktop shell with a React dashboard, keyboard navigation, theme preferences and reduced motion.
- Linux resource sampling, interactive metric history and local SQLite records for battery observations and package actions.
- Power profile, process, autostart, saved connection, DNS and known Bluetooth device controls.
- Theme studio with five palettes, declarative JSON import and export, managed configuration edits and local recovery versions.
- Pacman terminal handoff, user Flatpak actions, AUR inspection, diagnostics, cache and journal cleanup options, and integration with existing Snapper configurations.
- Optional assistant with local and hosted providers, Secret Service key storage and per-request review.
- A standalone Polkit helper for selected system changes.

### Verification

This entry describes source changes. See [project status](PROJECT_STATUS.md) for executed checks, missing features and remaining Linux validation. No release date or performance result is implied.
