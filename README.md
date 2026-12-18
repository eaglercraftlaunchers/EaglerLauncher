# EaglerLauncher
Main address: https://eaglerlauncher.pages.dev (Cloudflare Pages). The Vercel copy is paused until Jan 17 2027.

Cloudflare Pages settings: build command `node scripts/cf-build.mjs`, build output directory `dist`.
Cloudflare can't hold files over 25 MiB, so the build splits bigger clients into parts that are joined in the browser (see `scripts/cf-build.mjs`).
