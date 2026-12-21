use super::*;
use serde_json::{json, Value};
use sha2::{Digest, Sha256};
pub(super) fn redact(s: &str) -> String {
    let sensitive=regex::Regex::new(r"(?i)(bearer|password|passwd|session|secret|token|cookie|api[-_ ]?key|authorization|private.key|sk-[a-z0-9]|AIza)").unwrap();
    let identifiers=regex::Regex::new(r"(?i)(/home/[^/\s]+|[\w.+-]+@[\w.-]+|(?:\d{1,3}\.){3}\d{1,3}|(?:[a-f\d]{1,4}:){2,}[a-f:\d]+|https?://\S+|[a-z0-9_-]{36,})").unwrap();
    s.lines()
        .map(|l| {
            if sensitive.is_match(l) {
                err("[sensitive line removed]")
            } else {
                identifiers.replace_all(l, "[redacted]").into_owned()
            }
        })
        .collect::<Vec<_>>()
        .join("\n")
}
fn target(p: &str, url: &str) -> Result<(String, String)> {
    let u = match p {
        "Ollama" => "http://127.0.0.1:11434/v1/chat/completions",
        "OpenAI" => "https://api.openai.com/v1/chat/completions",
        "Claude" => "https://api.anthropic.com/v1/messages",
        "Gemini" => "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
        "Custom"
            if url.len() < 300
                && regex::Regex::new(
                    r"^https://[a-zA-Z0-9.-]+(:[0-9]{1,5})?/[a-zA-Z0-9_./-]+$",
                )
                .unwrap()
                .is_match(url) =>
        {
            url
        }
        _ => {
            return Err(err(
                "Use a complete HTTPS chat endpoint without credentials or query parameters",
            ))
        }
    };
    Ok((err(u), format!("{p}-{:x}", Sha256::digest(u.as_bytes()))))
}
pub(super) fn secret(a: Action, p: &str, x: &str) -> Result<String> {
    let (url, key) = x.split_once('\n').ok_or("Missing key input")?;
    let (_, id) = target(p, url)?;
    if matches!(a, Action::ForgetKey) {
        run("secret-tool", &["clear", "application", ID, "target", &id])?;
        return Ok(err("Key cleared"));
    }
    if key.is_empty() || key.len() > 1024 || !key.bytes().all(|b| b.is_ascii_graphic()) {
        return Err(err("Invalid key"));
    }
    execute(
        "secret-tool",
        &[
            "store",
            "--label=Ryoku assistant",
            "application",
            ID,
            "target",
            &id,
        ],
        Some(key),
        90,
    )?;
    Ok(err("Key stored in Secret Service"))
}
pub(super) fn ask(
    provider: &str,
    endpoint: &str,
    model: &str,
    prompt: &str,
    consent: bool,
) -> Result<String> {
    if !consent
        || prompt.trim().is_empty()
        || prompt.len() > 24000
        || model.len() > 160
        || model.is_empty()
        || model.chars().any(char::is_control)
    {
        return Err(err("Review the prompt and model before sending"));
    }
    let (url, id) = target(provider, endpoint)?;
    // ureq needs an explicit provider with rustls-no-provider. Revisit when moving to rustls 0.24.
    #[allow(deprecated)]
    let _ = rustls::crypto::ring::default_provider().install_default();
    let agent = ureq::Agent::config_builder()
        .proxy(None)
        .max_redirects(0)
        .timeout_global(Some(std::time::Duration::from_secs(120)))
        .build()
        .new_agent();
    let mut request = agent.post(&url);
    let key = if provider == "Ollama" {
        String::new()
    } else {
        run("secret-tool", &["lookup", "application", ID, "target", &id])?
    };
    if provider == "Claude" {
        request = request
            .header("x-api-key", &key)
            .header("anthropic-version", "2023-06-01")
    } else if !key.is_empty() {
        request = request.header("Authorization", format!("Bearer {key}"))
    }
    let mut res=request.send_json(json!({"model":model,"max_tokens":1200,"messages":[{"role":"user","content":redact(prompt)}]})).map_err(|_|err("Request failed. Check the model, credential and endpoint."))?;
    if !res.status().is_success() {
        return Err(err("Provider declined this request"));
    }
    let body: Value = res
        .body_mut()
        .with_config()
        .limit(2_000_000)
        .read_json()
        .map_err(|_| err("Unsupported response"))?;
    let text = body
        .pointer(if provider == "Claude" {
            "/content/0/text"
        } else {
            "/choices/0/message/content"
        })
        .and_then(Value::as_str)
        .ok_or("No response text")?;
    Ok(if key.is_empty() {
        err(text)
    } else {
        text.replace(&key, "[removed]")
    })
}
#[test]
fn privacy() {
    let s = redact("token=private\n/home/user/test\n10.0.0.1\nfoo@example.com");
    for word in ["user", "private", "10.0", "example"] {
        assert!(!s.contains(word))
    }
    assert!(target("Custom", "https://x@y/chat").is_err());
    assert!(ask("OpenAI", "", "test", "private", false).is_err());
}
