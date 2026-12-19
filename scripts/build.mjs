// Builds js/build/ from src/ with content-hashed file names, then points index.html at them and
// stamps ?v=<hash> on the plain CSS/JS files, so browsers and the GitHub Pages cache
// always pick up a new deploy. Run: npm run build
import { build } from "esbuild";
import { readFileSync, writeFileSync, rmSync } from "node:fs";
import { createHash } from "node:crypto";
import { basename } from "node:path";

const root = new URL("../", import.meta.url);
const f = p => new URL(p, root);
rmSync(f("js/build"), { recursive: true, force: true });
const r = await build({
  entryPoints: ["src/enhance.js", "src/hero3d.js", "src/mri3d.js"].map(p => f(p).pathname),
  bundle: true, splitting: true, format: "esm", minify: true, target: "es2020",
  outdir: f("js/build").pathname, entryNames: "[name]-[hash]", chunkNames: "chunk-[hash]", metafile: true, legalComments: "none"
});
const enhance = Object.entries(r.metafile.outputs).find(([, o]) => o.entryPoint && o.entryPoint.endsWith("src/enhance.js"))[0];
let html = readFileSync(f("index.html"), "utf8");
html = html.replace(/js\/build\/enhance[^"]*\.js/, "js/build/" + basename(enhance));
for (const p of ["css/styles.css", "js/data.js", "js/data.vi.js", "js/i18n.js", "js/app.js"]) {
  const h = createHash("sha1").update(readFileSync(f(p))).digest("hex").slice(0, 8);
  html = html.replace(new RegExp(p.replace(/[.]/g, "\\.") + "(\\?v=[^\"]*)?\""), `${p}?v=${h}"`);
}
writeFileSync(f("index.html"), html);
console.log("built", Object.keys(r.metafile.outputs).map(o => basename(o)).join(", "));
