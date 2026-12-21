# Troubleshooting

Start with the [installation guide](INSTALL.md) and [project status](../PROJECT_STATUS.md). Reproduce changes in a disposable session if possible. Never start the desktop with elevated privileges to bypass an unavailable control.

## The window says Browser preview

The browser renders the interface without native IPC. On a supported Linux desktop, launch the installed executable or use `npm run tauri -- dev` from a prepared source tree. Running `npm run dev` alone starts only the frontend. Desktop startup requires a normal user session with a valid home directory.

## Metrics are blank or stale

Allow at least two visible sampling intervals for counter deltas. Routine metric polling pauses while the document is hidden. Root filesystem and profile information may lag a change by a minute. Network rates aggregate non-loopback interfaces, so bridges and VPNs can count traffic more than once.

Compare the dashboard with these read-only checks. A missing file or permission error is useful diagnostic information.

```sh
head -n 1 /proc/stat
head -n 5 /proc/meminfo
df -h /
ls /sys/class/hwmon /sys/class/power_supply /sys/class/drm
```

Integrated graphics may expose no independent GPU temperature or utilization counter. Battery runtime needs discharge data and positive power draw. Health and cycles depend on firmware. SMART checks require readable devices. Missing health data gives no assurance about drive condition.

## A system action is unavailable

Use Settings to check tool availability, then verify the relevant service in your session. A present executable alone cannot guarantee the daemon is running.

| Symptom | Check |
| --- | --- |
| No Polkit dialog | Confirm you installed the companion helper and policy, have an active graphical authentication agent and are in the logged-in session. Inspect `ls -l /usr/lib/ryoku/ryoku-helper`. Stop if the executable is writable by ordinary users. |
| Power profile or governor missing | Inspect `powerprofilesctl list` and the CPU driver's exposed scaling policies. Firmware and profile daemons can restrict available options. |
| Network device missing | Use `nmcli device status` and `nmcli connection show`. Use Join with a configured xdg-terminal-exec, or provision a profile through a trusted desktop network tool. |
| DNS was saved but appears unchanged | Reconnect the saved profile when a brief disconnection is safe. Inspect `nmcli device show` locally. Select automatic DNS and reconnect to clear manual servers. Maintain local console access while testing. |
| Bluetooth device absent | Check `bluetoothctl show` and `bluetoothctl devices`. Scan and pair through the terminal, or use a trusted Bluetooth agent. |
| Snapshot unavailable | Check `snapper -c root list` with your regular account. An accessible, configured Snapper root profile is required. A local configuration backup works independently. |

## Packages and cleanup

Pacman changes need an interactive terminal and the Polkit helper. A launch request can be recorded even when the transaction is canceled. Inspect the transaction in the terminal, `pacman -Q` and the local Pacman log before retrying. Never delete a package-manager lock to force a retry.

The update checker and cache utility come from `pacman-contrib`. AUR inspection needs a compatible `paru` or `yay`. User Flatpak installation expects a user Flathub remote. Inspect `flatpak remotes --user` and `flatpak list --user`. System-wide Flatpak installations have a separate scope.

The journal's total size can exceed the amount eligible for removal. The cleanup policy targets archived logs older than 14 days. Package cache cleanup retains three versions. Temporary directories and orphan packages are inspected only. Review preview output before approving any cleanup.

## A theme failed or looks incorrect

1. Check installed font, GTK, icon and cursor names. The preview illustrates the palette. Applications may override styling or need a restart.
2. Close other editors and pause dotfile synchronization. The default managed files are regular UTF-8 files under `~/.config`. Symlinks and files larger than 1 MiB are rejected. Hyprland needs a compatible existing configuration. Check `hyprctl configerrors` in the active session.
3. Preserve current files separately. Open Backups and verify the recovery copy from before the change. Check the recorded paths. Restore replaces their contents and can remove a managed file that was absent in the saved version.
4. Reload the affected applications. If the desktop cannot start, use an alternate local session and an independent trusted backup. Preserve `~/.local/share/ryoku/versions/` for inspection. Avoid copying a recovery JSON file directly over an application config.
5. If verification fails, choose an earlier trusted copy. Never change the stored checksum to force a restore.

A version with no saved Ryoku theme cannot export a portable theme. Scheduled configuration copies require Ryoku to be running. They do not include your documents, package database, network settings or full home directory.

## The assistant cannot connect

Check the provider and exact model identifier. Ollama must be listening on loopback port 11434. For hosted models, verify that `secret-tool` is available and your session keyring is unlocked. Custom providers need a complete HTTPS chat endpoint. The stored key is specific to that address. Avoid adding credentials to the URL.

If an error persists, report a minimal example with synthetic text. Exclude credentials, network identifiers, personal paths, unreviewed journals and backup contents. Follow [security reporting guidance](../SECURITY.md) for sensitive problems.
