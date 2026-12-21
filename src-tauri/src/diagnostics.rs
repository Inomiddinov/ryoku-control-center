use super::*;
fn check(r: &mut Report, name: &str, cmd: &str, args: &[&str], hint: &str) {
    let text = if has(cmd) {
        match run(cmd, args) {
            Ok(t) if t.is_empty() => err("No entries reported"),
            Ok(t) => t,
            Err(e) => format!("{e}\n{hint}"),
        }
    } else {
        format!("{cmd} is unavailable. {hint}")
    };
    r.add(name, name, &text)
}
pub(super) fn query(s: Section, r: &mut Report) -> Result<()> {
    match s {
        Section::Cleaner => {
            check(
                r,
                "Package cache",
                "du",
                &["-sh", "/var/cache/pacman/pkg"],
                "Check access to the Pacman cache.",
            );
            check(
                r,
                "Temporary storage",
                "du",
                &["-sh", "/tmp"],
                "Some temporary files are private. No files will be removed.",
            );
            check(
                r,
                "Orphans",
                "pacman",
                &["-Qtdq"],
                "Exit 1 with no output may mean there are no orphan packages.",
            );
            check(
                r,
                "Journal",
                "journalctl",
                &["--disk-usage"],
                "Only visible journals are counted.",
            );
            r.option("cache", helper() && has("paccache"));
            r.option("journal", helper() && has("journalctl"));
            if has("paccache") {
                check(
                    r,
                    "Cache candidates",
                    "paccache",
                    &["-dvk3"],
                    "Dry run only.",
                )
            }
        }
        Section::Diagnostics => {
            check(
                r,
                "Failed services",
                "systemctl",
                &["--failed", "--no-pager", "--no-legend"],
                "Check systemd status.",
            );
            check(
                r,
                "Failed user services",
                "systemctl",
                &["--user", "--failed", "--no-pager", "--no-legend"],
                "Review logs before resetting failed state.",
            );
            r.option("reset", has("systemctl"));
            check(
                r,
                "Dependencies",
                "pacman",
                &["-Dk"],
                "Check the package database and missing dependencies.",
            );
            check(
                r,
                "Network",
                "nmcli",
                &["general", "status"],
                "Check the NetworkManager service.",
            );
            check(
                r,
                "Routes",
                "ip",
                &["route", "show"],
                "A missing default route can prevent Internet access.",
            );
            check(
                r,
                "Drivers",
                "lspci",
                &["-k"],
                "Install pciutils for driver details.",
            );
            check(
                r,
                "Hyprland",
                "hyprctl",
                &["configerrors"],
                "Check the active compositor and configuration syntax.",
            );
            check(
                r,
                "Devices",
                "lsblk",
                &["-o", "NAME,SIZE,FSTYPE,MODEL,MOUNTPOINTS"],
                "Block device discovery failed.",
            );
            for dev in ["sda", "nvme0n1", "mmcblk0"] {
                let p = format!("/dev/{dev}");
                if Path::new(&p).exists() {
                    check(
                        r,
                        &format!("SMART {p}"),
                        "smartctl",
                        &["-H", &p],
                        "Requires supported hardware and device read access.",
                    )
                }
            }
            for config in [
                "hypr/hyprland.conf",
                "waybar/config.jsonc",
                "kitty/kitty.conf",
            ] {
                if !home()?.join(".config").join(config).is_file() {
                    r.add(
                        config,
                        config,
                        "Not found at the default location. Optional for other desktops.",
                    )
                }
            }
            if let Ok(t) = run("df", &["--output=pcent", "/"]) {
                let usage = t.lines().last().unwrap_or("").trim().trim_end_matches('%');
                r.add(
                    "disk",
                    "Root filesystem",
                    &format!(
                        "{}% used. {}",
                        usage,
                        if usage.parse::<u8>().unwrap_or(0) >= 90 {
                            "Low space. Review package caches."
                        } else {
                            "Low-space threshold: 90%."
                        }
                    ),
                )
            }
        }
        Section::Logs => {
            r.text = assistant::redact(&run(
                "journalctl",
                &[
                    "--user",
                    "-p",
                    "warning",
                    "--no-pager",
                    "-n",
                    "25",
                    "-o",
                    "cat",
                ],
            )?)
        }
        Section::Snapshots => r.text = run("snapper", &["-c", "root", "list"])?,
        _ => (),
    }
    Ok(())
}
