import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";

const docs = resolve("docs");
const keepNames = ["static-api.js", ".nojekyll"];
const backup = resolve(".pages-keep");

mkdirSync(backup, { recursive: true });
for (const name of keepNames) {
  const src = resolve(docs, name);
  if (!existsSync(src)) {
    console.error(`Missing required GitHub Pages file: docs/${name}`);
    process.exit(1);
  }
  cpSync(src, resolve(backup, name));
}

const typed = spawnSync("npx", ["tsc", "--noEmit"], { stdio: "inherit" });
if (typed.status !== 0) process.exit(typed.status ?? 1);

const built = spawnSync(
  "npx",
  ["vite", "build", "--base", "./", "--outDir", "docs", "--emptyOutDir"],
  { stdio: "inherit" },
);
if (built.status !== 0) process.exit(built.status ?? 1);

for (const name of keepNames) {
  cpSync(resolve(backup, name), resolve(docs, name));
}
rmSync(backup, { recursive: true, force: true });

const indexPath = resolve(docs, "index.html");
let html = readFileSync(indexPath, "utf8");
if (!html.includes("static-api.js")) {
  html = html.replace(
    '<script type="module"',
    '<script src="./static-api.js"></script>\n    <script type="module"',
  );
}
html = html.replaceAll('href="/favicon.svg"', 'href="./favicon.svg"');
writeFileSync(indexPath, html);

if (!existsSync(resolve(docs, ".nojekyll"))) {
  console.error("docs/.nojekyll was not restored");
  process.exit(1);
}
if (!existsSync(resolve(docs, "static-api.js"))) {
  console.error("docs/static-api.js was not restored");
  process.exit(1);
}

console.log("GitHub Pages demo written to docs/ with relative asset paths.");
