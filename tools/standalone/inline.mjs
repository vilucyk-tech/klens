// Folds dist-standalone/assets/* into one HTML file that opens from disk.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const dir = "dist-standalone";
const out = process.argv[2] ?? join(dir, "chervonyi-shtorm-karty.html");
let html = readFileSync(join(dir, "index.html"), "utf8");
for (const f of readdirSync(join(dir, "assets"))) {
  const body = readFileSync(join(dir, "assets", f), "utf8");
  const ref = `./assets/${f}`;
  if (f.endsWith(".js")) {
    const tag = new RegExp(`<script[^>]*src="${ref.replace(/[.]/g, "\\.")}"[^>]*></script>`);
    // Classic deferred-style module script; escape any closing tag inside the bundle.
    html = html.replace(tag, () => "");
    html = html.replace("</body>", () => `<script type="module">${body.replace(/<\/script/gi, "<\\/script")}</script>\n</body>`);
  } else if (f.endsWith(".css")) {
    const tag = new RegExp(`<link[^>]*href="${ref.replace(/[.]/g, "\\.")}"[^>]*>`);
    html = html.replace(tag, () => `<style>${body}</style>`);
  }
}
if (html.includes("./assets/")) throw new Error("unresolved asset reference left in HTML");
writeFileSync(out, html);
console.log(`${out} ${(html.length / 1024).toFixed(0)} KB`);
