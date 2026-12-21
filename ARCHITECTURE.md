# Ryoku architecture

The first target is an unprivileged x86_64 Linux session on Arch or CachyOS. The webview handles presentation. The Rust process owns Linux integration. A separate, optional executable handles a small set of administrative operations.

## Request flow

1. React renders the application in one Tauri 2 window. The browser build has no native bridge. Styles, the font, icons and original landscape ship with the client.
2. [The client API](src/api.ts) and [desktop command handlers](src-tauri/src/desktop.rs) share the IPC contract below. Tauri runs blocking adapters on worker threads.
3. [Core dispatch](src-tauri/src/lib.rs) maps sections and actions to explicit adapters. Rust validates identifiers and action-specific values again. The webview cannot supply a shell command.
4. A change takes a process-local lock. This prevents concurrent changes through that instance until the handler returns. A separate terminal or another instance can still be active.

| Command | Input | Result and state |
| --- | --- | --- |
| `snapshot` | No arguments | Linux counters and optional readings. A mutex protects previous samples used for rates. |
| `inspect` | Section and query | A report with text, rows, options and availability. Some queries contact package repositories. |
| `change` | Action, values and confirmation | Operation outcome, recovery identifier or terminal handoff. |
| `ask` | Provider, endpoint, model, prompt and consent | Plain text from an optional model endpoint. |

The local capability and content security policy live in [tauri.conf.json](src-tauri/tauri.conf.json). Keep new integrations behind narrowly scoped Rust handlers. Treat strings from programs, files and models as untrusted input.

## Linux adapters

| Area | Implementation | Boundary |
| --- | --- | --- |
| Monitoring | [monitor.rs](src-tauri/src/monitor.rs) | Reads procfs, sysfs and DMI. CPU and network rates need two samples. Root filesystem capacity and the current power profile are cached. An absent reading stays unavailable. |
| Devices and sessions | [lib.rs](src-tauri/src/lib.rs) | Uses NetworkManager and BlueZ through their D-Bus clients `nmcli` and `bluetoothctl`. Power profiles use `powerprofilesctl`. These clients rely on the caller's session and system policy. |
| Packages | [packages.rs](src-tauri/src/packages.rs) | Queries Pacman, Flatpak and AUR helpers. User Flatpak transactions run as the desktop user. Pacman opens an interactive terminal. A recorded request does not prove completion. |
| Inspection and cleanup | [diagnostics.rs](src-tauri/src/diagnostics.rs) | Collects per-tool reports. Missing tools, permission errors and absence of findings are distinct cases. Snapper requires an existing accessible root configuration. |
| Privilege | [helper.rs](packaging/helper.rs) | Root-owned, separately installed executable launched through Polkit. Dispatch is limited to package transactions, defined cleanup policies, supported governors and charge thresholds. |
| Assistant | [assistant.rs](src-tauri/src/assistant.rs) | Rust applies filtering, retrieves provider credentials through Secret Service and posts a single request. No model tool calls or command execution. |

Binary presence is a first capability check. A daemon may still be stopped, an interface unsupported, or a policy request denied. When adding another distribution or compositor, separate detection from execution and test unavailable and denied states. Do not map unfamiliar package actions to Pacman by default.

## State and recovery

- **Session memory** holds recent readings. The UI skips its routine metric poll while the document is hidden. This does not disable independently enabled update checks or scheduled backups.
- **Webview storage** holds interface preferences and opt-in choices. The application does not persist assistant API keys there.
- **SQLite** at `~/.local/share/ryoku/history.db` holds timestamped battery and package events. The query returns up to 100 recent entries per category. The database prunes older row IDs as it opens.
- **Recovery copies** under `~/.local/share/ryoku/versions/` contain plaintext file contents and a SHA-256 digest. The scheduling marker lives at `~/.local/share/ryoku/last-backup`. Scheduling runs while Ryoku is open.
- **Portable themes** contain declarative settings. A recovery copy may contain much more sensitive local configuration. Keep those copies private.

[Configuration management](src-tauri/src/config.rs) limits changes to an allowlist under `~/.config`. A manual backup covers the allowlist. An automatic pre-change copy covers the affected paths. Each recorded value is the previous UTF-8 content or an absence marker. Restoring an absence marker removes a file at that managed path. Metadata, permissions and extended attributes are outside this format.

Ryoku validates the theme, renders the selected integrations and saves the previous state. It writes each replacement to a temporary file in the destination directory, syncs the file and renames it. A write failure triggers a rollback attempt. If rollback fails, the error identifies a recovery copy. A crash between files can leave mixed versions. An application rejecting a syntactically incompatible configuration after reload also requires manual recovery.

Package, DNS, radio, power, wallpaper and cleanup actions have independent lifecycles. Restoring a theme cannot reverse them. See [troubleshooting](docs/TROUBLESHOOTING.md) and [security guidance](SECURITY.md).
