# Ryoku 0.1.1

Linux verification includes a release build, Rust tests with desktop features enabled and disabled, Clippy, helper validation, frontend tests and Chromium interaction checks. See the [packaging runs](https://github.com/Inomiddinov/ryoku-control-center/actions/workflows/release.yml) for package results. Hardware controls, elevated actions and live providers still require integration testing.

Installed packages now use 50-row pages with a local filter. Repository search still returns up to 150 entries. The build uses TypeScript 7 via `typescript-build` while the ESLint parser uses its compatible TypeScript 5 peer. Keep these separate until the parser supports the newer compiler.

## Historical record for 0.1.0

1. Architecture and repository setup — Git initialized. React and Tauri share a local IPC boundary. Linux CLI adapters, SQLite history, a root-owned optional Polkit helper and file recovery are isolated from the webview. Windows host lacks WSL and Docker.
2. Design system and shell — Responsive navigation, onboarding, motion preferences, original vector landscape and brand implemented.
3. Linux monitoring — /proc and sysfs counters, battery readings and cached filesystem queries implemented. Sensor availability varies.
4. Dashboard — Interactive per-resource history, session information and update check integrated. Missing data is left blank.
5. Management — D-Bus clients nmcli and bluetoothctl, dual-stack profile DNS, processes, autostart and power controls in Rust. Saved network profiles use NetworkManager. The final pass added terminal handoffs for joining Wi-Fi and pairing Bluetooth devices.
6. Themes — Managed configuration blocks, GTK settings, strict theme input, recovery versions and write-error rollback. Hyprland integration targets the classic configuration format.
7. Packages — Pacman terminal handoff with Polkit, user Flatpak, AUR query and PKGBUILD review. AUR execution excluded.
8. Recovery and diagnostics — Local version restore, checksum verification, scheduled copies while open, Snapper integration and selective cleanup. Portable export limited to declarative themes.
9. Optional assistant — Ollama and hosted adapters, endpoint-scoped Secret Service credentials, best-effort filtering and per-request consent. Provider requests have not been exercised.
10. Security review and testing — Corrected ambiguous battery targeting, backup validation, local-model proxy handling and update reporting. Frontend and isolated Rust tests run on Windows. Linux authorization and live providers remain untested.
11. Packaging and documentation — Arch and AppImage build scripts, CI, manual artifact workflow, community files and installation guide added. The standalone helper cross-compiled to Linux x86-64 ELF. Neither an Arch package nor an AppImage was produced or published.
12. Final quality checks — Passed the checks listed below. Ready for source review and disposable Linux testing. Production readiness remains unverified.

## Checks executed

| Check | Observed result |
| --- | --- |
| React and TypeScript | Production Vite build, TypeScript type checking and ESLint passed. The main JS bundle was 398.65 kB before compression and 128.81 kB gzipped. |
| Vitest | Four tests passed for measurements, missing values, theme exchange and rejection of invalid input. |
| Rust | Windows GNU toolchain. Core library build and seven tests passed with desktop features disabled. The suite exercised SQLite, theme application, export, restore, corruption detection and redaction. |
| Tauri | Windows-target Cargo check with desktop support and the custom protocol passed. Clippy passed with all targets and warnings denied. Local build wrappers handled quoting in the Windows workspace path. No native OS services were called. |
| Polkit helper | Negative input test passed without elevated privileges. Cross-compilation produced a Linux x86-64 musl ELF for inspection only. It has never been run as root. |
| Browser UI | 34 checks in scripts/smoke.mjs passed in an isolated Edge session. Tested all 11 panels, 1280×800 and 420×700 layouts, shortcuts, preferences, theme file exchange and native controls disabled. Screenshots show the real web build in preview mode. The exported HTML also loaded offline. |
| Packaging | Bash syntax, workflow YAML, policy XML, source metadata and documentation links checked. See the [Linux checks](https://github.com/Inomiddinov/ryoku-control-center/actions/workflows/linux.yml) for the status of each pushed revision. |

## Measured performance

One 30.02-second observation of the final browser build on Windows in headless Edge 160.0.4443.27 at 1280×800. After onboarding and 2.5 seconds of settling, the dashboard was left visible with the native bridge absent. Chromium DevTools Performance metrics gave 2.97 MiB of used JavaScript heap at the end and 0.126% main-thread task occupancy, calculated from the TaskDuration delta divided by the Timestamp delta.

These narrow browser measurements exclude the Linux Rust process, live sensor polling, WebKit, compositor, graphics buffers and other processes. **Linux idle CPU and total memory remain unmeasured.** Run scripts/measure.sh as described in [installation](docs/INSTALL.md) before comparing with the 1% CPU and 150 MB goals.

## Remaining release work

- This Windows environment had no installed WSL distribution or Docker runtime. Test the native Linux build, package installation, Polkit authorization, cancellation, trusted package transactions, service adapters and cleanup in a disposable Arch or CachyOS VM. The [test procedure](CONTRIBUTING.md#disposable-linux-validation) covers the system boundaries. The helper was never installed on the host.
- Confirm hardware behavior on Intel graphics, touch and 2-in-1 devices at 150% scaling. Intel GPU utilization and temperature can be unavailable. SMART is a diagnostic query for selected common disk names and can require read permission. Driver-specific health and charge thresholds require hardware validation.
- Package lists show up to 150 entries. AUR installation is manual after review. Pacman progress is in the terminal, Flatpak progress is indeterminate. No automatic remedy is provided for every diagnostic. Review before acting.
- Configurations use the default ~/.config paths. Only classic Hyprland syntax and a fixed optional fullscreen binding are implemented. The preview approximates supported settings. Validate actual compositor behavior and installed themes before adopting the configuration. The optional wallpaper change is session-only.
- Recovery copies include the managed file set. Portable import and export are limited to theme JSON. Write failure rollback does not cover a process crash or every semantic configuration error. Snapper restore, offline backup scheduling and arbitrary archive import are outside this version.
- English, Uzbek and Russian cover navigation, onboarding, dashboard, shared messages and Settings. Other feature panels and adapter diagnostics are largely English.
- Hosted and local AI services, custom HTTPS endpoints, keyring behavior and log filtering require controlled integration tests. Redaction cannot guarantee removal of every sensitive value. Never share an unreviewed journal.
