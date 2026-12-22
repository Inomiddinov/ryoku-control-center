# Install Ryoku Control Center 0.1.1

Use a disposable x86_64 Arch Linux or CachyOS desktop for the first run. This is a development release. Read [project status](../PROJECT_STATUS.md) and the [privileged test procedure](../CONTRIBUTING.md#disposable-linux-validation) first. Commands assume a trusted source checkout, a regular account and a terminal at the repository root.

## Choose a build

| Build | What it provides |
| --- | --- |
| Arch package | Desktop entry, icon, application binary, root-owned Polkit helper and authorization policy. Recommended for integration tests. |
| AppImage | Portable desktop executable. It can use a matching installed helper, but cannot install one. Some controls and login startup need the native package. |
| Development | Editable Tauri shell or browser preview. Native development mode reaches the actual system. The preview has no Linux bridge. |

Download one package and `SHA256SUMS` from [GitHub Releases](https://github.com/Inomiddinov/ryoku-control-center/releases/tag/v0.1.1) into a new folder. In that folder, run `sha256sum --ignore-missing -c SHA256SUMS` and confirm that the selected package passes. Install the Arch package with `sudo pacman -U ./ryoku-control-center-0.1.1-1-x86_64.pkg.tar.zst`, or mark the AppImage executable and launch it as your normal user. A checksum verifies file integrity relative to its manifest. It does not establish who built a binary.

## Build the Arch package

Install the following packages in the test system with its package manager. Keep Arch fully updated and avoid partial upgrades.

```sh
sudo pacman -Syu --needed base-devel rust nodejs npm webkit2gtk-4.1 gtk3 glib2 \
  libsoup3 polkit procps-ng util-linux desktop-file-utils pkgconf
```

Use a recent stable Rust toolchain and Node 22.12 or later, preferably Node 24. If the guest already uses rustup with a stable toolchain, keep that toolchain and omit the conflicting standalone Rust package. Run all subsequent build commands as your normal account.

```sh
bash scripts/arch.sh
(
  cd dist-packages/arch
  sha256sum -c SHA256SUMS &&
    sudo pacman -U ./ryoku-control-center-0.1.1-1-x86_64.pkg.tar.zst
)
ryoku-control-center
```

The script stages source files, calculates their SHA-256 digest, and calls the [local PKGBUILD](../packaging/PKGBUILD) through makepkg. Review the checkout before building. No remote Git repository is assumed. Dependency retrieval uses the npm and Cargo lockfiles. This requires network access. The script never installs a package. The second command verifies the generated manifest and starts the interactive installation.

The script builds under `dist-packages/arch`. Allow several GiB for build products and caches. The default limit is two Cargo jobs. Try `CARGO_BUILD_JOBS=1 bash scripts/arch.sh` if the guest has little memory. If makepkg refuses to replace a previous package, archive the existing build and checksum before retrying.

Start a Polkit authentication agent in the graphical session. Verify the installed helper and policy belong to root, are writable only by root and have no setuid bit.

```sh
stat -c '%U %G %a %n' /usr/lib/ryoku/ryoku-helper \
  /usr/share/polkit-1/actions/io.github.ryoku.controlcenter.policy
```

Expected modes are 755 for the helper and 644 for the policy. Never run the desktop itself via sudo.

## Build an AppImage

Use the same development libraries. The bundler also needs `file`, `patchelf` and an environment capable of running its Linux bundling tools. It may fetch additional tools during packaging. The manual workflow uses an Ubuntu 24.04 build environment. Check compatibility on each target system, particularly WebKitGTK, glibc, FUSE and graphics drivers.

```sh
bash scripts/appimage.sh
(
  cd dist-packages/appimage
  sha256sum -c SHA256SUMS &&
    chmod u+x ryoku-control-center-0.1.1-x86_64.AppImage &&
    ./ryoku-control-center-0.1.1-x86_64.AppImage
)
```

If FUSE is unavailable, try `APPIMAGE_EXTRACT_AND_RUN=1 ./ryoku-control-center-0.1.1-x86_64.AppImage` from the artifact directory. An AppImage cannot make missing hardware services available. Use the native package when testing privileged operations. Do not copy the helper out of a portable bundle.

## Optional services

| Controls | Required interfaces |
| --- | --- |
| Wi-Fi, Ethernet, DNS | NetworkManager with `nmcli` and existing connection profiles |
| Bluetooth | BlueZ, `bluetoothctl`, an available controller and known devices |
| Power | `powerprofilesctl` and supported profiles, or kernel CPU policies and writable battery thresholds for the helper |
| Packages | Pacman, `pacman-contrib`, `xdg-terminal-exec` with a configured terminal, Flatpak with a user Flathub remote, or paru/yay for AUR inspection |
| Diagnostics and snapshots | `pciutils`, `smartmontools`, `iproute2` and a preconfigured Snapper root configuration with user access |
| Assistant | Local Ollama, or `secret-tool` from libsecret with an unlocked Secret Service keyring for hosted providers |

Only enable services you intend to use. Installing a command alone does not activate its system service. Verify the detected tools in Settings.

## Development and validation

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run tauri -- dev
```

For browser-only UI work use `npm run dev`. For Linux checks install Clippy, rustfmt, `desktop-file-validate` and `xmllint`, then run `bash scripts/verify.sh`. This reinstalls locked npm dependencies and runs checks without invoking Polkit. On GitHub, **Linux checks** runs on pushes and pull requests. Manually dispatch **Prepare Linux release artifacts** for tested build inputs and two artifact sets with SHA-256 manifests. Manual runs only build artifacts. To publish, maintainers push a commit starting with `[publish] ` to a branch named `release/vX.Y.Z` matching the package version. Only the final job can write a release. It runs after all three jobs pass and verifies both manifests before publishing.

## Measure idle resource use

Use an installed release build with no other Ryoku windows. Wait one minute after onboarding, leave the dashboard visible, close diagnostic views and note the sampling interval, display scale, compositor and hardware. Find the PID of the main executable and supply it in place of 1234. Python 3 is required.

```sh
pgrep -a -f '/usr/bin/ryoku-control-center'
bash scripts/measure.sh 1234 120
```

Repeat three times under comparable conditions and record each result. The sampler reads the main process and descendants at one-second intervals. CPU is measured as a percentage of one logical core. Resident memory is in decimal MB and can double-count shared pages. Proportional memory is reported when all processes expose readable `smaps_rollup`. Very short-lived tasks, detached services and GPU memory may escape sampling. Compare these measurements with the idle targets of 150 MB and 1% CPU. The script supplies no assumed results.

## Remove the application

1. Disable login startup in Settings. Use the assistant’s key removal control for each stored provider and endpoint you wish to clear.
2. Restore any desired desktop configuration version before removing the application. Separately revert network, power and package changes you wish to undo.
3. Close Ryoku. For the Arch package run `sudo pacman -R ryoku-control-center`. For the portable build remove the selected AppImage using your file manager.
4. Review `~/.local/share/ryoku/` and `~/.config/ryoku/` manually. They may hold sensitive configuration versions and history. WebKit preferences can also remain under the application ID `io.github.ryoku.controlcenter`. Uninstallation leaves user data and independent snapshots intact.
