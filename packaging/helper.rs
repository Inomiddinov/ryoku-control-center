//! This standalone binary is installed root-owned. Never setuid.
use std::{
    env, fs,
    path::Path,
    process::{Command, ExitCode},
};
fn run(cmd: &str, args: &[&str]) -> Result<(), String> {
    let status = Command::new(cmd)
        .env_clear()
        .env("PATH", "/usr/bin:/bin")
        .env("HOME", "/root")
        .current_dir("/")
        .args(args)
        .status()
        .map_err(|e| e.to_string())?;
    if status.success() {
        Ok(())
    } else {
        Err(status.to_string())
    }
}
fn package(v: &str) -> bool {
    !v.is_empty()
        && v.len() <= 160
        && !v.starts_with(['-', '.'])
        && v.bytes()
            .all(|b| b.is_ascii_lowercase() || b.is_ascii_digit() || b"@_+.-".contains(&b))
}
fn write(path: &Path, v: &str) -> Result<(), String> {
    fs::OpenOptions::new()
        .write(true)
        .open(path)
        .and_then(|mut file| std::io::Write::write_all(&mut file, v.as_bytes()))
        .map_err(|e| e.to_string())
}
fn request(op: &str, v: &str) -> Result<(), String> {
    match op {
        "install" if package(v) => run("/usr/bin/pacman", &["-S", "--needed", "--", v]),
        "remove" if package(v) => run("/usr/bin/pacman", &["-R", "--", v]),
        "upgrade" if v.is_empty() => run("/usr/bin/pacman", &["-Syu"]),
        "journal" if v.is_empty() => run("/usr/bin/journalctl", &["--vacuum-time=14d"]),
        "cache" if v.is_empty() => run("/usr/bin/paccache", &["-rk3"]),
        "limit" => {
            let (name, percent) = v.split_once(':').ok_or("Invalid battery")?;
            if !matches!(name, "BAT0" | "BAT1")
                || !percent.parse::<u8>().is_ok_and(|n| (50..=100).contains(&n))
            {
                return Err("Invalid battery or limit".into());
            }
            let p = Path::new("/sys/class/power_supply")
                .join(name)
                .join("charge_control_end_threshold");
            write(&p, percent)
        }
        "governor"
            if [
                "powersave",
                "performance",
                "schedutil",
                "ondemand",
                "conservative",
            ]
            .contains(&v) =>
        {
            let base = Path::new("/sys/devices/system/cpu/cpufreq");
            let mut targets = Vec::new();
            for p in fs::read_dir(base)
                .map_err(|e| e.to_string())?
                .flatten()
                .map(|e| e.path())
            {
                if !p
                    .file_name()
                    .is_some_and(|n| n.to_string_lossy().starts_with("policy"))
                {
                    continue;
                }
                if !fs::read_to_string(p.join("scaling_available_governors"))
                    .unwrap_or_default()
                    .split_whitespace()
                    .any(|g| g == v)
                {
                    return Err("Governor unsupported".into());
                }
                let file = p.join("scaling_governor");
                let old = fs::read_to_string(&file).map_err(|e| e.to_string())?;
                targets.push((file, old))
            }
            if targets.is_empty() {
                return Err("No CPU policy".into());
            }
            for (i, (p, _)) in targets.iter().enumerate() {
                if let Err(e) = write(p, v) {
                    for (prev, old) in &targets[..i] {
                        write(prev, old.trim())?
                    }
                    return Err(e);
                }
            }
            Ok(())
        }
        _ => Err("Refused invalid operation".into()),
    }
}
fn main() -> ExitCode {
    let args: Vec<_> = env::args().collect();
    if args.len() != 3 || env::var_os("PKEXEC_UID").is_none() {
        return ExitCode::FAILURE;
    }
    match request(&args[1], &args[2]) {
        Ok(()) => ExitCode::SUCCESS,
        Err(e) => {
            eprintln!("{e}");
            ExitCode::FAILURE
        }
    }
}
#[test]
fn reject_bad_values() {
    assert!(!package("--root"));
    assert!(!package("x/y"));
    assert!(!package("abc;id"));
    assert!(package("linux-lts"));
    assert!(request("limit", "101").is_err());
    assert!(request("shell", "").is_err())
}
