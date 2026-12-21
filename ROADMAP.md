# Roadmap

The following priorities guide development. Dates and distribution support depend on test coverage and maintainers.

## Before a stable release

- Run the [isolated Linux matrix](CONTRIBUTING.md#disposable-linux-validation) on Arch and CachyOS with an active Wayland session. Retain sanitized evidence for authorization, transaction cancellation, restore and cleanup.
- Test representative 8 GB Intel laptops, including suspend and resume, rotation, touch, 150% scaling and unavailable sensors. Publish the complete process-tree measurement method, sample duration, idle CPU, memory and observed variance.
- Exercise package and service failures, including mirror outages, Polkit denial, locked keyrings, incompatible helper versions and unavailable system buses.
- Review configuration recovery under interrupted writes, concurrent editors, disk exhaustion and post-write syntax errors. Cover each supported application version with fixtures.
- Review all interface text with English, Uzbek and Russian speakers. Test focus order, contrast and screen-reader output.

## Follow-up work

- Expand Wi-Fi provisioning and Bluetooth pairing with explicit prompts. Evaluate typed D-Bus adapters to reduce reliance on console output parsing.
- Improve battery selection, per-interface network accounting, Intel GPU readings and device health checks where hardware exposes supported interfaces.
- Add richer package transaction reporting. Keep AUR execution outside the automatic update path.
- Explore encrypted portable recovery and an optional user-level scheduler that can run while the desktop window is closed.
- Evaluate adapters for Debian, Ubuntu and Fedora. Test KDE Plasma, GNOME and Sway independently of Hyprland-specific features.
