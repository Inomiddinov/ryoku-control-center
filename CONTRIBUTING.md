# Contributing to Ryoku

Read the [architecture](ARCHITECTURE.md), [security policy](SECURITY.md) and [code of conduct](CODE_OF_CONDUCT.md). Contributions are distributed under [GPL-3.0-only](LICENSE). Submit only work you have permission to contribute.

## Development loop

Follow [installation instructions](docs/INSTALL.md) for Linux build prerequisites. From the repository root, install locked dependencies with `npm ci`. Use `npm run dev` for webview layout work and `npm run tauri -- dev` for desktop integration. Native development builds can make real changes. Use a test session.

Run the following checks from the repository root. Keep generated bundles and tool caches out of commits.

```sh
npm run lint
npm test
npm run build
cargo fmt --manifest-path src-tauri/Cargo.toml --check
cargo test --manifest-path src-tauri/Cargo.toml --locked --no-default-features
cargo check --manifest-path src-tauri/Cargo.toml --locked
cargo clippy --manifest-path src-tauri/Cargo.toml --locked --all-targets
rustfmt --edition 2021 --check packaging/helper.rs
(
  set -eu
  tmp=$(mktemp -d)
  trap 'rm -f "$tmp/helper-tests" && rmdir "$tmp"' EXIT
  rustc --edition 2021 --test packaging/helper.rs -o "$tmp/helper-tests"
  "$tmp/helper-tests"
)
```

The client build includes TypeScript checking. The Rust test invocation omits the desktop runtime. Helper unit tests exercise validation independently of Polkit. Record which checks ran and which were skipped.

## Disposable Linux validation

Use a new Arch or CachyOS VM with a local console, disposable account and a checkpoint before installation. Disable shared host folders and credential forwarding. Never run these tests against a personal system. A browser preview cannot verify Linux permissions.

| Test | Method and expected result |
| --- | --- |
| Start without helper | Launch as a regular user. Verify read-only views and unavailable controls. Missing sensor data should remain unknown. Check keyboard focus, reduced motion and a 1280 × 800 logical viewport. |
| Authentication | Install the packaged helper and policy in the guest. Verify root ownership and absence of setuid. With an active session agent, cancel a requested privileged action. Confirm no state changed. |
| Pacman | Choose a small, uninstalled repository package. Cancel first at the transaction prompt. Recheck with `pacman -Q`. Then install and remove that same package through the UI. Compare the terminal result and Pacman log. |
| Cleanup | Record the guest cache and archived journal sizes. Confirm exactly one cleanup category. Compare actual candidates and retained versions with the preview. Check that a sentinel in the guest home survives. |
| Backup | Use synthetic regular configuration files. Save, modify, restore and compare contents and absence markers. Alter a duplicate recovery file without updating its digest. Verification must reject the duplicate. Test symlinks, malformed theme values and a write-denied destination. Verify rollback or an actionable failure. |
| Connectivity | Use a secondary guest connection and keep the console available. Apply test DNS for both IP families. Reconnect, inspect the effective profile, then restore automatic DNS. Check that disabled Bluetooth or missing hardware reports no invented status. |
| Assistant | Use synthetic log lines, a throwaway keyring and a local test service. Verify no request before consent, filter behavior and credential removal. Check that returned command text remains inert. |

VMs often lack battery hardware or CPU governor interfaces. Log these as **untested**. Exercise writable limits only on explicitly designated disposable test hardware with documented bounds and a recorded starting value. Restore the starting value afterward. Revert or discard the guest at the end.

## Pull requests

Keep a change focused. Include user-visible behavior, capability checks, tests and remaining gaps. For a new system action, document identifiers, authorization, side effects and recovery. For UI changes, attach sanitized screenshots from the application and describe keyboard and touch behavior. Include lockfile updates when dependencies change. Link private security reports only through a private channel.
