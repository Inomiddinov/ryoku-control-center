import { translator } from "./locale";
import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import { MotionConfig, motion } from "framer-motion";
import {
  LayoutDashboard,
  Activity,
  Palette,
  Blocks,
  Wifi,
  BatteryMedium,
  Brush,
  Stethoscope,
  Archive,
  Settings2,
  Sparkles,
  PanelLeft,
  Sun,
  Moon,
  RefreshCw,
  X,
  ArrowRight,
  Menu,
} from "lucide-react";
import "@fontsource-variable/manrope";
import "./style.css";
import {
  defaults,
  native,
  snapshot,
  inspect,
  change,
  languages,
  type Preferences,
  type Sample,
} from "./api";
import Dashboard from "./Dashboard";
import Panels from "./Panels";
const icons = [
  LayoutDashboard,
  Activity,
  Palette,
  Blocks,
  Wifi,
  BatteryMedium,
  Brush,
  Stethoscope,
  Archive,
  Sparkles,
  Settings2,
];
function App() {
  const [prefs, save] = useState<Preferences>(() => ({
    ...defaults,
    ...JSON.parse(localStorage.getItem("preferences") || "{}"),
  }));
  function set(p: Partial<Preferences>) {
    save((prev) => ({ ...prev, ...p }));
  }
  const [page, select] = useState(0),
    [small, collapse] = useState(false),
    [opened, toggle] = useState(false),
    [error, fail] = useState(""),
    [tick, update] = useState(0),
    [busy, spin] = useState(false);
  const [samples, record] = useState<Sample[]>([]),
    [updates, count] = useState<number>();
  const t = translator(prefs.lang);
  const titles = languages[prefs.lang] ?? languages.English;
  const go = (i: number) => {
    select(i);
    toggle(false);
    document.querySelector("main")?.scrollTo(0, 0);
  };
  const refresh = () => update((n) => n + 1);
  const check = () => {
    if (native)
      inspect("Updates")
        .then((r) => {
          count(r.rows.length);
        })
        .catch((e) => fail(String(e)));
  };
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    localStorage.setItem("preferences", JSON.stringify(prefs));
    document.documentElement.lang = {
      English: "en",
      "O‘zbekcha": "uz",
      Русский: "ru",
    }[prefs.lang];
    if (prefs.welcome) dialog.current?.showModal();
  }, [prefs]);
  useEffect(() => {
    if (!native) return;
    let active = true,
      busy = false;
    async function poll() {
      if (document.hidden || busy) return;
      busy = true;
      spin(true);
      try {
        const s = await snapshot();
        if (active) record((a) => [...a.slice(-89), s]);
      } catch (e) {
        if (active) fail(String(e));
      } finally {
        busy = false;
        if (active) spin(false);
      }
    }
    poll();
    const id = setInterval(poll, 1000 * prefs.interval);
    document.addEventListener("visibilitychange", poll);
    return () => {
      active = false;
      clearInterval(id);
      document.removeEventListener("visibilitychange", poll);
    };
  }, [tick, prefs.interval]);
  useEffect(() => {
    if (native && prefs.updates) {
      check();
      const id = setInterval(check, 3600000);
      return () => clearInterval(id);
    }
  }, [prefs.updates]);
  useEffect(() => {
    if (native && prefs.scheduled) {
      const run = () => change("Scheduled").catch((e) => fail(String(e)));
      run();
      const id = setInterval(run, 3600000);
      return () => clearInterval(id);
    }
  }, [prefs.scheduled]);
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.altKey && /^[0-9]$/.test(e.key)) go((Number(e.key) + 9) % 10);
      if (e.key === "Escape") toggle(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);
  const sample = samples.at(-1) ?? ({} as Sample);
  const props = { sample, samples, prefs, set, go, refresh, updates, check };
  return (
    <MotionConfig reducedMotion={prefs.reduced ? "always" : "user"}>
      <div
        style={{ "--accent": prefs.accent } as React.CSSProperties}
        className={[
          "shell",
          small ? "small" : "",
          opened ? "opened" : "",
          prefs.light ? "light" : "",
          prefs.glass ? "glass" : "",
          prefs.reduced ? "still" : "",
        ].join(" ")}
      >
        {opened && (
          <button
            className="veil"
            aria-label={t("Close navigation")}
            onClick={() => toggle(false)}
          />
        )}
        <aside>
          <div className="brand">
            <img src="/ryoku.svg" width="39" alt="Ryoku" />
            <div>
              Ryoku<small>Control Center</small>
            </div>
          </div>
          <nav>
            {icons.map((I, i) => (
              <React.Fragment key={i}>
                {[0, 4, 9].includes(i) && (
                  <label>
                    {i === 0
                      ? t("Workspace")
                      : i === 4
                        ? t("System")
                        : t("Personal")}
                  </label>
                )}
                <button
                  title={titles[i]}
                  aria-label={titles[i]}
                  aria-current={i === page ? "page" : undefined}
                  onClick={() => go(i)}
                >
                  <I size={19} />
                  <span>{titles[i]}</span>
                </button>
              </React.Fragment>
            ))}
          </nav>
          <div className="foot">
            <i className={native ? "live" : ""} />
            <span>{native ? t("Desktop session") : t("Browser preview")}</span>
          </div>
        </aside>
        <main>
          <header>
            <button
              className="wide icon"
              title={t("Toggle sidebar")}
              onClick={() => collapse(!small)}
            >
              <PanelLeft />
            </button>
            <button
              className="mobile icon"
              title={t("Navigation")}
              onClick={() => toggle(true)}
            >
              <Menu />
            </button>
            <h1>{titles[page]}</h1>
            <div className="grow" />
            {native && (
              <button
                className="icon"
                title={t("Refresh metrics")}
                onClick={refresh}
              >
                <RefreshCw className={busy ? "animate-spin" : ""} />
              </button>
            )}
            <button
              className="icon"
              title={t("Switch appearance")}
              onClick={() => set({ light: !prefs.light })}
            >
              {prefs.light ? <Moon /> : <Sun />}
            </button>
          </header>
          <div className="content">
            {error && (
              <div className="warning">
                {error}
                <button aria-label={t("Dismiss")} onClick={() => fail("")}>
                  <X />
                </button>
              </div>
            )}
            <motion.div
              key={page}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
            >
              {page === 0 ? (
                <Dashboard {...props} />
              ) : (
                <Panels page={page} {...props} />
              )}
            </motion.div>
          </div>
        </main>
        <dialog ref={dialog} onClose={() => set({ welcome: false })}>
          <div className="land welcome">
            <img src="/ryoku.svg" width="52" alt="" />
          </div>
          <div className="pad stack">
            <h2>{t("Welcome to Ryoku")}</h2>
            <p>
              {native
                ? t(
                    "Explore your Linux desktop, review changes and keep recovery copies.",
                  )
                : t(
                    "This browser preview has no access to Linux services. Open the desktop app for live readings and system controls.",
                  )}
            </p>
            <p>
              {t(
                "No telemetry. AI is off by default. You choose what leaves this device.",
              )}
            </p>
            <div className="flex gap-3">
              <button onClick={() => set({ light: !prefs.light })}>
                {prefs.light ? t("Dark theme") : t("Light theme")}
              </button>
              <button
                className="primary"
                onClick={() => dialog.current?.close()}
              >
                {t("Get started")} <ArrowRight />
              </button>
            </div>
          </div>
        </dialog>
      </div>
    </MotionConfig>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
