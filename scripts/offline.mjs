// Build a self-contained preview with no file:// module imports or runtime asset fetches.
import { build } from "vite";
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { extname, join } from "node:path";

const { output } = await build({
  logLevel: "error",
  build: {
    write: false,
    assetsInlineLimit: 500000,
    cssCodeSplit: false,
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
});
const js = output.find((o) => o.type === "chunk");
const css = output
  .filter((o) => o.fileName.endsWith(".css"))
  .map((o) => o.source)
  .join("\n");
if (js.imports.length || js.dynamicImports.length || !css) throw new Error("Incomplete single-file bundle");

const mime = {
  ".mp3": "audio/mpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".pdf": "application/pdf",
};
let html = readFileSync("index.html", "utf8")
  .replace(/<link rel="preload"[^>]*>/g, "")
  .replace("</head>", () => "<style>" + css + "</style></head>")
  .replace(
    /<script[^>]+src="\/src\/main.jsx"[^>]*><\/script>/,
    () => '<script type="module">' + js.code.replace(/<\/script/gi, "<\\/script") + "</script>",
  );
for (const item of readdirSync("public", { recursive: true })) {
  const type = mime[extname(item)];
  if (!type) continue;
  const path = "/" + item.replaceAll("\\", "/");
  if (!html.includes(path)) throw new Error("Missing asset reference " + path);
  const data = readFileSync(join("public", item)).toString("base64");
  html = html.replaceAll(path, () => "data:" + type + ";base64," + data);
}
if (/(src="\/src\/|url\(["']?\/|\/assets\/[^" ]+\.woff2)/.test(html))
  throw new Error("A local reference remains");
const notices = readdirSync("public")
  .filter((name) => name.endsWith("-license.txt"))
  .map((name) => name + "\n" + readFileSync(join("public", name), "utf8"))
  .join("\n\n");
html = html.replace("</head>", () => "<" + "!--\n" + notices.replaceAll("-->", "–>") + "\n-->\n</head>");
writeFileSync("Open-Portfolio.html", html);
console.log("Saved Open-Portfolio.html (" + (Buffer.byteLength(html) / 1048576).toFixed(1) + " MiB)");
