use super::*;
use std::collections::BTreeMap;
const MAX_CONFIG_BYTES: usize = 1 << 20;
const PATHS: [&str; 9] = [
    "hypr/hyprland.conf",
    "kitty/kitty.conf",
    "waybar/style.css",
    "wofi/style.css",
    "rofi/config.rasi",
    "gtk-3.0/settings.ini",
    "gtk-4.0/settings.ini",
    "ryoku/theme.json",
    "hypr/ryoku.conf",
];
#[derive(Serialize, Deserialize)]
#[serde(deny_unknown_fields, rename_all = "camelCase")]
struct Theme {
    name: String,
    bg: String,
    fg: String,
    accent: String,
    gaps: u8,
    border: u8,
    animations: bool,
    font: String,
    gtk: String,
    icons: String,
    cursor: String,
    binding: bool,
    targets: Vec<String>,
}
fn color(s: &str) -> bool {
    s.len() == 7 && s.starts_with('#') && s[1..].bytes().all(|b| b.is_ascii_hexdigit())
}
fn label(s: &str) -> bool {
    !s.trim().is_empty()
        && s.len() <= 64
        && s.bytes()
            .all(|b| b.is_ascii_alphanumeric() || b" ._-".contains(&b))
}
fn parse(raw: &str) -> Result<Theme> {
    let t: Theme = serde_json::from_str(raw).map_err(err)?;
    if ![&t.bg, &t.fg, &t.accent].iter().all(|s| color(s))
        || ![&t.name, &t.font, &t.gtk, &t.icons, &t.cursor]
            .iter()
            .all(|s| label(s))
        || t.gaps > 40
        || t.border > 10
        || t.targets.len() > 6
        || t.targets
            .iter()
            .any(|s| !["Hyprland", "Kitty", "Waybar", "Wofi", "Rofi", "GTK"].contains(&s.as_str()))
    {
        return Err(err("Theme contains unsupported fields or values"));
    }
    Ok(t)
}
type Files = BTreeMap<String, Option<String>>;
#[derive(Serialize, Deserialize)]
struct Backup {
    files: Files,
    hash: String,
}
fn digest(v: &Files) -> String {
    sha256_hex(&serde_json::to_vec(v).unwrap())
}
fn base() -> Result<PathBuf> {
    Ok(home()?.join(".config"))
}
fn path(root: &Path, key: &str) -> Result<PathBuf> {
    if !PATHS.contains(&key) {
        return Err(err("Unknown configuration path"));
    }
    let mut p = root.to_owned();
    if p.is_symlink() {
        return Err(err("Symlinked configuration root is unsupported"));
    }
    for part in key.split('/') {
        p.push(part);
        if p.is_symlink() {
            return Err(err(format!("Symlink skipped: {key}")));
        }
    }
    Ok(p)
}
fn collect(root: &Path, keys: impl IntoIterator<Item = impl AsRef<str>>) -> Result<Files> {
    let mut files = Files::new();
    for k in keys {
        let key = k.as_ref();
        let p = path(root, key)?;
        let value = if p.try_exists().map_err(err)? {
            if !p.is_file() || p.metadata().map_err(err)?.len() > MAX_CONFIG_BYTES as u64 {
                return Err(format!("Unsafe or large file: {key}"));
            }
            Some(fs::read_to_string(p).map_err(err)?)
        } else {
            None
        };
        files.insert(err(key), value);
    }
    Ok(files)
}
fn atomic(p: &Path, s: &str) -> Result<()> {
    let parent = p.parent().ok_or("Missing parent")?;
    fs::create_dir_all(parent).map_err(err)?;
    let mut tmp = tempfile::NamedTempFile::new_in(parent).map_err(err)?;
    tmp.write_all(s.as_bytes()).map_err(err)?;
    tmp.as_file().sync_all().map_err(err)?;
    tmp.persist(p).map_err(err)?;
    Ok(())
}
fn save(files: Files) -> Result<String> {
    let id = format!(
        "{}-{}.json",
        epoch(),
        SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .map_err(err)?
            .subsec_nanos()
    );
    let backup = Backup {
        hash: digest(&files),
        files,
    };
    atomic(
        &data()?.join("versions").join(&id),
        &serde_json::to_string(&backup).map_err(err)?,
    )?;
    Ok(id)
}
fn load(id: &str) -> Result<Files> {
    if !regex::Regex::new(r"^[0-9]{1,12}-[0-9]{1,9}\.json$")
        .unwrap()
        .is_match(id)
    {
        return Err(err("Invalid version"));
    }
    let file = data()?.join("versions").join(id);
    let meta = fs::symlink_metadata(&file).map_err(err)?;
    if !meta.is_file() || meta.len() > 60 * 1024 * 1024 {
        return Err(err("Unsafe backup"));
    }
    let b: Backup =
        serde_json::from_str(&fs::read_to_string(data()?.join("versions").join(id)).map_err(err)?)
            .map_err(err)?;
    if b.files
        .values()
        .flatten()
        .any(|v| v.len() > MAX_CONFIG_BYTES)
        || b.hash != digest(&b.files)
        || b.files.keys().any(|k| !PATHS.contains(&k.as_str()))
    {
        return Err(err("Integrity check failed"));
    }
    Ok(b.files)
}
fn commit(root: &Path, files: &Files) -> Result<()> {
    for (k, v) in files {
        let p = path(root, k)?;
        match v {
            Some(s) => atomic(&p, s)?,
            None if p.is_file() => fs::remove_file(&p).map_err(err)?,
            None => (),
        }
    }
    Ok(())
}
fn transaction(new: Files) -> Result<String> {
    let root = base()?;
    // Any committed file must remain small enough for the next restore point.
    for (key, contents) in &new {
        if contents
            .as_ref()
            .is_some_and(|s| s.len() > MAX_CONFIG_BYTES)
        {
            return Err(format!("Generated file exceeds 1 MiB: {key}"));
        }
    }
    let old = collect(&root, new.keys())?;
    let id = save(old.clone())?;
    if let Err(e) = commit(&root, &new) {
        commit(&root, &old)
            .map_err(|failure| format!("{e}. Rollback failed: {failure}. Restore {id}"))?;
        return Err(format!("{e}. Previous configuration restored."));
    }
    Ok(format!(
        "Saved. Recovery copy: {id}. Reload affected programs to see changes."
    ))
}
fn block(original: &str, body: &str, css: bool) -> Result<String> {
    let (start, end) = if css {
        ("/* Ryoku begin */", "/* Ryoku end */")
    } else {
        ("# Ryoku begin", "# Ryoku end")
    };
    let mut s = original.to_owned();
    if s.contains(start) || s.contains(end) {
        let (Some(a), Some(b)) = (s.find(start), s.find(end)) else {
            return Err(err("Broken Ryoku markers"));
        };
        if a > b || s.matches(start).count() != 1 || s.matches(end).count() != 1 {
            return Err(err("Ambiguous Ryoku markers"));
        }
        s.replace_range(a..b + end.len(), "");
    }
    Ok(format!("{}\n{start}\n{body}\n{end}\n", s.trim_end()))
}
fn gtk(old: &str, t: &Theme) -> String {
    let pairs = [
        ("gtk-theme-name", &t.gtk),
        ("gtk-icon-theme-name", &t.icons),
        ("gtk-cursor-theme-name", &t.cursor),
        ("gtk-font-name", &t.font),
    ];
    let mut found = false;
    let mut inside = false;
    let mut out = String::new();
    for l in old.lines() {
        if l.trim().starts_with('[') {
            inside = l.trim() == "[Settings]"
        }
        if inside
            && pairs
                .iter()
                .any(|(k, _)| l.split_once('=').is_some_and(|(key, _)| key.trim() == *k))
        {
            continue;
        }
        out.push_str(l);
        out.push('\n');
        if l.trim() == "[Settings]" {
            found = true;
            for (k, v) in pairs {
                out.push_str(&format!("{k}={v}\n"))
            }
        }
    }
    if !found {
        out.push_str("[Settings]\n");
        for (k, v) in pairs {
            out.push_str(&format!("{k}={v}\n"))
        }
    }
    out
}
fn render(t: &Theme) -> Result<Files> {
    let root = base()?;
    let mut files = Files::new();
    let (bg, fg, a, font) = (&t.bg, &t.fg, &t.accent, &t.font);
    for (index, target) in ["Hyprland", "Kitty", "Waybar", "Wofi", "Rofi", "GTK", "GTK"]
        .iter()
        .enumerate()
    {
        if !t.targets.iter().any(|v| v == target) {
            continue;
        }
        let k = PATHS[index];
        let source = collect(&root, [k])?;
        let old = source[k].as_deref().unwrap_or("");
        let value=match index{
 0=>{if old.is_empty(){return Err(err("Existing hyprland.conf required"))}
 let body=format!("general {{\n  gaps_in = {}\n  gaps_out = {}\n  border_size = {}\n  col.active_border = rgb({})\n}}\nanimations {{\n  enabled = {}\n}}\n{}",t.gaps/2,t.gaps,t.border,&a[1..],t.animations,if t.binding{"bind = SUPER SHIFT, F, fullscreen, 0"}else{""});
 let p=path(&root,PATHS[8])?;if p.exists()&&!read(&p).starts_with("# Managed by Ryoku"){return Err(err("hypr/ryoku.conf belongs to another application"))}
 files.insert(err(PATHS[8]),Some(format!("# Managed by Ryoku\n{body}\n")));
 block(old,"source = ~/.config/hypr/ryoku.conf",false)?},
 1=>block(old,&format!("background {bg}\nforeground {fg}\ncursor {a}\nselection_background {a}\nselection_foreground {bg}\nfont_family {font}"),false)?,
 2|3=>block(old,&format!("* {{ color: {fg}; font-family: \"{font}\"; }}\nwindow {{ background-color: {bg}; }}\nbutton.active, #entry:selected {{ background-color: {a}; color: {bg}; }}"),true)?,
 4=>block(old,&format!("* {{ background-color: {bg}; text-color: {fg}; font: \"{font} 11\"; }}\nelement selected {{ background-color: {a}; text-color: {bg}; }}"),true)?,
 _=>gtk(old,t)};
        files.insert(err(k), Some(value));
    }
    files.insert(err(PATHS[7]), Some(serde_json::to_string(t).map_err(err)?));
    Ok(files)
}
pub(super) fn apply(a: Action, v: &str, _x: &str) -> Result<String> {
    match a {
        Action::Backup => save(collect(&base()?, PATHS)?),
        Action::Scheduled => {
            let marker = data()?.join("last-backup");
            if epoch().saturating_sub(read(&marker).parse().unwrap_or(0)) < 86400 {
                return Ok(err("Not due"));
            }
            let id = save(collect(&base()?, PATHS)?)?;
            atomic(&marker, &epoch().to_string())?;
            Ok(id)
        }
        Action::Restore => transaction(load(v)?),
        Action::ExportTheme => {
            let theme = parse(v)?;
            let dir = data()?.join("exports");
            if dir.is_symlink() {
                return Err(err("Symlinked export directory"));
            }
            fs::create_dir_all(&dir).map_err(err)?;
            let mut file = tempfile::Builder::new()
                .prefix("ryoku-")
                .suffix(".json")
                .tempfile_in(&dir)
                .map_err(err)?;
            file.write_all(
                serde_json::to_string_pretty(&theme)
                    .map_err(err)?
                    .as_bytes(),
            )
            .map_err(err)?;
            file.as_file().sync_all().map_err(err)?;
            let (_, path) = file.keep().map_err(err)?;
            Ok(format!("Theme exported to {}", path.display()))
        }
        Action::Import => {
            let t = parse(v)?;
            transaction(BTreeMap::from([(
                err(PATHS[7]),
                Some(serde_json::to_string(&t).map_err(err)?),
            )]))
        }
        Action::Theme => transaction(render(&parse(v)?)?),
        _ => Err(err("Unknown configuration action")),
    }
}
pub(super) fn query(section: Section, q: &str, r: &mut Report) -> Result<()> {
    match section {
        Section::Backups => {
            let mut versions = dirs(data()?.join("versions"));
            versions.sort();
            for p in versions.iter().rev() {
                let id = p.file_name().unwrap().to_string_lossy();
                if id.ends_with(".json") && !p.is_symlink() && p.is_file() {
                    r.add(&id, &id, "Local recovery copy")
                }
            }
        }
        Section::Verify => {
            let f = load(q)?;
            r.text = format!(
                "SHA-256 verified\n{}",
                f.keys().cloned().collect::<Vec<_>>().join("\n")
            )
        }
        Section::Export => {
            let f = load(q)?;
            r.text = f
                .get(PATHS[7])
                .cloned()
                .flatten()
                .ok_or("This version has no portable theme")?;
            parse(&r.text)?;
        }
        Section::Themes => {
            let current = collect(&base()?, [PATHS[7]]);
            match current {
                Ok(mut files) => {
                    if let Some(saved) = files.remove(PATHS[7]).flatten() {
                        match parse(&saved) {
                            Ok(_) => r.saved_theme = Some(saved),
                            Err(e) => r.text = format!("Cannot load saved theme. {e}"),
                        }
                    }
                }
                Err(e) => r.text = format!("Cannot load saved theme. {e}"),
            }
            for (name, cmd) in [
                ("Hyprland", "hyprctl"),
                ("Kitty", "kitty"),
                ("Waybar", "waybar"),
                ("Rofi", "rofi"),
                ("Wofi", "wofi"),
                ("GTK", "gsettings"),
                ("Wallpaper", "swww"),
            ] {
                r.option(name, has(cmd))
            }
            for p in dirs(home()?.join("Pictures/Wallpapers")) {
                if p.extension()
                    .is_some_and(|e| matches!(e.to_str(), Some("png" | "jpg" | "jpeg" | "webp")))
                    && p.is_file()
                    && !p.is_symlink()
                {
                    let n = p.file_name().unwrap().to_string_lossy();
                    if valid(&n) {
                        r.add(&n, &n, "")
                    }
                }
            }
        }
        _ => (),
    }
    Ok(())
}
pub(super) fn autostart(v: &str) -> Result<String> {
    let p = base()?.join("autostart/ryoku-control-center.desktop");
    let entry="[Desktop Entry]\nName=Ryoku Control Center\nType=Application\nExec=/usr/bin/ryoku-control-center\n";
    if p.is_symlink() || (p.exists() && read(&p) != entry.trim()) {
        return Err(err("Unmanaged autostart entry"));
    }
    if v == "on" {
        if !has("ryoku-control-center") {
            return Err(err("Use the installed Arch package"));
        }
        atomic(&p, entry)?
    } else {
        fs::remove_file(p).map_err(err)?
    }
    Ok(err("Autostart updated"))
}
#[test]
fn block_replaces_only_owned_lines() {
    let s = block("foo", "bar", false).unwrap();
    assert_eq!(s, block(&s, "bar", false).unwrap());
    assert!(block("# Ryoku begin", "", false).is_err());
    assert!(!color("#fff;exec"));
    assert!(!label("a\nexec=x"));
}
#[test]
fn rollback_fixture() {
    let d = tempfile::tempdir().unwrap();
    let f = BTreeMap::from([(err(PATHS[0]), Some(err("test")))]);
    commit(d.path(), &f).unwrap();
    assert_eq!(collect(d.path(), [PATHS[0]]).unwrap(), f);
    assert!(path(d.path(), "../evil").is_err());
}
