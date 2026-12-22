<p align="center"><img src="public/ryoku.svg" width="96" height="96" alt="Ryoku logo"></p>

# Ryoku Control Center

[![Linux checks](https://github.com/Inomiddinov/ryoku-control-center/actions/workflows/linux.yml/badge.svg?branch=main)](https://github.com/Inomiddinov/ryoku-control-center/actions/workflows/linux.yml)
[![Version 0.1.1](https://img.shields.io/badge/version-0.1.1-377f68)](CHANGELOG.md)
[![GPL 3.0 only](https://img.shields.io/badge/license-GPL--3.0--only-blue)](LICENSE)
[![GitHub issues](https://img.shields.io/github/issues/Inomiddinov/ryoku-control-center)](https://github.com/Inomiddinov/ryoku-control-center/issues)

A Rust and Tauri 2 desktop utility for Arch Linux and CachyOS. Explore system load, manage desktop settings, inspect packages and keep recovery copies of your desktop configuration. The first target is a regular user session on x86-64 Wayland with Hyprland.

**0.1.1 is for testing.** Hardware behavior, package installation and privileged changes still need verification in a disposable Linux environment. See [the verification record](PROJECT_STATUS.md) before installing. The application ID is `io.github.ryoku.controlcenter`.

## Screenshots

These captures show the actual browser preview. Live readings and desktop actions require the Linux application.

![Theme studio showing the Sakura palette in the browser build](docs/screenshots/themes.png)

| Dashboard | Light appearance |
| --- | --- |
| ![Monitoring dashboard in preview mode](docs/screenshots/dashboard.png) | ![Settings in light mode](docs/screenshots/settings.png) |

## Installation

[Download version 0.1.1](https://github.com/Inomiddinov/ryoku-control-center/releases/tag/v0.1.1) for x86-64 Linux. Choose the Arch package for CachyOS or Arch with the Polkit helper. The AppImage runs without installing the helper. Verify your download using the accompanying `SHA256SUMS` file.

- [Install, build or uninstall](docs/INSTALL.md) covers development, the Arch package, AppImage, dependencies and idle measurements.
- [Troubleshooting](docs/TROUBLESHOOTING.md) covers missing capabilities, recovery, service access and provider failures.
- [Security](SECURITY.md) describes privilege, privacy and disclosure. [Architecture](ARCHITECTURE.md) explains the IPC contract, data locations and module boundaries.

On an isolated Arch desktop with the [prerequisites](docs/INSTALL.md#build-the-arch-package) installed, run these commands from the repository root as a regular user.

```sh
git clone https://github.com/Inomiddinov/ryoku-control-center.git
cd ryoku-control-center
npm ci --ignore-scripts --no-audit --no-fund
npm run tauri -- dev
```

Run `bash scripts/arch.sh` to build the native package with its Polkit helper, or `bash scripts/appimage.sh` to bundle the application by itself. Both scripts write checksums under `dist-packages/`. The [manual packaging workflow](.github/workflows/release.yml) prepares both formats. The standard Linux build produces a standalone executable that requires GTK 3 and WebKitGTK 4.1. It excludes the privileged helper.

## Features

| Area | Implementation and limits |
| --- | --- |
| Dashboard | Linux counters, hardware sensors, root filesystem, network rates, power state, identity, uptime, update checks and interactive history. The first CPU and traffic samples establish a baseline. Unsupported readings show a dash. |
| Performance | Power Profiles Daemon, available CPU governors, per-user process inspection and termination, and user autostart entries. Gaming selects the performance profile if available. |
| Theme studio | Five palettes, live layout preview, font and GTK settings, gaps, borders, animations and an optional fullscreen binding. Select installed targets individually. Hyprland integration requires the classic `hyprland.conf` syntax. Wallpapers use swww and files under `~/Pictures/Wallpapers`. |
| Applications | Pacman and user Flatpak search, details, updates and transaction history. Review Pacman changes and progress in your terminal. AUR support queries paru or yay and displays build files for review. Ryoku does not build AUR scripts. |
| Network | NetworkManager and BlueZ via nmcli and bluetoothctl. Scan and join Wi-Fi, manage saved Ethernet and wireless profiles, connect devices and change DNS. Wi-Fi credentials and Bluetooth pairing use an external terminal. |
| Battery | Capacity, health, draw, discharge estimate, cycles and recent observations where available. The helper supports BAT0 or BAT1 charge thresholds between 50 and 100 percent. |
| Cleaner and diagnostics | Inspect cache, temporary files, orphan packages, journal use, drivers, services, package consistency, routes and compositor errors. Confirm cache retention or journal vacuuming separately. Temporary files and orphans are report-only. |
| Recovery | Daily copies while open, local history, SHA-256 verification, pre-change restore points and write-error rollback. Snapper can list and create snapshots of a configured root volume. Portable exchange covers theme JSON. |
| Assistant | Optional Ollama, OpenAI, Claude, Gemini or custom HTTPS chat endpoint. Review prompts before each request. Remote keys use the system Secret Service. No command execution or telemetry. |
| Settings | Appearance, animation, local notices, startup, update checks, hardware tools and language. English, Uzbek and Russian cover the shell, dashboard and settings. The feature panels include translated controls. Some prompts and command output remain in English. |

### Before making changes

Run Ryoku without sudo. Keep an independent backup of your dotfiles. Review exactly which programs a theme will affect. Ryoku uses fixed configuration paths, rejects symlinked targets and stores plaintext recovery versions in `~/.local/share/ryoku/versions`. Keep this directory private. Rollback handles detected file write failures. It cannot guarantee recovery after power loss or detect every application syntax error.

Import only declarative Ryoku theme JSON. Native exports are written to `~/.local/share/ryoku/exports`. The browser version downloads the JSON directly. Wallpapers, DNS changes, installed packages and power settings are separate from theme recovery.

The assistant starts disabled. Choose a provider and model ID, then enter the key in the key field if the provider requires one. Use a full HTTPS chat-completions URL for custom endpoints. Local Ollama uses the loopback service. Remove private content before sending any text. Redaction is a best-effort safeguard.

## Preview and verification

`npm run dev` opens a browser development server. This mode renders the actual React interface with native operations unavailable. It does not substitute sample statistics. Use Alt+1 through Alt+9 and Alt+0 for the first ten panels, and Escape to dismiss mobile navigation.

```sh
npm run lint
npm test
npm run build
node scripts/preview.mjs
# Set BROWSER_CHANNEL to an installed Playwright Chromium channel such as chrome or msedge.
BROWSER_CHANNEL=chrome node scripts/smoke.mjs
cd src-tauri
cargo test --locked --no-default-features
cargo check --locked --features tauri/custom-protocol
cargo clippy --locked --all-targets -- -D warnings
```

The offline preview is written to `dist/preview.html`. A subsequent Vite build refreshes that directory. Run `bash scripts/verify.sh` for the Linux build checks. For real hardware validation follow [the disposable test protocol](CONTRIBUTING.md#disposable-linux-validation).

## Technology stack

Rust and Tauri 2 connect a React and TypeScript interface to Linux. Tailwind CSS, Framer Motion and Lucide provide styling, transitions and icons. SQLite stores local history. NetworkManager, BlueZ and power profiles are accessed through their D-Bus clients. A separate Polkit helper handles selected administrative operations.

## Roadmap

The next milestones are disposable Arch and CachyOS integration tests, measurements on 8 GB Intel laptops, broader translations and improved recovery after interrupted writes. See the [roadmap](ROADMAP.md) for future distributions and compositors.

## Contributing

Start with [the contribution guide](CONTRIBUTING.md) and [code of conduct](CODE_OF_CONDUCT.md). Open a focused issue or pull request with reproduction steps, tests and screenshots for UI changes. Use [private reporting](SECURITY.md) for security concerns.

## License

Ryoku is distributed under [GPL-3.0-only](LICENSE). Third-party dependencies retain their own licenses.
