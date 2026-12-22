import { invoke, isTauri } from "@tauri-apps/api/core";
export const native = isTauri();
export type Sample = {
  cpu?: number;
  gpu?: number;
  cpuTemp?: number;
  gpuTemp?: number;
  ram?: number;
  mem?: number;
  swap?: number;
  swapTotal?: number;
  disk?: number;
  size?: number;
  health?: string;
  down?: number;
  up?: number;
  charge?: number;
  hours?: number;
  watts?: number;
  cycles?: number;
  capacity?: number;
  limit?: number;
  uptime?: number;
  distro: string;
  kernel: string;
  desktop: string;
  host: string;
  model: string;
  status: string;
  profile: string;
};
export type Row = { name: string; info: string; id: string };
export type Report = {
  text: string;
  rows: Row[];
  options: string[];
  supported: boolean;
  saved_theme?: string | null;
};
export const empty: Report = {
  text: "",
  rows: [],
  options: [],
  supported: false,
};
export const snapshot = () => invoke<Sample>("snapshot");
export const inspect = (section: string, query = "") =>
  invoke<Report>("inspect", { section, query });
export const change = (action: string, value = "", extra = "") =>
  invoke<string>("change", { action, value, extra, confirmed: true });
export const fmt = (n?: number, s = "", digits = 0) =>
  n == null || !Number.isFinite(n) ? "—" : n.toFixed(digits) + s;
export const percent = (n?: number, total?: number) =>
  n == null || !total ? undefined : (100 * n) / total;
export const duration = (minutes?: number) =>
  minutes == null
    ? "—"
    : Math.floor(minutes / 60) + "h " + Math.floor(minutes % 60) + "m";
export function speed(bytes?: number) {
  if (bytes == null) return "—";
  return bytes >= 1048576
    ? fmt(bytes / 1048576, " MB/s", 1)
    : fmt(bytes / 1024, " KB/s", 1);
}
export const names = [
  "Dashboard",
  "Performance",
  "Rice & themes",
  "Applications",
  "Network",
  "Battery",
  "System cleaner",
  "Diagnostics",
  "Backups",
  "AI assistant",
  "Settings",
];
export const languages = {
  English: names,
  "O‘zbekcha": [
    "Bosh sahifa",
    "Unumdorlik",
    "Mavzular",
    "Ilovalar",
    "Tarmoq",
    "Batareya",
    "Tozalash",
    "Diagnostika",
    "Zaxiralar",
    "AI yordamchi",
    "Sozlamalar",
  ],
  Русский: [
    "Обзор",
    "Производительность",
    "Оформление",
    "Приложения",
    "Сеть",
    "Батарея",
    "Очистка",
    "Диагностика",
    "Резервные копии",
    "ИИ-помощник",
    "Настройки",
  ],
};
export const defaults = {
  lang: "English" as keyof typeof languages,
  accent: "#8ee1bd",
  light: false,
  glass: true,
  reduced: false,
  notify: true,
  updates: false,
  interval: 4,
  scheduled: false,
  ai: false,
  welcome: true,
};
export type Preferences = typeof defaults;
export type Props = {
  sample: Sample;
  samples: Sample[];
  prefs: Preferences;
  set: (p: Partial<Preferences>) => void;
  go: (n: number) => void;
  refresh: () => void;
  updates?: number;
  check: () => void;
};
