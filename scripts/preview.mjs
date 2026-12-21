// Create a single-file offline review build from Vite output.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
const read = (p) => readFileSync(p, "utf8");
const inline = (p, type) =>
  "data:" + type + ";base64," + readFileSync(p).toString("base64");
const assets = readdirSync("dist/assets");
let html = read("dist/index.html");
let script = read("dist/assets/" + assets.find((p) => p.endsWith(".js")));
let css = read("dist/assets/" + assets.find((p) => p.endsWith(".css")));
for (const f of assets.filter((p) => p.endsWith("woff2")))
  css = css.replaceAll(
    "/assets/" + f,
    inline("dist/assets/" + f, "font/woff2"),
  );
for (const svg of ["ridge.svg", "ryoku.svg"]) {
  const data = inline("dist/" + svg, "image/svg+xml");
  html = html.replaceAll("/" + svg, data);
  css = css.replaceAll("/" + svg, data);
  script = script.replaceAll("/" + svg, data);
}
const packages = [
  "react",
  "react-dom",
  "scheduler",
  "framer-motion",
  "motion-dom",
  "motion-utils",
  "tslib",
  "lucide-react",
  "@tauri-apps/api",
  "@fontsource-variable/manrope",
];
const notices = packages
  .map((p) => {
    const dir = "node_modules/" + p;
    const file = readdirSync(dir).find((name) =>
      /^licen[cs]e($|\.|-MIT)/i.test(name),
    );
    return p + "\n" + read(dir + "/" + file);
  })
  .join("\n\n");
html = html
  .replace(
    /<script type="module".*?<\/script>/,
    () =>
      '<script type="module">' +
      script.replaceAll("</script", "<\\/script") +
      "</script>",
  )
  .replace(/<link rel="stylesheet"[^>]*>/, () => "<style>" + css + "</style>");
html += "\n<!--\n" + notices.replaceAll("--", "- -") + "\n-->\n";
writeFileSync(process.argv[2] || "dist/preview.html", html);
