fn main() {
    #[cfg(feature = "desktop")]
    {
        let app =
            tauri_build::AppManifest::new().commands(&["snapshot", "inspect", "change", "ask"]);
        tauri_build::try_build(
            tauri_build::Attributes::new()
                .app_manifest(app)
                .windows_attributes(
                    tauri_build::WindowsAttributes::new().window_icon_path("icons/icon.ico"),
                ),
        )
        .expect("Ryoku permission and asset setup failed");
    }
}
