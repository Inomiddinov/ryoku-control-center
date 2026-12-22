import { installedPage } from "./packages";
import { translator } from "./locale";
import { useEffect, useState, useRef } from "react";
import {
  RefreshCw,
  Check,
  ChevronRight,
  Search,
  ShieldCheck,
  X,
  TriangleAlert,
} from "lucide-react";
import {
  native,
  change,
  empty,
  inspect,
  fmt,
  duration,
  percent,
  languages,
  type Props,
  type Preferences,
} from "./api";
import Themes, { download, type Perform } from "./Themes";
import Assistant from "./Assistant";
const tabs = [
  [],
  ["Power", "Processes", "Startup"],
  ["Themes"],
  ["Pacman", "Flatpak", "Aur", "Updates", "Packages"],
  ["Network", "Wifi", "Connections", "Dns", "Bluetooth"],
  ["Battery"],
  ["Cleaner"],
  ["Diagnostics"],
  ["Backups", "Snapshots"],
  [],
  ["Compatibility"],
];
const dns: Record<string, string> = {
  Automatic: "",
  Cloudflare: "1.1.1.1 1.0.0.1 2606:4700:4700::1111",
  Google: "8.8.8.8 8.8.4.4 2001:4860:4860::8888",
  Quad9: "9.9.9.9 149.112.112.112 2620:fe::fe",
  AdGuard: "94.140.14.14 94.140.15.15 2a10:50c0::ad1:ff",
  Custom: "",
};
const labels: Record<string, string> = {
  Aur: "AUR",
  Packages: "History",
  Wifi: "Wi-Fi scan",
  Dns: "DNS",
  Connections: "Saved connections",
  Snapshots: "Btrfs · Snapper",
  Backups: "Restore points",
};
function Toggle({
  label,
  k,
  prefs,
  set,
}: {
  label: string;
  k: "notify" | "ai" | "glass" | "light" | "updates" | "reduced" | "scheduled";
  prefs: Preferences;
  set: Props["set"];
}) {
  return (
    <label className="line">
      {label}
      <input
        type="checkbox"
        checked={prefs[k]}
        onChange={(e) => set({ [k]: e.target.checked })}
      />
    </label>
  );
}
export default function Panels(props: Props & { page: number }) {
  const { page, prefs, set, sample: s, go, refresh } = props;
  const t = translator(prefs.lang);
  function tabName(key: string) {
    switch (key) {
      case "Power":
      case "Processes":
      case "Startup":
      case "Updates":
      case "History":
      case "Network":
      case "Wi-Fi scan":
      case "Saved connections":
      case "Restore points":
        return t(key);
      default:
        return key;
    }
  }
  const [filter, setFilter] = useState("");
  const [pageIndex, setPageIndex] = useState(0);
  const [tab, tabTo] = useState(tabs[page][0]),
    [query, search] = useState(""),
    [term, type] = useState(""),
    [r, result] = useState(empty),
    [message, notify] = useState(""),
    [loading, load] = useState(false),
    [running, run] = useState(false),
    [reload, again] = useState(0),
    [limit, threshold] = useState(80),
    [profile, pick] = useState("Automatic"),
    [servers, custom] = useState(""),
    [detail, show] = useState(""),
    [failure, fail] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const [pending, queue] = useState({ a: "", label: "", v: "", x: "" });
  useEffect(() => {
    if (!tab || !native) return;
    let active = true;
    load(true);
    fail("");
    result(empty);
    inspect(tab, query)
      .then((data) => {
        if (active) result(data);
      })
      .catch((e) => {
        if (active) fail(String(e));
      })
      .finally(() => {
        if (active) load(false);
      });
    return () => {
      active = false;
    };
  }, [tab, query, reload]);
  const perform: Perform = (a, label, v = "", x = "") => {
    queue({ a, label, v, x });
    dialog.current?.showModal();
  };
  const execute = async () => {
    dialog.current?.close();
    run(true);
    notify("");
    const { a, v, x } = pending;
    try {
      const out = await change(a, v, x);
      if (prefs.notify || out !== "Completed") notify(out);
      refresh();
      again((n) => n + 1);
    } catch (e) {
      notify(String(e));
    } finally {
      run(false);
    }
  };
  async function view(section: string, id: string) {
    run(true);
    try {
      const text = (await inspect(section, id)).text;
      if (section === "Export") {
        if (native)
          perform(
            "ExportTheme",
            "Save this version’s theme in the local Ryoku exports folder?",
            text,
          );
        else download(text);
      } else show(text);
    } catch (e) {
      notify(String(e));
    } finally {
      run(false);
    }
  }
  const option = (v: string) => r.options.includes(v);
  const toggle = (k: Parameters<typeof Toggle>[0]["k"], label: string) => (
    <Toggle k={k} label={label} prefs={prefs} set={set} />
  );
  const list = ["Pacman", "Flatpak", "Aur"].includes(tab);
  const installed = !query && (tab === "Pacman" || tab === "Flatpak");
  const paged = installedPage(r.rows, filter, pageIndex);
  const rows = installed ? paged.rows : r.rows;
  const control = (
    a: string,
    v: string,
    label: string,
    enabled = true,
    question = label + " " + v + "?",
  ) => (
    <button
      disabled={!native || !enabled}
      onClick={() => perform(a, question, v)}
    >
      {label}
    </button>
  );
  const history = tab === "Backups";
  return (
    <div className="stack">
      {!native && (
        <p className="muted flex gap-2 items-center">
          <ShieldCheck size={17} />
          {t("Desktop actions require the Linux app.")}
        </p>
      )}
      {tabs[page].length > 1 && (
        <div className="row">
          <div className="flex flex-wrap gap-2">
            {tabs[page].map((key) => (
              <button
                className={tab === key ? "active" : ""}
                key={key}
                onClick={() => {
                  tabTo(key);
                  setFilter("");
                  setPageIndex(0);
                  search("");
                  type("");
                  show("");
                  notify("");
                }}
              >
                {tabName(labels[key] || key)}
              </button>
            ))}
          </div>
        </div>
      )}
      {native && tab && (
        <div className="row">
          <small>
            {loading
              ? t("Reading…")
              : failure || t("Refresh to check for changes.")}
          </small>
          <button
            title={t("Refresh panel")}
            disabled={loading || running}
            onClick={() => again((n) => n + 1)}
          >
            <RefreshCw />
          </button>
        </div>
      )}
      {message && (
        <div className="warning" role="status">
          <span className="whitespace-pre-wrap">{message}</span>
          <button title={t("Dismiss")} onClick={() => notify("")}>
            <X />
          </button>
        </div>
      )}
      {running && (
        <progress aria-label={t("Request in progress")} className="w-full" />
      )}
      {detail && (
        <div className="card stack">
          <div className="row">
            <h3>{t("Review")}</h3>
            <button onClick={() => show("")}>{t("Close")}</button>
          </div>
          <pre>{detail}</pre>
        </div>
      )}
      <fieldset disabled={running} className="stack min-w-0">
        {page === 2 && <Themes lang={prefs.lang} r={r} perform={perform} />}
        {page === 9 && <Assistant {...props} />}
        {tab === "Power" && (
          <>
            <div className="grid3">
              {["performance", "balanced", "power-saver"].map((k, i) => (
                <button
                  className={
                    "card !block text-left " + (k === s.profile ? "active" : "")
                  }
                  key={k}
                  disabled={!option(k)}
                  onClick={() => perform("Profile", "Switch to " + k + "?", k)}
                >
                  <h3>{[t("Gaming"), t("Balanced"), t("Battery saver")][i]}</h3>
                  <p className="mt-2">
                    {option(k)
                      ? k === s.profile
                        ? t("Active profile")
                        : k
                      : t("Unavailable")}
                  </p>
                </button>
              ))}
            </div>
            <section className="card">
              <h3>{t("CPU governors")}</h3>
              <p>
                {t(
                  "Changing a governor affects all compatible CPU policies. Power services may override it.",
                )}
              </p>
              {r.rows.map((v) => (
                <div key={v.id} className="line">
                  {v.name}
                  {v.name === v.info ? (
                    <Check />
                  ) : (
                    control(
                      "Governor",
                      v.id,
                      t("Use"),
                      r.supported &&
                        [
                          "performance",
                          "powersave",
                          "schedutil",
                          "conservative",
                          "ondemand",
                        ].includes(v.id),
                    )
                  )}
                </div>
              ))}
            </section>
            <button onClick={() => tabTo("Processes")}>
              {t("Review resource usage")} <ChevronRight />
            </button>
          </>
        )}
        {tab === "Processes" && (
          <p>
            {t(
              "Processes owned by your account, ordered by resident memory. CPU is the average since each process started. Ending a process may lose unsaved work.",
            )}
          </p>
        )}
        {tab === "Startup" && (
          <p>
            {t(
              "Manage user entries in ~/.config/autostart. Disabled entries are renamed with a .off suffix.",
            )}
          </p>
        )}
        {list && (
          <>
            <form
              className="row"
              onSubmit={(e) => {
                e.preventDefault();
                search(term.trim());
                setFilter("");
                setPageIndex(0);
                show("");
                again((n) => n + 1);
              }}
            >
              <input
                className="grow"
                value={term}
                onChange={(e) => type(e.target.value)}
                maxLength={150}
                placeholder={t("Search repositories")}
              />
              <button disabled={!native || loading}>
                <Search />
                {t("Search")}
              </button>
            </form>
            <p>
              {tab === "Aur" ? (
                "Search AUR and inspect the PKGBUILD. Review sources and install independently with your helper."
              ) : query ? (
                <button
                  onClick={() => {
                    type("");
                    search("");
                    show("");
                  }}
                >
                  {t("Installed packages")}
                </button>
              ) : (
                t("Installed packages")
              )}
            </p>
            {installed && (
              <div className="row flex-wrap">
                <input
                  className="grow"
                  aria-label={t("Filter installed packages")}
                  placeholder={t("Filter installed packages")}
                  value={filter}
                  onChange={(e) => {
                    setFilter(e.target.value);
                    setPageIndex(0);
                  }}
                />
                <button
                  disabled={!paged.index}
                  onClick={() => setPageIndex(paged.index - 1)}
                >
                  {t("Previous")}
                </button>
                <span aria-live="polite">
                  {paged.index + 1} / {paged.pages} · {paged.count}
                </span>
                <button
                  disabled={paged.index + 1 >= paged.pages}
                  onClick={() => setPageIndex(paged.index + 1)}
                >
                  {t("Next")}
                </button>
              </div>
            )}
            {tab === "Flatpak" &&
              control("FlatUpdate", "", t("Update user Flatpaks"), r.supported)}
            {tab === "Pacman" && !r.supported && (
              <small>
                {t(
                  "Changes require the packaged helper and xdg-terminal-exec.",
                )}
              </small>
            )}
          </>
        )}
        {tab === "Updates" && (
          <div className="row">
            <h3>{t("Arch repository updates")}</h3>
            {control(
              "Upgrade",
              "",
              t("Full system upgrade"),
              r.supported,
              "Open an interactive Pacman full system upgrade? Review the terminal before proceeding.",
            )}
          </div>
        )}
        {tab === "Network" && (
          <div className="grid2">
            {["Wifi", "Bluetooth"].map((k, i) => (
              <div className="card stack" key={k}>
                <h3>{i ? "Bluetooth" : "Wi-Fi"}</h3>
                <div className="flex gap-2">
                  {["on", "off"].map((v) => (
                    <div key={v}>
                      {control(
                        k,
                        v,
                        v === "on" ? t("Turn on") : t("Turn off"),
                        option(i ? "blue" : "wifi"),
                        "Turn " +
                          k +
                          " " +
                          v +
                          "? This can disconnect devices.",
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
        {tab === "Wifi" && (
          <>
            <p>
              {t(
                "View nearby Wi-Fi networks. Activate saved Wi-Fi and Ethernet profiles in Saved connections. Use Join to enter credentials directly in NetworkManager’s terminal prompt. This requires xdg-terminal-exec.",
              )}
            </p>
            <button onClick={() => tabTo("Connections")}>
              {t("Saved connections")}
            </button>
          </>
        )}
        {tab === "Dns" && (
          <div className="card stack">
            <h3>{t("DNS profile")}</h3>
            <select
              aria-label="DNS profile"
              value={profile}
              onChange={(e) => pick(e.target.value)}
            >
              {Object.keys(dns).map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
            {profile === "Custom" ? (
              <input
                placeholder="IPv4 and IPv6 addresses, space separated"
                value={servers}
                onChange={(e) => custom(e.target.value)}
              />
            ) : (
              <p>
                {dns[profile] ||
                  "Restore automatic DNS on both address families."}
              </p>
            )}
            <small>
              {t(
                "Address families without a server use automatic DNS. Reconnect after saving.",
              )}
            </small>
          </div>
        )}
        {tab === "Bluetooth" && (
          <div className="row">
            <p>{t("Scan for nearby devices. Pairing opens a terminal.")}</p>
            {control(
              "ScanBluetooth",
              "",
              t("Scan for 10 seconds"),
              r.supported,
            )}
          </div>
        )}
        {page === 5 && (
          <>
            <div className="grid3">
              {[
                [t("Charge"), fmt(s.charge, "%")],
                [t("Battery health"), fmt(s.capacity, "%")],
                [t("Cycles"), fmt(s.cycles)],
                [t("Consumption"), fmt(s.watts, " W", 1)],
                [
                  t("Remaining"),
                  duration(s.hours == null ? undefined : s.hours * 60),
                ],
                [t("State"), s.status || "—"],
              ].map(([k, v]) => (
                <div className="card" key={k}>
                  <p>{k}</p>
                  <h2>{v}</h2>
                </div>
              ))}
            </div>
            <section className="card stack">
              <div className="row">
                <h3>
                  {t("Charge ceiling ·")} {fmt(s.limit, "%")}
                </h3>
                <input
                  type="range"
                  aria-label="Charge ceiling"
                  disabled={!r.supported}
                  min={50}
                  max={100}
                  value={limit}
                  onChange={(e) => threshold(+e.target.value)}
                />
                {control(
                  "Limit",
                  String(limit),
                  t("Set {n}%", limit),
                  r.supported,
                  "Set the battery charge limit to " + limit + "%?",
                )}
              </div>
              <p>
                {!r.supported
                  ? "Requires a supported battery and the installed Polkit helper. "
                  : ""}
                {t(
                  "Reduce display brightness and use Battery saver to extend runtime.",
                )}
              </p>
              <button onClick={() => go(1)}>{t("Power profiles")}</button>
            </section>
            <h3>{t("Recent samples · every five minutes while open")}</h3>
          </>
        )}
        {page === 6 && (
          <>
            <section className="card">
              <h3>{t("Root filesystem")}</h3>
              <div className="bar">
                <div
                  style={{
                    width: (percent(s.disk, s.size) ?? 0) + "%",
                    background: "var(--ink)",
                  }}
                />
              </div>
              <p>
                {fmt(s.disk, " GiB", 1)} {t("used of")} {fmt(s.size, " GiB", 1)}
              </p>
            </section>
            <p>
              {t(
                "Review the analysis below. Temporary files and orphan packages are reported only.",
              )}
            </p>
          </>
        )}
        {page === 7 && (
          <div className="card stack">
            <h3>{t("System checks")}</h3>
            <p>
              {t(
                "Review failed units, drivers, dependencies and available storage. Resetting failed state clears the user service failure flags without restarting services.",
              )}
            </p>
            <div className="row">
              {control(
                "ResetFailed",
                "",
                t("Reset user failures"),
                option("reset"),
              )}
              <button onClick={() => go(6)}>{t("Review storage")}</button>
            </div>
          </div>
        )}
        {history && (
          <>
            <section className="card stack">
              <div className="row">
                <h3>{t("Configuration history")}</h3>
                {control("Backup", "", t("Create restore point"))}
              </div>
              <p>
                {t(
                  "Restore local desktop configurations, including removal of files that were absent at backup time. A recovery copy is made first. Export shares only the portable theme.",
                )}
              </p>
              {toggle("scheduled", t("Back up daily while Ryoku is open"))}
            </section>
            <button onClick={() => go(2)}>
              {t("Import a portable theme in Theme studio")}
            </button>
          </>
        )}
        {tab === "Snapshots" && (
          <div className="row">
            <p>{t("Requires access to the Snapper root configuration.")}</p>
            {control("Snapshot", "", t("Create snapshot"), r.supported)}
          </div>
        )}
        {page === 10 && (
          <>
            <section className="card">
              <h3>{t("Appearance")}</h3>
              <label className="line">
                {t("Navigation language")}
                <select
                  value={prefs.lang}
                  onChange={(e) =>
                    set({ lang: e.target.value as Preferences["lang"] })
                  }
                >
                  {Object.keys(languages).map((k) => (
                    <option key={k}>{k}</option>
                  ))}
                </select>
              </label>
              <label className="line">
                {t("Accent color")}
                <input
                  type="color"
                  value={prefs.accent}
                  onChange={(e) => set({ accent: e.target.value })}
                />
              </label>
              {toggle("light", t("Light appearance"))}
              {toggle("glass", t("Translucent surfaces"))}
              {toggle("reduced", t("Reduce motion"))}
            </section>
            <section className="card">
              <h3>{t("Preferences & privacy")}</h3>
              <label className="line">
                {t("Sensor interval")}
                <select
                  value={prefs.interval}
                  onChange={(e) => set({ interval: +e.target.value })}
                >
                  {[2, 4, 10, 30].map((i) => (
                    <option value={i} key={i}>
                      {t("{n} seconds", i)}
                    </option>
                  ))}
                </select>
              </label>
              {toggle("notify", t("In-app completion notices"))}
              {toggle("updates", t("Check Arch updates hourly while open"))}
              {toggle("ai", t("Enable assistant"))}
              <div className="line">
                {t("Start at login")}
                {control(
                  "AutoStart",
                  r.text === "Enabled" ? "off" : "on",
                  r.text === "Enabled" ? t("Disable") : t("Enable"),
                  r.supported,
                  r.text === "Enabled" ? t("Disable off?") : t("Enable on?"),
                )}
              </div>
              <p className="mt-3">
                {t(
                  "No telemetry. Battery readings and package history stay on this device.",
                )}
              </p>
            </section>
            <h3>
              {t("Compatibility")} ·{" "}
              {option("helper")
                ? t("Polkit helper available")
                : t("Polkit helper unavailable")}
            </h3>
          </>
        )}
        {r.text && page !== 10 && tab !== "Power" && <pre>{r.text}</pre>}
        {rows.length > 0 && tab !== "Power" && tab !== "Themes" && (
          <section className="card">
            {rows.map(({ name, info, id }, i) => (
              <div key={id + i} className="line">
                <div>
                  <strong>
                    {history
                      ? new Date(
                          Number(id.split("-")[0]) * 1000,
                        ).toLocaleString()
                      : name}
                  </strong>
                  {page === 6 || page === 7 ? (
                    <pre className="mt-2">{info}</pre>
                  ) : (
                    <p>
                      {page === 10 &&
                      (info === "Installed" || info === "Unavailable")
                        ? t(info)
                        : info}
                    </p>
                  )}
                </div>
                {list && (
                  <>
                    <button onClick={() => view("Details", tab + "/" + id)}>
                      {t("Details")}
                    </button>
                    {tab === "Aur" ? (
                      <button onClick={() => view("BuildFile", id)}>
                        {t("Review PKGBUILD")}
                      </button>
                    ) : (
                      control(
                        (tab === "Flatpak" ? "Flat" : "") +
                          (query ? "Install" : "Remove"),
                        id,
                        query ? t("Install") : t("Remove"),
                        r.supported,
                        (query ? "Install " : "Uninstall ") +
                          id +
                          (tab === "Flatpak"
                            ? " for this user?"
                            : " through Pacman? Review the terminal to proceed."),
                      )
                    )}
                  </>
                )}
                {tab === "Processes" &&
                  control(
                    "Terminate",
                    id,
                    t("End"),
                    true,
                    "Send SIGTERM to " +
                      name +
                      " (PID " +
                      id +
                      ")? Unsaved work may be lost.",
                  )}
                {tab === "Startup" &&
                  control(
                    "Startup",
                    id,
                    info === "Enabled" ? "Disable" : "Enable",
                  )}
                {tab === "Wifi" &&
                  control(
                    "JoinWifi",
                    id,
                    t("Join"),
                    option("terminal"),
                    "Open NetworkManager to join " + name + " (" + id + ")?",
                  )}{" "}
                {tab === "Connections" && (
                  <>
                    {control(
                      "Connect",
                      id,
                      t("Activate"),
                      true,
                      "Activate " + name + "?",
                    )}
                    {control(
                      "Disconnect",
                      id,
                      t("Disconnect"),
                      true,
                      "Disconnect " + name + "?",
                    )}
                  </>
                )}
                {tab === "Bluetooth" && (
                  <>
                    {control(
                      "Bond",
                      id,
                      t("Pair"),
                      r.supported && option("terminal"),
                    )}
                    {control("Pair", id, t("Connect"), r.supported)}
                    {control("Unpair", id, t("Disconnect"), r.supported)}
                  </>
                )}
                {tab === "Dns" && (
                  <button
                    disabled={profile === "Custom" && !servers.trim()}
                    onClick={() =>
                      perform(
                        "Dns",
                        "Apply " + profile + " DNS to " + name + "?",
                        id,
                        profile === "Custom" ? servers : dns[profile],
                      )
                    }
                  >
                    {t("Apply DNS")}
                  </button>
                )}
                {history && (
                  <>
                    <button onClick={() => view("Verify", id)}>
                      {t("Verify")}
                    </button>
                    <button onClick={() => view("Export", id)}>
                      {t("Export theme")}
                    </button>
                    {control(
                      "Restore",
                      id,
                      t("Restore"),
                      true,
                      "Replace current files with this version? Files absent from the backup will be removed.",
                    )}
                  </>
                )}
              </div>
            ))}
          </section>
        )}
        {page === 6 && (
          <div className="row">
            {control(
              "Clean",
              "cache",
              t("Trim cache"),
              option("cache"),
              "Remove old Pacman cache files, retaining three versions?",
            )}
            {control(
              "Clean",
              "journal",
              t("Vacuum logs"),
              option("journal"),
              "Permanently remove archived system journals older than 14 days?",
            )}
          </div>
        )}
        {native &&
          !loading &&
          !failure &&
          !rows.length &&
          !r.text &&
          tab &&
          page !== 2 && <p>{t("No entries reported.")}</p>}
      </fieldset>
      <dialog ref={dialog}>
        <div className="pad stack">
          <TriangleAlert />
          <h3>{t("Confirm change")}</h3>
          <p>{pending.label}</p>
          <div className="row">
            <button autoFocus onClick={() => dialog.current?.close()}>
              {t("Cancel")}
            </button>
            <button className="primary" onClick={execute}>
              {t("Confirm")}
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
