import { gzipSync } from "node:zlib";
import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const projectRoot = process.cwd();
const htmlPath = join(projectRoot, ".next/server/app/index.html");
let html;

try {
  html = readFileSync(htmlPath, "utf8");
} catch {
  console.error("No production homepage found. Run `npm run build` first.");
  process.exitCode = 1;
  process.exit();
}

const scripts = [...html.matchAll(/<script\b([^>]*)>/g)]
  .map(([, attributes]) => {
    const src = attributes.match(/\bsrc="([^"]+)"/)?.[1];
    return { src, legacyOnly: /\bnomodule(?:\s|=|$)/i.test(attributes) };
  })
  .filter(({ src }) => src?.startsWith("/_next/static/") && src.endsWith(".js"));

const unique = new Map(scripts.map(({ src, legacyOnly }) => [src, { src, legacyOnly }]));
const files = [...unique.values()].map(({ src, legacyOnly }) => ({
  source: src,
  legacyOnly,
  path: join(projectRoot, ".next", src.replace(/^\/_next\//, "")),
}));

const missing = files.filter(file => {
  try { return !statSync(file.path).isFile(); } catch { return true; }
});
if (missing.length) {
  console.error("Missing generated script assets:", missing.map(file => file.source).join(", "));
  process.exitCode = 1;
  process.exit();
}

const records = files.map(file => {
  const contents = readFileSync(file.path);
  return { ...file, raw: contents.byteLength, gzip: gzipSync(contents).byteLength };
});
const modern = records.filter(file => !file.legacyOnly);
const legacy = records.filter(file => file.legacyOnly);
const total = group => group.reduce((sum, file) => sum + file.gzip, 0);
const rawTotal = group => group.reduce((sum, file) => sum + file.raw, 0);
const kib = bytes => `${(bytes / 1024).toFixed(1)} KiB`;
const modernGzip = total(modern);

console.log("Homepage JavaScript from production HTML (each file compressed separately)");
console.log(`Modern browsers: ${modern.length} assets · ${kib(rawTotal(modern))} raw · ${kib(modernGzip)} gzip`);
console.log(`Playbook initial-JavaScript target: 180 KiB gzip · ${modernGzip <= 180 * 1024 ? "within target" : "over target"}`);
if (legacy.length) {
  console.log(`Conditional nomodule assets: ${legacy.length} · ${kib(rawTotal(legacy))} raw · ${kib(total(legacy))} gzip (not downloaded by module-capable browsers)`);
}
console.log("Largest modern assets (gzip):");
for (const file of modern.toSorted((left, right) => right.gzip - left.gzip).slice(0, 8)) {
  console.log(`  ${kib(file.gzip).padStart(9)}  ${file.source}`);
}
