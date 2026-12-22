import { translator } from "./locale";
import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { native, inspect, change, type Props } from "./api";
export default function Assistant({ prefs, set }: Props) {
  const tr = translator(prefs.lang);
  const [p, provider] = useState("Ollama"),
    [endpoint, url] = useState(""),
    [model, modelName] = useState(""),
    [prompt, edit] = useState(""),
    [key, secret] = useState(""),
    [result, output] = useState(""),
    [busy, wait] = useState(false),
    [consent, allow] = useState(false);
  async function run(fn: () => Promise<string>) {
    wait(true);
    try {
      output(await fn());
    } catch (e) {
      output(String(e));
    } finally {
      wait(false);
      secret("");
      allow(false);
    }
  }
  return (
    <section className="card stack">
      <div className="row">
        <h2>{tr("Linux assistant")}</h2>
        <label className="flex items-center gap-3">
          {tr("Enable assistant")}
          <input
            type="checkbox"
            checked={prefs.ai}
            onChange={(e) => set({ ai: e.target.checked })}
          />
        </label>
      </div>
      <p>
        {tr(
          "Ask about errors, shell commands or performance. Answers are plain text. Nothing runs automatically.",
        )}
      </p>
      {prefs.ai && (
        <fieldset
          disabled={!native || busy}
          className="stack"
          onChange={() => allow(false)}
        >
          <div className="grid2">
            <select
              aria-label="Provider"
              value={p}
              onChange={(e) => {
                provider(e.target.value);
                secret("");
                modelName("");
              }}
            >
              {["Ollama", "OpenAI", "Claude", "Gemini", "Custom"].map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
            <input
              placeholder="Model ID"
              value={model}
              onChange={(e) => modelName(e.target.value)}
            />
          </div>
          {p === "Custom" && (
            <input
              placeholder="https://host/v1/chat/completions"
              value={endpoint}
              onChange={(e) => url(e.target.value)}
            />
          )}
          {p !== "Ollama" && (
            <div className="row">
              <input
                type="password"
                autoComplete="off"
                placeholder="API key"
                value={key}
                onChange={(e) => secret(e.target.value)}
              />
              <button
                disabled={!key}
                onClick={() =>
                  run(() => change("SaveKey", p, endpoint + "\n" + key))
                }
              >
                {tr("Store in keyring")}
              </button>
              <button
                onClick={() => {
                  if (window.confirm("Clear the stored key for " + p + "?"))
                    run(() => change("ForgetKey", p, endpoint + "\n"));
                }}
              >
                {tr("Forget key")}
              </button>
            </div>
          )}
          <textarea
            rows={8}
            value={prompt}
            placeholder="What would you like to understand?"
            onChange={(e) => edit(e.target.value)}
          />
          <button
            onClick={() =>
              run(async () => {
                const logs = (await inspect("Logs")).text;
                edit(prompt + "\n" + logs);
                return "Review the selected lines and remove anything sensitive.";
              })
            }
          >
            {tr("Append recent user journal warnings for review")}
          </button>
        </fieldset>
      )}
      {prefs.ai && (
        <>
          <label className="flex gap-3">
            <input
              type="checkbox"
              disabled={!native || busy}
              checked={consent}
              onChange={(e) => allow(e.target.checked)}
            />
            {tr("I reviewed the text above and approve sending it to")}{" "}
            {p === "Custom"
              ? endpoint
              : p === "Ollama"
                ? "local Ollama on port 11434"
                : p}
            {tr(". Automatic filtering can miss secrets.")}
          </label>
          <button
            disabled={!native || busy || !model || !prompt || !consent}
            className="primary"
            onClick={() =>
              run(() =>
                invoke<string>("ask", {
                  provider: p,
                  endpoint,
                  model,
                  prompt,
                  consent,
                }),
              )
            }
          >
            {busy ? tr("Working…") : tr("Send reviewed text")}
          </button>
          {result && <pre>{result}</pre>}
        </>
      )}
    </section>
  );
}
