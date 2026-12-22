//! Integration test under a private, disposable HOME, without touching a desktop.
use super::*;

#[test]
fn local_backup_roundtrip() {
    let dir = tempfile::tempdir().unwrap();
    // Give only the child process the temporary environment.
    let child = Command::new(std::env::current_exe().unwrap())
        .args(["--exact", "recovery_tests::fixture", "--nocapture"])
        .env("HOME", dir.path())
        .env("RYOKU_TEST_ROOT", dir.path())
        .output()
        .unwrap();
    assert!(
        child.status.success(),
        "{}",
        String::from_utf8_lossy(&child.stderr)
    );
    assert!(dir.path().join("passed").exists());
}

#[test]
fn fixture() {
    let Some(root) = std::env::var_os("RYOKU_TEST_ROOT") else {
        return;
    };
    let root = PathBuf::from(root);
    assert_eq!(home().unwrap(), root);
    assert!(fs::read_dir(&root).unwrap().next().is_none());
    let kitty = root.join(".config/kitty/kitty.conf");
    fs::create_dir_all(kitty.parent().unwrap()).unwrap();
    fs::write(&kitty, "# original\n").unwrap();
    let id = change_inner(Action::Backup, "", "", true).unwrap();
    let raw = serde_json::json!({"name":"Test","bg":"#112233","accent":"#667788","fg":"#ffffff",
        "animations":true,"binding":false,"border":2,"gaps":12,"font":"Monospace","gtk":"Adwaita","icons":"Adwaita","cursor":"Adwaita","targets":["Kitty"]});
    let mut bad = raw.clone();
    bad["exec"] = serde_json::json!("forbidden");
    assert!(change_inner(Action::Theme, &bad.to_string(), "", true).is_err());
    assert_eq!(read(&kitty), "# original");
    change_inner(Action::ExportTheme, &raw.to_string(), "", true).unwrap();
    assert_eq!(dirs(data().unwrap().join("exports")).len(), 1);
    change_inner(Action::Theme, &raw.to_string(), "", true).unwrap();
    assert!(read(&kitty).contains("background #112233"));
    let saved = inspect_inner(Section::Themes, "")
        .unwrap()
        .saved_theme
        .unwrap();
    assert_eq!(
        serde_json::from_str::<serde_json::Value>(&saved).unwrap(),
        raw
    );
    inspect_inner(Section::Verify, &id).unwrap();
    change_inner(Action::Restore, &id, "", true).unwrap();
    assert_eq!(fs::read_to_string(&kitty).unwrap(), "# original\n");
    assert!(!root.join(".config/ryoku/theme.json").exists());
    let file = root.join(".local/share/ryoku/versions").join(&id);
    fs::write(&file, read(&file).replace("original", "tampered")).unwrap();
    assert!(change_inner(Action::Restore, &id, "", true).is_err());
    // A theme must never push the current config over the restore limit.
    let oversized = "#".repeat(1 << 20);
    fs::write(&kitty, &oversized).unwrap();
    let before = dirs(data().unwrap().join("versions")).len();
    assert!(change_inner(Action::Theme, &raw.to_string(), "", true)
        .unwrap_err()
        .contains("1 MiB"));
    assert_eq!(fs::read_to_string(&kitty).unwrap(), oversized);
    assert_eq!(dirs(data().unwrap().join("versions")).len(), before);
    assert!(!root.join(".config/ryoku/theme.json").exists());
    history("Package", "roundtrip").unwrap();
    assert!(events("Package").unwrap().contains("roundtrip"));
    fs::write(root.join("passed"), "ok").unwrap();
}
