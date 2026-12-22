import { chromium } from "playwright-core";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { extname } from "node:path";
const root = "dist";
const srv = createServer((req, res) => {
  try {
    if (!/^\/[a-zA-Z0-9_./-]*$/.test(req.url) || req.url.includes(".."))
      throw Error();
    const p = root + (req.url === "/" ? "/index.html" : req.url);
    res.setHeader(
      "Content-Type",
      {
        ".js": "text/javascript",
        ".css": "text/css",
        ".html": "text/html",
        ".woff2": "font/woff2",
        ".svg": "image/svg+xml",
      }[extname(p)] || "text/plain",
    );
    res.end(readFileSync(p));
  } catch {
    res.writeHead(404);
    res.end();
  }
}).listen(0, "127.0.0.1");
let browser;
try {
  browser = await chromium.launch({
    ...(process.env.BROWSER_PATH
      ? { executablePath: process.env.BROWSER_PATH }
      : { channel: process.env.BROWSER_CHANNEL || "msedge" }),
    headless: true,
    args: ["--disable-background-networking", "--disable-component-update"],
  });
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 },
    acceptDownloads: true,
  });
  page.setDefaultTimeout(6000);
  const errors = [],
    fails = [];
  const record = (label, ok) => {
    console.log(label, ok ? "ok" : "FAIL");
    if (!ok) fails.push(label);
  };
  page.on("pageerror", (e) => errors.push(e.message));
  const url = "http://127.0.0.1:" + srv.address().port;
  await page.route("**/*", (r) =>
    r
      .request()
      .url()
      .startsWith(url + "/")
      ? r.continue()
      : r.abort(),
  );
  const nav = (name) =>
    page.locator("nav").getByRole("button", { name, exact: true }).click();
  const btn = (name) => page.getByRole("button", { name, exact: true });
  const header = () => page.locator("h1").textContent();
  await page.goto(url);
  await btn("Get started").click();
  await page.getByTitle("Toggle sidebar").click();
  record("collapse", (await page.locator("aside").boundingBox()).width < 100);
  await nav("Rice & themes");
  await page.getByTitle("Toggle sidebar").click();
  record("expand", (await page.locator("aside").boundingBox()).width > 150);
  await btn("Sakura").click();
  const save = async () => {
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      btn("Export").click(),
    ]);
    const data = JSON.parse(readFileSync(await download.path(), "utf8"));
    await download.delete();
    return data;
  };
  const obj = await save();
  record("theme export", obj.name === "Sakura" && obj.accent === "#ffafc5");
  const input = page.locator("input[type=file]");
  const load = async (value) => {
    await input.setInputFiles({
      name: "ryoku-theme.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(value)),
    });
    await page.waitForTimeout(230);
  };
  await load({ ...obj, name: "Garden", accent: "#ab9533", border: 8 });
  const exported = await save();
  record(
    "theme import and re-export",
    exported.name === "Garden" &&
      exported.accent === "#ab9533" &&
      exported.border === 8,
  );
  await load({ ...obj, script: "echo invalid" });
  record(
    "reject malicious import",
    (await page.getByRole("status").innerText()).includes("Choose a valid") &&
      (await save()).name === "Garden",
  );
  await load({ ...obj, font: "x".repeat(8300) });
  record(
    "reject oversized import",
    (await page.getByRole("status").innerText()).includes("Choose a valid"),
  );
  record(
    "theme controls disabled",
    (await btn("Apply theme").isDisabled()) &&
      (await btn("Set wallpaper").isDisabled()),
  );
  for (const [name, controls] of Object.entries({
    Performance: ["Gaming", "Balanced", "Battery saver"],
    Applications: ["Search"],
    Network: ["Turn on", "Turn off"],
    Battery: ["Set 80%"],
    "System cleaner": ["Trim cache", "Vacuum logs"],
    Diagnostics: ["Reset user failures"],
    Backups: ["Create restore point"],
    Settings: ["Enable"],
  })) {
    await nav(name);
    const controlsFound = await page
      .locator("main button")
      .evaluateAll((bs) =>
        bs.map((b) => [b.textContent, b.matches(":disabled")]),
      );
    const disabled = controls.every((c) =>
      controlsFound.some(([s, d]) => s.startsWith(c) && d),
    );
    record(name + " disabled", disabled);
    if (!disabled) console.log(controlsFound);
  }
  await page.getByLabel("Reduce motion").check();
  await page.getByLabel("Light appearance").check();
  await page.getByLabel("Sensor interval").selectOption("30");
  await page.getByLabel("Navigation language").selectOption("Русский");
  record("Russian navigation", (await header()) === "Настройки");
  await page.getByLabel("Язык навигации").selectOption("O‘zbekcha");
  record("Uzbek navigation", (await header()) === "Sozlamalar");
  await page.reload();
  await page.locator("h1").waitFor();
  record("Uzbek persists", (await header()) === "Bosh sahifa");
  record("onboarding stays closed", !(await btn("Get started").isVisible()));
  await nav("Sozlamalar");
  record(
    "settings persist",
    (await page.getByLabel("Animatsiyalarni kamaytirish").isChecked()) &&
      (await page.getByLabel("Yorug‘ ko‘rinish").isChecked()) &&
      (await page.getByLabel("O‘lchov oralig‘i").inputValue()) === "30",
  );
  await page.getByLabel("Menyu tili").selectOption("English");
  await page.setViewportSize({ width: 420, height: 700 });
  for (const name of [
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
  ]) {
    await page.getByTitle("Navigation").click();
    await nav(name);
    record(
      "mobile " + name,
      (await header()) === name &&
        !(await page.locator("aside").isVisible()) &&
        (await page
          .locator("main")
          .evaluate((m) => m.scrollWidth <= m.clientWidth)),
    );
  }
  await page.getByTitle("Navigation").click();
  await page.keyboard.press("Escape");
  record("Esc dismisses nav", !(await page.locator("aside").isVisible()));
  await page.keyboard.press("Alt+1");
  record("Alt+1 dashboard", (await header()) === "Dashboard");
  // Exercise the native UI contract with synthetic rows and no host operations.
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.addInitScript(() => {
    localStorage.removeItem("preferences");
    window.isTauri = true;
    window.testActions = [];
    let profile = "balanced";
    const saved = {
      name: "Saved custom",
      bg: "#123456",
      fg: "#ffffff",
      accent: "#445566",
      animations: true,
      binding: false,
      border: 1,
      gaps: 8,
      font: "Monospace",
      gtk: "Adwaita",
      icons: "Adwaita",
      cursor: "Adwaita",
      targets: ["Kitty"],
    };
    window.__TAURI_INTERNALS__ = {
      invoke: async (command, args) => {
        if (command === "snapshot") return { profile };
        if (command === "inspect") {
          return {
            supported: true,
            text: "",
            options: ["balanced", "performance", "Kitty"],
            saved_theme:
              args.section === "Themes" ? JSON.stringify(saved) : null,
            rows:
              args.section === "Pacman"
                ? Array.from({ length: 151 }, (_, i) => ({
                    name: "pkg-" + i,
                    id: "pkg-" + i,
                    info: "version 1.0",
                  }))
                : [],
          };
        }
        if (command === "change") {
          window.testActions.push(args);
          if (args.action === "Profile") profile = args.value;
          return "Completed";
        }
        throw Error(command);
      },
    };
  });
  await page.goto(url);
  await btn("Get started").click();
  await nav("Rice & themes");
  await page.getByText("Saved custom", { exact: true }).waitFor();
  record("saved theme reopens", true);
  await btn("Apply theme").click();
  record(
    "right theme and targets",
    await page
      .getByText("Apply Saved custom to Kitty?", { exact: true })
      .isVisible(),
  );
  await btn("Cancel").click();
  await nav("Applications");
  for (let i = 0; i < 3; i++) await btn("Next").click();
  record(
    "last local page",
    await page.getByText("pkg-150", { exact: true }).isVisible(),
  );
  await page.getByLabel("Filter installed packages").fill("PKG-150");
  await btn("Remove").click();
  record(
    "filter keeps removal mode",
    await page.getByText(/Uninstall pkg-150/).isVisible(),
  );
  await btn("Cancel").click();
  await nav("Performance");
  await page.getByRole("button", { name: /Gaming/ }).click();
  await btn("Confirm").click();
  await page.getByRole("button", { name: /Gaming.*Active profile/ }).waitFor();
  record("profile switched after confirmation", true);
  record(
    "mock received only confirmed action",
    await page.evaluate(
      () =>
        window.testActions.length === 1 &&
        window.testActions[0].value === "performance",
    ),
  );
  await nav("Settings");
  await page.getByLabel("Navigation language").selectOption("O‘zbekcha");
  await nav("Mavzular");
  record("Uzbek theme controls", await btn("Mavzuni qo‘llash").isVisible());
  await nav("Sozlamalar");
  await page.getByLabel("Menyu tili").selectOption("Русский");
  await nav("Приложения");
  record(
    "Russian filter",
    await page.getByLabel("Поиск по установленным пакетам").isVisible(),
  );
  record("page errors", !errors.length);
  console.log(JSON.stringify({ fails, errors }));
  if (fails.length || errors.length) process.exitCode = 1;
} finally {
  await browser?.close();
  srv.close();
}
