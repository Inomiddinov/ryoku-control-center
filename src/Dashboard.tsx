import { translator } from "./locale";
import { useState } from "react";
import {
  Cpu,
  MemoryStick,
  HardDrive,
  Monitor,
  Wifi,
  ArrowDown,
  ArrowUp,
  BatteryMedium,
  Clock,
  ChevronRight,
  Activity,
} from "lucide-react";
import { native, fmt, speed, percent, duration, type Props } from "./api";
export function Graph({
  values,
  lang = "English",
  color,
  unit = "%",
  max = 100,
}: {
  lang?: Props["prefs"]["lang"];
  values: (number | undefined)[];
  color: string;
  unit?: string;
  max?: number;
}) {
  const t = translator(lang);
  const [index, hover] = useState<number>();
  const n = values.length;
  const x = (i: number) => (1000 * i) / Math.max(1, n - 1);
  const line = values
    .map((v, i) =>
      v == null
        ? ""
        : (values[i - 1] == null ? "M" : "L") +
          x(i) +
          " " +
          (150 - Math.min(1, v / max) * 145),
    )
    .join(" ");
  return (
    <div
      className="graph"
      tabIndex={0}
      aria-label={t("History. Use left and right arrows to explore readings.")}
      onKeyDown={(e) => {
        if (e.key.startsWith("Arrow"))
          hover(
            Math.min(
              n - 1,
              Math.max(0, (index ?? n - 1) + (e.key === "ArrowLeft" ? -1 : 1)),
            ),
          );
      }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        hover(Math.round(((e.clientX - r.left) / r.width) * (n - 1)));
      }}
      onPointerLeave={() => hover(undefined)}
      onBlur={() => hover(undefined)}
    >
      {values.filter((v) => v != null).length < 2 ? (
        <div className="grid place-items-center h-full muted">
          {native
            ? t("Waiting for readings")
            : t("Live readings require the Linux app")}
        </div>
      ) : (
        <>
          <svg viewBox="0 0 1000 155" preserveAspectRatio="none">
            <path
              d={line}
              fill="none"
              stroke={color}
              strokeWidth="2.5"
              vectorEffect="non-scaling-stroke"
            />
            {index != null && (
              <path
                d={"M" + x(index) + " 0v155"}
                stroke="currentColor"
                opacity=".5"
              />
            )}
          </svg>
          {index != null && <output>{fmt(values[index], unit, 1)}</output>}
        </>
      )}
    </div>
  );
}
export default function Dashboard({
  sample: s,
  samples,
  go,
  updates,
  check,
  prefs,
}: Props) {
  const t = translator(prefs.lang);
  const [metric, choose] = useState(0);
  const metrics = [
    {
      icon: Cpu,
      name: t("CPU"),
      title: t("CPU activity"),
      get: (a: typeof s) => a.cpu,
      info: fmt(s.cpuTemp, " °C"),
      color: "var(--ink)",
    },
    {
      icon: Monitor,
      name: t("GPU"),
      title: t("GPU activity"),
      get: (a: typeof s) => a.gpu,
      info: fmt(s.gpuTemp, " °C"),
      color: "#ad9bef",
    },
    {
      icon: MemoryStick,
      name: t("Memory"),
      title: t("Memory activity"),
      get: (a: typeof s) => percent(a.ram, a.mem),
      info: fmt(s.mem, " GiB", 1),
      color: "#77bdef",
    },
    {
      icon: HardDrive,
      name: t("Storage"),
      title: t("Storage activity"),
      get: (a: typeof s) => percent(a.disk, a.size),
      info: fmt(s.size, " GiB"),
      color: "#e6b374",
    },
  ];
  const m = metrics[metric];
  return (
    <div className="stack">
      <section className="land hero">
        <span className="eyebrow">
          Ryoku &nbsp; / &nbsp;{" "}
          {native ? t("System overview") : t("Preview mode")}
        </span>
        <h2>{s.host || t("Your workspace")}</h2>
        <p>
          {native
            ? [s.distro, s.desktop, s.model].filter(Boolean).join(" · ") ||
              t("Reading system information…")
            : t(
                "Explore the controls and themes. Connect through the desktop app to see your system.",
              )}
        </p>
      </section>
      <div className="grid4">
        {metrics.map(({ icon: I, name, get, info, color }, i) => (
          <button
            key={name}
            className="card !block text-left"
            style={{ borderColor: i === metric ? color : undefined }}
            onClick={() => choose(i)}
          >
            <div className="flex gap-2 items-center">
              <I style={{ color }} />
              {name}
            </div>
            <div className="row mt-3">
              <span className="stat">{fmt(get(s), "%")}</span>
              <small>{info}</small>
            </div>
            <div className="bar">
              <div style={{ background: color, width: (get(s) ?? 0) + "%" }} />
            </div>
          </button>
        ))}
      </div>
      <div className="grid2">
        <section className="card stack">
          <div className="row">
            <h3>{m.title}</h3>
            <Activity style={{ color: m.color }} />
          </div>
          <Graph
            lang={prefs.lang}
            values={samples.map(m.get)}
            color={m.color}
          />
          <small>{t("Up to 90 readings · every {n}s", prefs.interval)}</small>
        </section>
        <section className="card">
          <div className="row mb-3">
            <h3>{t("At a glance")}</h3>
            <button onClick={() => go(1)} className="tag">
              {s.profile || t("Performance")}
              <ChevronRight />
            </button>
          </div>
          <div className="line">
            <Wifi />
            {t("Network")}
            <span className="grow" />
            <ArrowDown />
            {speed(s.down)}
            <ArrowUp />
            {speed(s.up)}
          </div>
          <div className="line">
            <BatteryMedium />
            {t("Battery")}
            <span className="grow" />
            {fmt(s.charge, "%")} ·{" "}
            {duration(s.hours == null ? undefined : s.hours * 60)}
          </div>
          <div className="line">
            <Clock />
            {t("Uptime")}
            <span className="grow" />
            {duration(s.uptime == null ? undefined : s.uptime / 60)}
          </div>
          <div className="line">
            {t("Updates")}
            <button
              disabled={!native}
              onClick={updates == null ? check : () => go(3)}
            >
              {updates == null ? t("Check now") : t("{n} available", updates)}
            </button>
          </div>
        </section>
      </div>
      <section className="card">
        <h3>{t("System details")}</h3>
        {[
          [t("Kernel"), s.kernel],
          [t("Memory"), fmt(s.ram, " GiB", 1) + " / " + fmt(s.mem, " GiB", 1)],
          [
            t("Swap"),
            fmt(s.swap, " GiB", 1) + " / " + fmt(s.swapTotal, " GiB", 1),
          ],
          [
            t("Root filesystem"),
            fmt(s.disk, " GiB", 1) + " / " + fmt(s.size, " GiB"),
          ],
          [t("Disk health"), t("View SMART in Diagnostics")],
        ].map(([k, v]) => (
          <div className="line" key={k}>
            {k}
            {k === t("Disk health") ? (
              <button onClick={() => go(7)}>{v}</button>
            ) : (
              <small>{v || "—"}</small>
            )}
          </div>
        ))}
      </section>
    </div>
  );
}
