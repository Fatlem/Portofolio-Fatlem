/**
 * Hanya berjalan saat build di Vercel (VERCEL=1): menyusun .vercel/output (Build Output API),
 * yaitu file statis, satu function untuk HTML + API, dan aturan rute.
 */
import { cpSync, mkdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { build } from "esbuild";

if (process.env.VERCEL) {
  const out = ".vercel/output";
  const fn = `${out}/functions/site.func`;
  rmSync(out, { recursive: true, force: true });
  mkdirSync(fn, { recursive: true });
  cpSync("dist", `${out}/static`, { recursive: true });
  // "/" harus dijawab function supaya konten CMS dan SEO ikut tersisip; app.html dipakai dashboard admin.
  renameSync(`${out}/static/index.html`, `${out}/static/app.html`);

  await build({
    entryPoints: ["server/vercel.ts"], outfile: `${fn}/index.mjs`,
    bundle: true, platform: "node", target: "node22", format: "esm", legalComments: "none",
    banner: { js: 'import { createRequire } from "node:module"; const require = createRequire(import.meta.url);' },
  });
  const json = (file: string, data: unknown) => writeFileSync(file, JSON.stringify(data, null, 2));
  json(`${fn}/.vc-config.json`, {
    runtime: "nodejs22.x", handler: "index.mjs", launcherType: "Nodejs", shouldAddHelpers: false,
    supportsResponseStreaming: true, maxDuration: 30, regions: ["sin1"], // Singapura, paling dekat ke Indonesia
  });
  const cache = { "Cache-Control": "public, max-age=31536000, immutable" };
  json(`${out}/config.json`, {
    version: 3,
    routes: [
      { src: "/.*", headers: { "X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY", "Referrer-Policy": "strict-origin-when-cross-origin" }, continue: true },
      { src: "/admin(?:/.*)?", headers: { "X-Robots-Tag": "noindex, nofollow" }, continue: true },
      { src: "/assets/.*", headers: cache, continue: true },
      { src: "/(?:api/.*|media/.*|projects/.*|sitemap\\.xml)?", dest: "/site" },
      { handle: "filesystem" },
      { src: "/.*", dest: "/app.html" },
    ],
  });
  console.log("Output Vercel siap di .vercel/output");
}
