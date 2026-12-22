use super::*;
use std::sync::Mutex;
async fn worker<T: Send + 'static>(f: impl FnOnce() -> Result<T> + Send + 'static) -> Result<T> {
    tauri::async_runtime::spawn_blocking(f).await.map_err(err)?
}
static STATE: std::sync::OnceLock<Mutex<monitor::Monitor>> = std::sync::OnceLock::new();
#[tauri::command]
async fn snapshot() -> Result<serde_json::Value> {
    worker(|| {
        STATE
            .get_or_init(Default::default)
            .lock()
            .map_err(err)?
            .sample()
    })
    .await
}
#[tauri::command]
async fn inspect(section: Section, query: String) -> Result<Report> {
    worker(move || inspect_inner(section, &query)).await
}
#[tauri::command]
async fn change(action: Action, value: String, extra: String, confirmed: bool) -> Result<String> {
    static LOCK: Mutex<()> = Mutex::new(());
    worker(move || {
        let _guard = LOCK
            .try_lock()
            .map_err(|_| err("Another change is running"))?;
        let result = change_inner(action, &value, &extra, confirmed)?;
        if matches!(action, Action::Profile) {
            if let Some(state) = STATE.get() {
                state.lock().map_err(err)?.invalidate_profile();
            }
        }
        Ok(result)
    })
    .await
}
#[tauri::command]
async fn ask(
    provider: String,
    endpoint: String,
    model: String,
    prompt: String,
    consent: bool,
) -> Result<String> {
    worker(move || assistant::ask(&provider, &endpoint, &model, &prompt, consent)).await
}
pub fn run() {
    if !cfg!(target_os = "linux") || run_uid().is_err() {
        eprintln!("Ryoku requires a non-root Linux session");
        std::process::exit(1)
    }
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![snapshot, inspect, change, ask])
        .run(tauri::generate_context!())
        .expect("Unable to start Ryoku");
}
fn run_uid() -> Result<()> {
    if super::run("id", &["-u"])?.parse::<u32>().map_err(err)? == 0 {
        Err(err("root"))
    } else {
        Ok(())
    }
}
