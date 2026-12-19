# EaglerLauncher
Main address: https://eaglerlauncher.eaglercraftlaunchers.workers.dev (Cloudflare). The Vercel copy is paused until Jan 17 2027.

Cloudflare settings (Create application > Import a repository): build command `node scripts/cf-build.mjs`, deploy command `npx wrangler deploy`. Settings are in `wrangler.jsonc`.
The older Cloudflare Pages setup works too: build command `node scripts/cf-build.mjs`, build output directory `dist`.
Cloudflare can't hold files over 25 MiB, so the build splits bigger clients into parts that are joined in the browser (see `scripts/cf-build.mjs`).
