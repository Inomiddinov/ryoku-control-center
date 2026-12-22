import { installedPage } from "./packages";
import { describe, it, expect } from "vitest";
import { parseTheme, themes } from "./Themes";
import { fmt, percent, duration, speed } from "./api";
describe("monitoring", () => {
  it("preserves the difference between missing and zero", () => {
    expect(fmt(undefined, "%")).toBe("—");
    expect(fmt(0, "%")).toBe("0%");
    expect(percent(0, 0)).toBeUndefined();
    expect(percent(4, 8)).toBe(50);
  });
  it("uses binary units and hours", () => {
    expect(speed(1048576)).toBe("1.0 MB/s");
    expect(duration(125)).toBe("2h 5m");
  });
});
describe("theme exchange", () => {
  it("round trips all five presets", () => {
    expect(themes).toHaveLength(5);
    for (const t of themes) expect(parseTheme(JSON.stringify(t))).toEqual(t);
  });
  it("rejects scripts, unknown targets, CSS and configuration injection", () => {
    for (const unsafe of [
      { script: "run" },
      { targets: ["../x"] },
      { font: "x\nexec=evil" },
      { border: 80 },
      { font: "   " },
      { icons: "" },
      { accent: "url(x)" },
    ])
      expect(() =>
        parseTheme(JSON.stringify({ ...themes[0], ...unsafe })),
      ).toThrow();
  });
});

describe("installed packages", () => {
  const rows = Array.from({ length: 151 }, (_, i) => ({
    id: "pkg-" + i,
    name: "App " + i,
    info: "1.0",
  }));
  it("keeps the last page reachable and handles an uninstall", () => {
    expect(installedPage(rows, "", 3).rows).toEqual([rows[150]]);
    expect(installedPage(rows.slice(0, -1), "", 3).index).toBe(2);
  });
  it("filters by package or app name across every page", () => {
    for (const filter of ["PKG-150", " app 150 "])
      expect(installedPage(rows, filter, 3).rows).toEqual([rows[150]]);
    expect(installedPage(rows, "missing", 1).count).toBe(0);
  });
});
