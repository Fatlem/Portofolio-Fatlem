import type { Config, Context } from "@netlify/functions";
import { createApp } from "../../server/app";
import { renderHtml, sitemap } from "../../server/html";
import { connectPostgres } from "../../server/postgres";
// Dibuat otomatis oleh `npm run build` dari dist/index.html.
import { template } from "../../server/template.generated";

const url = process.env.DATABASE_URL || process.env.NETLIFY_DB_URL;
const app = createApp({ connect: url ? () => connectPostgres(url) : null, env: process.env, local: false });

export default async (req: Request, context: Context) => {
  const u = new URL(req.url);
  if (u.pathname.startsWith("/api/") || u.pathname.startsWith("/media/")) {
    const headers = new Headers(req.headers);
    headers.set("x-nf-client-connection-ip", context.ip ?? "unknown");
    return app.fetch(new Request(req, { headers }));
  }
  const content = await app.content();
  if (u.pathname === "/sitemap.xml") return new Response(sitemap(content, u), { headers: { "Content-Type": "application/xml" } });
  return new Response(renderHtml(template, content, u), {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=0, must-revalidate",
      // CDN menyimpan HTML 1 menit; browser tetap mengambil konten terbaru dari /api/content setelah halaman tampil.
      "Netlify-CDN-Cache-Control": content ? "public, s-maxage=60, stale-while-revalidate=3600" : "no-store",
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
      "Referrer-Policy": "strict-origin-when-cross-origin",
    },
  });
};

export const config: Config = { path: ["/", "/projects/*", "/sitemap.xml", "/api/*", "/media/*"] };
