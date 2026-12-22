import { translator } from "./locale";
import { useEffect, useRef, useState } from "react";
import { Check, Download, Upload, Paintbrush } from "lucide-react";
import { native, type Report } from "./api";
export type Perform = (
  a: string,
  label: string,
  v?: string,
  x?: string,
) => void;
const targets = ["Hyprland", "Kitty", "Waybar", "Rofi", "Wofi", "GTK"];
export const themes = [
  ["Ryoku Midnight", "#142326", "#d9f5e9", "#86e4be"],
  ["Sakura", "#322332", "#ffebec", "#ffafc5"],
  ["Arctic", "#e4edf3", "#162d43", "#72bcee"],
  ["Emerald", "#112d28", "#def9de", "#7ee59a"],
  ["Crimson", "#281d24", "#fae5d6", "#ff756f"],
].map(([name, bg, fg, accent]) => ({
  name,
  bg,
  fg,
  accent,
  animations: true,
  binding: false,
  border: 2,
  gaps: 12,
  font: "Monospace",
  gtk: "Adwaita",
  icons: "Adwaita",
  cursor: "Adwaita",
  targets: ["Kitty"],
}));
export function parseTheme(raw: string) {
  const input = JSON.parse(raw);
  if (
    !input ||
    typeof input !== "object" ||
    Object.keys(input).length !== Object.keys(themes[0]).length ||
    Object.entries(themes[0]).some(([k, v]) => typeof input[k] !== typeof v) ||
    !Array.isArray(input.targets) ||
    input.targets.length > 6 ||
    !input.targets.every((v: string) => targets.includes(v)) ||
    !["bg", "fg", "accent"].every((k) => /^#[a-f0-9]{6}$/i.test(input[k])) ||
    !["name", "gtk", "font", "icons", "cursor"].every(
      (k) =>
        input[k].trim().length > 0 && /^[a-z0-9 ._-]{1,64}$/i.test(input[k]),
    ) ||
    !Number.isInteger(input.border) ||
    !Number.isInteger(input.gaps) ||
    input.border < 0 ||
    input.border > 10 ||
    input.gaps < 0 ||
    input.gaps > 40
  )
    throw Error("Invalid Ryoku theme");
  return input as (typeof themes)[number];
}
export function download(text: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([text], { type: "application/json" }),
  );
  link.download = "ryoku-theme.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 3000);
}
export default function Themes({
  lang,
  r,
  perform,
}: {
  lang: Parameters<typeof translator>[0];
  r: Report;
  perform: Perform;
}) {
  const tr = translator(lang);
  const [t, setTheme] = useState(themes[0]),
    [msg, note] = useState(""),
    [wall, pick] = useState("");
  const touched = useRef(false);
  const edit = (next: typeof t) => {
    touched.current = true;
    setTheme(next);
  };
  useEffect(() => {
    if (!r.saved_theme || touched.current) return;
    try {
      setTheme(parseTheme(r.saved_theme));
    } catch {
      note(tr("Cannot load saved theme."));
    }
  }, [r.saved_theme]);
  const validLabels = [t.font, t.gtk, t.icons, t.cursor].every(
    (v) => v.trim().length > 0 && /^[a-z0-9 ._-]{1,64}$/i.test(v),
  );
  const change = (p: Partial<typeof t>) => edit({ ...t, ...p });
  const active = t.targets.filter((s) => r.options.includes(s));
  return (
    <>
      <div className="row">
        <div>
          <h2>{tr("Theme studio")}</h2>
          <p>{tr("Choose a palette and fine-tune your desktop.")}</p>
        </div>
        <div className="flex gap-2">
          <label className="file flex gap-2 items-center focus-within:ring-2">
            <Upload size={16} /> {tr("Import")}
            <input
              className="sr-only"
              type="file"
              accept=".json"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (f)
                  try {
                    if (f.size > 8192) throw Error("Too large");
                    edit(parseTheme(await f.text()));
                    note(tr("Loaded for preview"));
                  } catch {
                    note(
                      tr("Choose a valid Ryoku theme JSON file under 8 KiB."),
                    );
                  }
              }}
            />
          </label>
          <button
            disabled={!validLabels}
            onClick={() =>
              native
                ? perform(
                    "ExportTheme",
                    "Save this theme as JSON in the local Ryoku exports folder?",
                    JSON.stringify(t),
                  )
                : download(JSON.stringify(t, null, 2))
            }
          >
            <Download />
            {tr("Export")}
          </button>
        </div>
      </div>
      {msg && <p role="status">{msg}</p>}
      {!validLabels && (
        <p role="alert">
          {tr(
            "Use a nonblank name with letters, numbers, spaces, dots, underscores or hyphens.",
          )}
        </p>
      )}
      <div className="palettes">
        {themes.map((p) => (
          <button
            key={p.name}
            onClick={() => edit(p)}
            className={t.name === p.name ? "active" : ""}
          >
            <div className="flex -space-x-1">
              {[p.bg, p.fg, p.accent].map((c) => (
                <span key={c} className="swatch" style={{ background: c }} />
              ))}
            </div>
            {p.name}
            {t.name === p.name && <Check />}
          </button>
        ))}
      </div>
      <div
        className="land studio"
        style={{ "--theme": t.accent } as React.CSSProperties}
      >
        <div style={{ background: t.bg, color: t.fg }} className="demoBar">
          <b>一　 二　 三</b>
          <span>Ryoku</span>
          <span>◈　⌁</span>
        </div>
        <div className="mock" style={{ gap: t.gaps, padding: t.gaps + 8 }}>
          <div
            style={{
              background: t.bg,
              color: t.fg,
              border: t.border + "px solid " + t.accent,
            }}
          >
            <div className="row">
              <b>●　●　●</b>
              <small style={{ color: t.fg }}>Kitty</small>
            </div>
            <pre
              style={{
                background: "none",
                color: t.fg,
                padding: 0,
                fontFamily: t.font,
              }}
            >
              <b>ryoku ~</b> $ echo こんにちは{"\n"}こんにちは{"\n"}
              <b>ryoku ~</b> $ ▌
            </pre>
          </div>
          <div style={{ background: t.bg, color: t.fg }}>
            <Paintbrush style={{ color: t.accent }} />
            <h3>{t.name}</h3>
            <div className="flex gap-2">
              {[t.accent, t.fg, t.bg].map((c, i) => (
                <span
                  key={i}
                  className="swatch border"
                  style={{ background: c }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="grid2">
        <section className="card">
          <h3>{tr("Colors & layout")}</h3>
          {(["bg", "fg", "accent"] as const).map((k, i) => (
            <label className="line" key={k}>
              {[tr("Background"), tr("Text"), tr("Accent")][i]}
              <input
                type="color"
                value={t[k]}
                onChange={(e) => change({ [k]: e.target.value })}
              />
            </label>
          ))}
          {(["gaps", "border"] as const).map((k) => (
            <label className="line capitalize" key={k}>
              {k} · {t[k]} px
              <input
                type="range"
                min={0}
                max={k === "gaps" ? 40 : 10}
                value={t[k]}
                onChange={(e) => change({ [k]: +e.target.value })}
              />
            </label>
          ))}
          {(["animations", "binding"] as const).map((k) => (
            <label className="line" key={k}>
              {k === "animations"
                ? tr("Window animations")
                : tr("Super + Shift + F for fullscreen")}
              <input
                type="checkbox"
                checked={t[k]}
                onChange={(e) => change({ [k]: e.target.checked })}
              />
            </label>
          ))}
        </section>
        <section className="card">
          <h3>{tr("Desktop integration")}</h3>
          {(["font", "gtk", "icons", "cursor"] as const).map((k) => (
            <label key={k} className="line capitalize">
              {k}
              <input
                value={t[k]}
                maxLength={64}
                onChange={(e) => change({ [k]: e.target.value })}
              />
            </label>
          ))}
          <p className="my-3">
            {tr("Use installed names. Choose which configurations to write.")}
          </p>
          <div className="flex gap-2 flex-wrap">
            {targets.map((k) => (
              <button
                key={k}
                disabled={!r.options.includes(k)}
                className={t.targets.includes(k) ? "active" : ""}
                onClick={() =>
                  change({
                    targets: t.targets.includes(k)
                      ? t.targets.filter((a) => a !== k)
                      : [...t.targets, k],
                  })
                }
              >
                {k}
              </button>
            ))}
          </div>
        </section>
      </div>
      <div className="row">
        <small>
          {tr(
            "Ryoku saves a recovery copy before writing. Restart affected apps after applying.",
          )}
        </small>
        <button
          className="primary"
          disabled={!native || !active.length || !validLabels}
          onClick={() =>
            perform(
              "Theme",
              "Apply " + t.name + " to " + active.join(", ") + "?",
              JSON.stringify({ ...t, targets: active }),
            )
          }
        >
          {tr("Apply theme")}
        </button>
      </div>
      <div className="card row">
        <div>
          <h3>{tr("Wallpaper")}</h3>
          <p>{tr("Requires swww and images in ~/Pictures/Wallpapers.")}</p>
        </div>
        <select
          aria-label="Wallpaper"
          value={wall}
          onChange={(e) => pick(e.target.value)}
        >
          <option value="">{tr("Choose image")}</option>
          {r.rows.map((k) => (
            <option key={k.id}>{k.id}</option>
          ))}
        </select>
        <button
          disabled={!wall || !r.options.includes("Wallpaper")}
          onClick={() =>
            perform("Wallpaper", "Set " + wall + " as wallpaper?", wall)
          }
        >
          {tr("Set wallpaper")}
        </button>
      </div>
    </>
  );
}
