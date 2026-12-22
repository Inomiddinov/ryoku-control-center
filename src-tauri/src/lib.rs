#![cfg_attr(not(feature = "desktop"), allow(dead_code))]
type Result<T> = std::result::Result<T, String>;
use monitor::{dirs, read};
use serde::{Deserialize, Serialize};
use std::{
    fs,
    io::Write,
    path::{Path, PathBuf},
    process::{Command, Stdio},
    time::{SystemTime, UNIX_EPOCH},
};
const HELPER: &str = "/usr/lib/ryoku/ryoku-helper";
const ID: &str = "io.github.ryoku.controlcenter";
fn err(e: impl std::fmt::Display) -> String {
    e.to_string()
}
fn sha256_hex(bytes: &[u8]) -> String {
    use sha2::{Digest, Sha256};
    use std::fmt::Write as _;
    let mut hex = String::with_capacity(64);
    for byte in Sha256::digest(bytes) {
        write!(&mut hex, "{byte:02x}").expect("writing to a string cannot fail");
    }
    hex
}
fn epoch() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_secs()
}
fn home() -> Result<PathBuf> {
    std::env::var_os("HOME")
        .map(PathBuf::from)
        .filter(|p| p.is_absolute())
        .ok_or(err("HOME is unavailable"))
}
fn data() -> Result<PathBuf> {
    let p = home()?.join(".local/share/ryoku");
    if p.is_symlink() || p.join("versions").is_symlink() || p.join("history.db").is_symlink() {
        return Err(err("Refusing symlinked Ryoku data"));
    }
    fs::create_dir_all(&p).map_err(err)?;
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        fs::set_permissions(&p, fs::Permissions::from_mode(0o700)).map_err(err)?;
    }
    Ok(p)
}
fn has(cmd: &str) -> bool {
    Path::new("/usr/bin").join(cmd).is_file()
}
fn run(cmd: &str, args: &[&str]) -> Result<String> {
    execute(cmd, args, None, 35)
}
fn execute(cmd: &str, args: &[&str], input: Option<&str>, secs: u32) -> Result<String> {
    let mut child = Command::new("/usr/bin/timeout")
        .args(["-k", "5", &secs.to_string(), &format!("/usr/bin/{cmd}")])
        .args(args)
        .env("LC_ALL", "C")
        .env("PATH", "/usr/bin:/bin")
        .stdin(if input.is_some() {
            Stdio::piped()
        } else {
            Stdio::null()
        })
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .spawn()
        .map_err(err)?;
    if let Some(text) = input {
        child
            .stdin
            .take()
            .ok_or("stdin unavailable")?
            .write_all(text.as_bytes())
            .map_err(err)?;
    }
    let out = child.wait_with_output().map_err(err)?;
    if !out.status.success() {
        if cmd == "secret-tool" {
            return Err(err("Secret Service unavailable or credential missing"));
        }
        let mut msg = String::from_utf8_lossy(&out.stderr).into_owned();
        if matches!(cmd, "du" | "smartctl" | "pacman") {
            msg.push_str(&String::from_utf8_lossy(&out.stdout));
        }
        return Err(format!(
            "{cmd} ({}): {}",
            out.status,
            msg.trim().chars().take(1500).collect::<String>()
        ));
    }
    Ok(String::from_utf8_lossy(&out.stdout)
        .trim_end()
        .chars()
        .take(500000)
        .collect())
}
fn history(kind: &str, message: &str) -> Result<()> {
    db()?
        .execute(
            "INSERT INTO events VALUES (?1,?2,?3)",
            rusqlite::params![i64::try_from(epoch()).map_err(err)?, kind, message],
        )
        .map_err(err)?;
    Ok(())
}
fn db() -> Result<rusqlite::Connection> {
    let c = rusqlite::Connection::open(data()?.join("history.db")).map_err(err)?;
    c.execute_batch("CREATE TABLE IF NOT EXISTS events(at INTEGER,kind TEXT,message TEXT); DELETE FROM events WHERE rowid <= (SELECT max(rowid)-12000 FROM events);").map_err(err)?;
    Ok(c)
}
fn events(kind: &str) -> Result<String> {
    let conn = db()?;
    let mut q=conn.prepare("SELECT datetime(at,'unixepoch','localtime')||'   '||message FROM events WHERE kind=?1 ORDER BY rowid DESC LIMIT 100").map_err(err)?;
    let lines = q
        .query_map([kind], |r| r.get::<_, String>(0))
        .map_err(err)?
        .collect::<rusqlite::Result<Vec<_>>>()
        .map_err(err)?;
    Ok(lines.join("\n"))
}
fn valid(v: &str) -> bool {
    !v.is_empty()
        && v.len() <= 160
        && !v.starts_with(['-', '.'])
        && v.bytes()
            .all(|b| b.is_ascii_alphanumeric() || b"._@+-:".contains(&b))
}
fn hardware_address(v: &str) -> bool {
    v.len() == 17
        && v.bytes().enumerate().all(|(i, b)| {
            if i % 3 == 2 {
                b == b':'
            } else {
                b.is_ascii_hexdigit()
            }
        })
}
fn terminal(args: &[&str]) -> Result<String> {
    let mut child = Command::new("/usr/bin/xdg-terminal-exec")
        .args(args)
        .spawn()
        .map_err(err)?;
    std::thread::spawn(move || {
        let _ = child.wait();
    });
    Ok(err(
        "Terminal requested. Complete authentication there and refresh to verify the result.",
    ))
}
fn helper() -> bool {
    Path::new(HELPER).is_file() && has("pkexec")
}
fn elevate(op: &str, arg: &str) -> Result<String> {
    if !helper() {
        return Err(err("Install the Ryoku Polkit helper first"));
    }
    execute("pkexec", &[HELPER, op, arg], None, 1800)
}
#[derive(Serialize)]
struct Row {
    name: String,
    info: String,
    id: String,
}
#[derive(Serialize, Default)]
struct Report {
    text: String,
    rows: Vec<Row>,
    options: Vec<String>,
    supported: bool,
    saved_theme: Option<String>,
}
impl Report {
    fn add(&mut self, id: &str, name: &str, info: &str) {
        self.rows.push(Row {
            id: err(id),
            name: err(name),
            info: err(info),
        })
    }
    fn option(&mut self, name: &str, yes: bool) {
        if yes {
            self.options.push(err(name))
        }
    }
}
#[derive(Deserialize, Clone, Copy)]
enum Section {
    Power,
    Processes,
    Startup,
    Network,
    Wifi,
    Bluetooth,
    Dns,
    Connections,
    Battery,
    Compatibility,
    Pacman,
    Flatpak,
    Aur,
    Updates,
    Packages,
    Details,
    BuildFile,
    Cleaner,
    Diagnostics,
    Backups,
    Export,
    Verify,
    Themes,
    Logs,
    Snapshots,
}
#[derive(Deserialize, Clone, Copy)]
enum Action {
    ExportTheme,
    JoinWifi,
    ScanBluetooth,
    Bond,
    Wallpaper,
    Profile,
    Governor,
    Terminate,
    Startup,
    Wifi,
    Connect,
    Disconnect,
    Bluetooth,
    Pair,
    Unpair,
    Dns,
    Limit,
    Install,
    Remove,
    Upgrade,
    FlatInstall,
    FlatRemove,
    FlatUpdate,
    Clean,
    ResetFailed,
    Backup,
    Scheduled,
    Restore,
    Import,
    Theme,
    Snapshot,
    SaveKey,
    ForgetKey,
    AutoStart,
}
fn inspect_inner(section: Section, q: &str) -> Result<Report> {
    if q.len() > 250 || q.contains(['\0', '\n']) {
        return Err(err("Invalid query"));
    }
    let mut r = Report {
        supported: true,
        ..Default::default()
    };
    match section {
        Section::Power => {
            let p = run("powerprofilesctl", &["list"]).unwrap_or_default();
            r.text = p.clone();
            for name in ["performance", "balanced", "power-saver"] {
                r.option(name, p.contains(&format!("{name}:")))
            }
            let list = read("/sys/devices/system/cpu/cpufreq/policy0/scaling_available_governors");
            let policies = dirs("/sys/devices/system/cpu/cpufreq")
                .into_iter()
                .filter(|p| {
                    p.file_name()
                        .is_some_and(|n| n.to_string_lossy().starts_with("policy"))
                })
                .map(|p| read(p.join("scaling_available_governors")))
                .collect::<Vec<_>>();
            for g in list.split_whitespace().filter(|g| {
                policies
                    .iter()
                    .all(|list| list.split_whitespace().any(|s| s == *g))
            }) {
                r.add(
                    g,
                    g,
                    &read("/sys/devices/system/cpu/cpufreq/policy0/scaling_governor"),
                )
            }
            r.supported = helper()
        }
        Section::Processes => {
            let uid = run("id", &["-u"])?;
            for l in run(
                "ps",
                &["-u", &uid, "-o", "pid=,pcpu=,rss=,comm=", "--sort=-rss"],
            )?
            .lines()
            .take(150)
            {
                let p: Vec<_> = l.split_whitespace().collect();
                if p.len() >= 4 {
                    r.add(
                        p[0],
                        &p[3..].join(" "),
                        &format!(
                            "PID {} • {}% CPU • {} MiB",
                            p[0],
                            p[1],
                            p[2].parse::<u64>().unwrap_or(0) / 1024
                        ),
                    )
                }
            }
        }
        Section::Startup => {
            for p in dirs(home()?.join(".config/autostart")) {
                let n = p.file_name().unwrap().to_string_lossy();
                if valid(&n) && (n.ends_with(".desktop") || n.ends_with(".desktop.off")) {
                    r.add(
                        &n,
                        &n,
                        if n.ends_with(".off") {
                            "Disabled"
                        } else {
                            "Enabled"
                        },
                    )
                }
            }
        }
        Section::Network => {
            r.text = run("nmcli", &["device", "status"])?;
            r.option("wifi", r.text.contains("wifi"));
            r.option(
                "blue",
                run("bluetoothctl", &["show"]).is_ok_and(|s| s.contains("Controller")),
            );
            r.option("ip", has("ip"))
        }
        Section::Wifi => {
            let list = run(
                "nmcli",
                &[
                    "-t",
                    "--escape",
                    "no",
                    "-f",
                    "BSSID,SIGNAL,SECURITY,SSID",
                    "device",
                    "wifi",
                    "list",
                ],
            )?;
            for l in list.lines() {
                if let Some(mac) = l.get(..17).filter(|s| hardware_address(s)) {
                    let mut fields = l.get(18..).unwrap_or("").splitn(3, ':');
                    let signal = fields.next().unwrap_or("");
                    let security = fields.next().filter(|s| !s.is_empty()).unwrap_or("Open");
                    let name = fields.next().filter(|s| !s.is_empty()).unwrap_or("Hidden");
                    r.add(mac, name, &format!("{mac} · {signal}% · {security}"));
                }
            }
            r.option("terminal", has("xdg-terminal-exec"));
        }
        Section::Connections | Section::Dns => {
            for l in run(
                "nmcli",
                &["-t", "-f", "UUID,TYPE,NAME", "connection", "show"],
            )?
            .lines()
            {
                let p: Vec<_> = l.splitn(3, ':').collect();
                if p.len() == 3
                    && ["802-11-wireless", "802-3-ethernet", "wifi", "ethernet"].contains(&p[1])
                {
                    r.add(p[0], p[2], p[1])
                }
            }
            r.text = run(
                "nmcli",
                &[
                    "-f",
                    "GENERAL.DEVICE,IP4.ADDRESS,IP4.DNS,IP6.ADDRESS,IP6.DNS",
                    "device",
                    "show",
                ],
            )?
        }
        Section::Bluetooth => {
            r.text = run("bluetoothctl", &["show"])?;
            r.supported = r.text.contains("Powered: yes");
            r.option("terminal", has("xdg-terminal-exec"));
            for l in run("bluetoothctl", &["devices"])?.lines() {
                let a: Vec<_> = l.splitn(3, ' ').collect();
                if a.len() == 3 {
                    r.add(a[1], a[2], a[1])
                }
            }
        }
        Section::Battery => {
            r.supported = helper() && monitor::threshold_device().is_some();
            r.text = events("Battery")?
        }
        Section::Compatibility => {
            for cmd in [
                "powerprofilesctl",
                "nmcli",
                "bluetoothctl",
                "pacman",
                "flatpak",
                "paru",
                "yay",
                "snapper",
                "hyprctl",
                "secret-tool",
                "checkupdates",
                "paccache",
                "smartctl",
                "swww",
                "gsettings",
                "curl",
            ] {
                r.add(cmd, cmd, if has(cmd) { "Installed" } else { "Unavailable" })
            }
            r.option("helper", helper());
            r.text = if home()?
                .join(".config/autostart/ryoku-control-center.desktop")
                .exists()
            {
                "Enabled"
            } else {
                "Disabled"
            }
            .into()
        }
        Section::Pacman
        | Section::Flatpak
        | Section::Aur
        | Section::Updates
        | Section::Packages
        | Section::Details
        | Section::BuildFile => packages::query(section, q, &mut r)?,
        Section::Cleaner | Section::Diagnostics | Section::Logs | Section::Snapshots => {
            diagnostics::query(section, &mut r)?
        }
        Section::Backups | Section::Export | Section::Verify | Section::Themes => {
            config::query(section, q, &mut r)?
        }
    }
    Ok(r)
}
fn change_inner(a: Action, v: &str, x: &str, confirmed: bool) -> Result<String> {
    if !confirmed || x.len() > 4096 || v.len() > 4_000_000 || v.contains('\0') {
        return Err(err("Confirmation or input invalid"));
    }
    if !matches!(
        a,
        Action::Theme
            | Action::ExportTheme
            | Action::ScanBluetooth
            | Action::Import
            | Action::Backup
            | Action::Scheduled
            | Action::Upgrade
            | Action::FlatUpdate
            | Action::ResetFailed
            | Action::Snapshot
    ) && !valid(v)
    {
        return Err(err("Invalid identifier"));
    }
    let ok = match a {
        Action::Profile if ["performance", "balanced", "power-saver"].contains(&v) => {
            run("powerprofilesctl", &["set", v])
        }
        Action::Wallpaper => {
            let p = home()?.join("Pictures/Wallpapers").join(v);
            if p.is_symlink()
                || !p.is_file()
                || !matches!(
                    p.extension().and_then(|s| s.to_str()),
                    Some("png" | "jpg" | "jpeg" | "webp")
                )
            {
                return Err(err("Unsupported wallpaper"));
            }
            run("swww", &["img", p.to_str().ok_or("Invalid path")?])
        }
        Action::Governor => elevate("governor", v),
        Action::Limit => {
            let device = monitor::threshold_device().ok_or("Unsupported charge controller")?;
            elevate("limit", &format!("{device}:{v}"))
        }
        Action::Terminate
            if v.parse::<u32>()
                .is_ok_and(|n| n > 1 && n != std::process::id()) =>
        {
            run("kill", &["-TERM", "--", v])
        }
        Action::Startup if v.ends_with(".desktop") || v.ends_with(".desktop.off") => {
            let base = home()?.join(".config/autostart");
            let dest = base.join(
                v.strip_suffix(".off")
                    .map(err)
                    .unwrap_or_else(|| format!("{v}.off")),
            );
            if dest.exists() {
                return Err(err("Destination exists"));
            }
            fs::rename(base.join(v), dest).map_err(err)?;
            Ok(String::new())
        }
        Action::AutoStart if ["on", "off"].contains(&v) => config::autostart(v),
        Action::Wifi if ["on", "off"].contains(&v) => run("nmcli", &["radio", "wifi", v]),
        Action::Connect | Action::Disconnect if v.len() == 36 => run(
            "nmcli",
            &[
                "-w",
                "25",
                "connection",
                if matches!(a, Action::Connect) {
                    "up"
                } else {
                    "down"
                },
                "uuid",
                v,
            ],
        ),
        Action::Bluetooth if ["on", "off"].contains(&v) => run("bluetoothctl", &["power", v]),
        Action::JoinWifi if hardware_address(v) => {
            terminal(&["/usr/bin/nmcli", "--ask", "device", "wifi", "connect", v])
        }
        Action::ScanBluetooth => run("bluetoothctl", &["--timeout", "10", "scan", "on"]),
        Action::Bond if hardware_address(v) => terminal(&[
            "/usr/bin/bluetoothctl",
            "--agent",
            "KeyboardDisplay",
            "pair",
            v,
        ]),
        Action::Pair | Action::Unpair if hardware_address(v) => run(
            "bluetoothctl",
            &[
                if matches!(a, Action::Pair) {
                    "connect"
                } else {
                    "disconnect"
                },
                v,
            ],
        ),
        Action::Dns if v.len() == 36 => {
            let mut a = vec![];
            let mut b = vec![];
            for ip in x.split_whitespace() {
                if ip.parse::<std::net::IpAddr>().map_err(err)?.is_ipv4() {
                    a.push(ip)
                } else {
                    b.push(ip)
                }
            }
            if a.len() + b.len() > 6 {
                return Err(err("Maximum six servers"));
            }
            run(
                "nmcli",
                &[
                    "connection",
                    "modify",
                    "uuid",
                    v,
                    "ipv4.ignore-auto-dns",
                    if a.is_empty() { "no" } else { "yes" },
                    "ipv4.dns",
                    &a.join(","),
                    "ipv6.ignore-auto-dns",
                    if b.is_empty() { "no" } else { "yes" },
                    "ipv6.dns",
                    &b.join(","),
                ],
            )?;
            Ok(err("Saved. Reconnect the profile to use the new DNS."))
        }
        Action::Install
        | Action::Remove
        | Action::Upgrade
        | Action::FlatInstall
        | Action::FlatRemove
        | Action::FlatUpdate => packages::apply(a, v),
        Action::ResetFailed => run("systemctl", &["--user", "reset-failed"]),
        Action::Clean if ["cache", "journal"].contains(&v) => elevate(v, ""),
        Action::Snapshot => run(
            "snapper",
            &[
                "-c",
                "root",
                "create",
                "--description",
                "Ryoku restore point",
                "--print-number",
            ],
        ),
        Action::ExportTheme
        | Action::Theme
        | Action::Backup
        | Action::Scheduled
        | Action::Restore
        | Action::Import => config::apply(a, v, x),
        Action::SaveKey | Action::ForgetKey => assistant::secret(a, v, x),
        _ => Err(err("Unsupported action or invalid value")),
    }?;
    Ok(if ok.is_empty() { err("Completed") } else { ok })
}
#[test]
fn arguments() {
    for bad in ["../x", "--help", "foo bar", "x;y", "$(id)", ""] {
        assert!(!valid(bad))
    }
    assert!(valid("org.example.App"));
    assert!(hardware_address("aa:bb:cc:dd:ee:00"));
    assert!(!hardware_address("aa:bb:cc:dd:ee:gg"));
    assert!(change_inner(Action::Limit, "80", "", false).is_err());
}

mod assistant;
mod config;
#[cfg(feature = "desktop")]
mod desktop;
mod diagnostics;
mod monitor;
mod packages;
#[cfg(feature = "desktop")]
pub use desktop::run as launch;
#[cfg(test)]
mod recovery_tests;
