use super::*;
fn aur() -> Result<&'static str> {
    ["paru", "yay"]
        .into_iter()
        .find(|s| has(s))
        .ok_or(err("Install paru or yay for AUR inspection"))
}
pub(super) fn query(section: Section, q: &str, r: &mut Report) -> Result<()> {
    match section {
        Section::Packages => {
            r.text = events("Package")?;
            if has("pacman") {
                r.text.push_str("\n\nPacman log\n");
                r.text.push_str(
                    &run("tail", &["-n", "70", "/var/log/pacman.log"]).unwrap_or_default(),
                )
            }
        }
        Section::Updates => {
            if !has("checkupdates") {
                return Err(err("Install pacman-contrib to check Arch updates"));
            }
            let result = Command::new("/usr/bin/timeout")
                .args(["120", "/usr/bin/checkupdates"])
                .env("PATH", "/usr/bin:/bin")
                .output()
                .map_err(err)?;
            if !matches!(result.status.code(), Some(0 | 2)) {
                return Err(err("checkupdates failed. Check mirror connectivity."));
            }
            for l in String::from_utf8_lossy(&result.stdout).lines() {
                if let Some((id, info)) = l.split_once(' ') {
                    r.add(id, id, info)
                }
            }
            r.supported = helper() && has("xdg-terminal-exec")
        }
        Section::Pacman | Section::Aur => {
            let is_aur = matches!(section, Section::Aur);
            let cmd = if is_aur { aur()? } else { "pacman" };
            if !has(cmd) {
                return Err(err("Pacman is unavailable"));
            }
            r.supported = !is_aur && helper() && has("xdg-terminal-exec");
            if !q.is_empty() && !valid(q) {
                return Err(err("Use a package name or keyword"));
            }
            let output = if q.is_empty() {
                if is_aur {
                    return Ok(());
                }
                run(cmd, &["-Q"])?
            } else if is_aur {
                run(cmd, &["-Ss", "--aur", "--", q])?
            } else {
                run(cmd, &["-Ss", "--", &regex::escape(q)])?
            };
            for line in output
                .lines()
                .filter(|l| !l.starts_with(char::is_whitespace))
                .take(if q.is_empty() { usize::MAX } else { 150 })
            {
                let id = line
                    .split_whitespace()
                    .next()
                    .unwrap_or("")
                    .rsplit('/')
                    .next()
                    .unwrap_or("");
                if valid(id) {
                    r.add(id, id, line)
                }
            }
        }
        Section::Flatpak => {
            if !has("flatpak") {
                return Err(err("Flatpak is unavailable"));
            }
            let output = if q.is_empty() {
                run(
                    "flatpak",
                    &[
                        "list",
                        "--user",
                        "--app",
                        "--columns=application,name,version",
                    ],
                )?
            } else {
                if !valid(q) {
                    return Err(err("Enter one search keyword"));
                }
                run(
                    "flatpak",
                    &["search", "--columns=application,name,description", q],
                )?
            };
            for l in output
                .lines()
                .take(if q.is_empty() { usize::MAX } else { 150 })
            {
                let a: Vec<_> = l.splitn(3, '\t').collect();
                if a.len() == 3 && valid(a[0]) && a[0].contains('.') {
                    r.add(a[0], a[1], a[2])
                }
            }
        }
        Section::BuildFile if valid(q) => r.text = run(aur()?, &["-Gp", "--", q])?,
        Section::Details => {
            let (kind, id) = q.split_once('/').ok_or("Missing source")?;
            if !valid(id) {
                return Err(err("Invalid package name"));
            }
            r.text = match kind {
                "Pacman" => run("pacman", &["-Si", "--", id])
                    .or_else(|_| run("pacman", &["-Qi", "--", id]))?,
                "Flatpak" => run("flatpak", &["info", "--user", id])
                    .or_else(|_| run("flatpak", &["remote-info", "--user", "flathub", id]))?,
                "Aur" => run(aur()?, &["-Si", "--aur", "--", id])?,
                _ => return Err(err("Unknown source")),
            }
        }
        _ => return Err(err("Invalid package request")),
    }
    Ok(())
}
pub(super) fn apply(a: Action, v: &str) -> Result<String> {
    let (op, args) = match a {
        Action::Install => ("install", vec![]),
        Action::Remove => ("remove", vec![]),
        Action::Upgrade => ("upgrade", vec![]),
        Action::FlatInstall => (
            "flat-install",
            vec!["install", "--user", "--noninteractive", "flathub", v],
        ),
        Action::FlatRemove => (
            "flat-remove",
            vec!["uninstall", "--user", "--noninteractive", v],
        ),
        Action::FlatUpdate => ("flat-update", vec!["update", "--user", "--noninteractive"]),
        _ => return Err(err("Unknown transaction")),
    };
    if args.is_empty() {
        if !helper() {
            return Err(err("Polkit helper unavailable"));
        }
        let mut terminal = Command::new("/usr/bin/xdg-terminal-exec")
            .args(["/usr/bin/pkexec", HELPER, op, v])
            .spawn()
            .map_err(err)?;
        std::thread::spawn(move || {
            let _ = terminal.wait();
        });
        history("Package", &format!("Requested in terminal: {op} {v}"))?;
        return Ok(err("Terminal requested. Review the transaction and progress there. Check the Pacman log for its outcome."));
    }
    let out = execute("flatpak", &args, None, 3600)?;
    history("Package", &format!("Completed {op} {v}"))?;
    Ok(out)
}
