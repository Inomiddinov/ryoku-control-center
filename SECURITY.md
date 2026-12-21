# Security policy

Ryoku 0.1.0 is under development. Test native changes in an isolated environment before using them on a daily driver. See [project status](PROJECT_STATUS.md) for the latest verification record.

## Reporting a vulnerability

Use the repository's private **Security → Report a vulnerability** channel when enabled. If it is unavailable, open an issue requesting a private contact channel and omit vulnerability details. Do not publish credentials, reproduction payloads, journal excerpts or raw backup files. There is no guaranteed response window.

A private report should identify the affected revision, packaging method, operating system, required privileges, expected boundary and observed impact. Include a minimal reproduction using synthetic data. If a key was exposed, revoke it with the provider and clear its keyring entry.

## Operating boundaries

- Run the desktop as your normal account. Never run the UI through sudo. Use a root-owned helper and policy from a trusted build. Never set the helper's setuid bit or grant blanket passwordless authorization.
- Review the selected action, Polkit prompt and any subsequent package transaction. Cancel if the request differs from what you selected. Application confirmation protects against accidental changes. Administrative authorization belongs to the OS.
- AUR build files are untrusted code. Inspect them as text. Ryoku does not build or run them. Install software only from sources you trust.
- Package cache cleanup reduces available downgrade copies. Journal cleanup permanently removes eligible archives. Recovery copies cannot restore those files. Preview changes and keep an independent backup.
- Configuration versions contain plaintext and may include commands or secrets from your own desktop configuration. Keep the data directory private. A matching SHA-256 value detects accidental changes, but someone able to rewrite both the file and digest can replace both. Restore only trusted local versions.
- The theme importer accepts structured settings. Never substitute a whole configuration directory or an unknown recovery archive for a theme. Avoid simultaneous writes from dotfile managers or other Ryoku instances.

## Privacy and network access

There is no analytics pipeline. Package searches, update checks, installations and model requests may contact external services. Changing DNS affects how subsequent queries are resolved.

AI is optional. Treat any model output as advice requiring independent review. Before each request, inspect the destination and text, including selected journal lines. Filtering is best effort. Usernames, device names, private paths, unusual tokens and multiline secrets can survive filtering. Remove sensitive text manually. Never paste an API key into the prompt.

Hosted credentials pass from the input field through local IPC to the system Secret Service. The backend supplies the credential to the selected provider. Custom endpoints require HTTPS and are keyed by endpoint. Verify the complete destination before storing or sending a credential. Ollama uses the loopback service on port 11434. Trust the local service and the model's own data-handling settings before using it. Turning off the assistant does not revoke previously stored credentials.

## Reviewing changes

Keep authorization and validation in the backend and helper. Treat the UI as an untrusted caller. Include negative tests for rejected actions, malformed identifiers, denied permission, cancellation and failure recovery. Use the [disposable validation protocol](CONTRIBUTING.md#disposable-linux-validation) for privileged integration tests.
