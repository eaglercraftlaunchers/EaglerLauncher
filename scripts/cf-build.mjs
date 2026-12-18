/* Cloudflare Pages build: copies EaglerLauncher into dist/ for Cloudflare to serve.
   Cloudflare Pages won't take any single file over 25 MiB, and some clients are bigger (TuffClient.html, astra18.html).
   This repo is private, so those can't be loaded from GitHub Pages like FeatherLauncher does. Instead each big page is
   cut into 20 MiB parts under dist/parts/, and a small page with the same name takes its place. That page downloads
   the parts, joins them and opens the client at the same address, so saved worlds and settings stay where they are.
   A new big client is picked up on the next build with nothing else to change.

   The "Download" buttons for those clients go to <page>?download instead, which joins the parts and saves the whole
   client file. Vercel's analytics script only exists on Vercel, so it's left out here (Cloudflare has its own Web
   Analytics, turned on from the dashboard).

   Cloudflare settings: build command "node scripts/cf-build.mjs", deploy command "npx wrangler deploy" (wrangler.jsonc).
   On the older Pages setup: build output directory "dist" instead of a deploy command. */
import { readdirSync, statSync, mkdirSync, copyFileSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { join, dirname, basename } from "node:path";

const OUT = "dist";
const LIMIT = 25 * 1024 * 1024;
const CHUNK = 20 * 1024 * 1024;
const SKIP = new Set([".git", ".github", "node_modules", OUT, "scripts", "vercel.json", ".vercel", "README.md", "wrangler.jsonc", ".wrangler"]);
const VERCEL = /[ \t]*<script defer src="\/_vercel\/insights\/script\.js"><\/script>\r?\n?/g;

rmSync(OUT, { recursive: true, force: true });
const files = [], big = [];
(function walk(rel) {
  for (const name of readdirSync(rel || ".")) {
    if (!rel && (SKIP.has(name) || name.startsWith("."))) continue;
    const src = rel ? join(rel, name) : name, st = statSync(src);
    if (st.isDirectory()) walk(src);
    else (st.size > LIMIT ? big : files).push(src);
  }
})("");

const out = p => { mkdirSync(dirname(join(OUT, p)), { recursive: true }); return join(OUT, p); };
const web = p => p.split("\\").join("/");
const bigNames = new Set(big.map(p => basename(p)));

for (const src of files) {
  if (!src.endsWith(".html")) { copyFileSync(src, out(src)); continue; }
  let html = readFileSync(src, "utf8").replace(VERCEL, "");
  /* Download buttons for split clients: <a href="TuffClient.html" download ...> -> <a href="TuffClient.html?download" ...> */
  html = html.replace(/<a([^>]*?)href="([^"?#]+\.html)"([^>]*)>/g, (tag, pre, href, post) => {
    if (!bigNames.has(basename(href)) || !/\sdownload(\s|=|$)/.test(pre + " " + post + " ")) return tag;
    return "<a" + pre + 'href="' + href + '?download"' + post.replace(/\sdownload(="[^"]*")?(?=\s|$)/, "") + ">";
  });
  writeFileSync(out(src), html);
}

const loader = readFileSync("scripts/split-loader.html", "utf8");
for (const src of big) {
  const data = Buffer.from(readFileSync(src, "utf8").replace(VERCEL, ""), "utf8");
  const page = web(src), name = basename(page, ".html"), dir = dirname(page) === "." ? "" : dirname(page) + "/";
  const parts = [];
  for (let i = 0, n = 0; i < data.length; i += CHUNK, n++) {
    const part = `parts/${name}-${n}.txt`;
    writeFileSync(out(dir + part), data.subarray(i, i + CHUNK));
    parts.push(part);
  }
  writeFileSync(out(page), loader
    .replace("__PARTS__", JSON.stringify(parts))
    .replace("__SIZE__", String(data.length))
    .replace("__FILE__", JSON.stringify(basename(page)))
    .replace("__TITLE__", name));
  console.log(`${page}: ${(data.length / 1048576).toFixed(1)} MiB in ${parts.length} parts`);
}
console.log(`Copied ${files.length} files to ${OUT}/, split ${big.length} big clients.`);
