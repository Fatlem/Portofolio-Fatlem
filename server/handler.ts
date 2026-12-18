import { createApp } from "./app";
import { renderHtml, sitemap } from "./html";
import { connectPostgres } from "./postgres";
// Dibuat otomatis oleh `npm run build` dari dist/index.html.
import { template } from "./template.generated";

const env = process.env;
// POSTGRES_URL diisi otomatis oleh integrasi database di Vercel.
const url = env.DATABASE_URL || env.POSTGRES_URL || env.NETLIFY_DB_URL;
const app = createApp({ connect: url ? () => connectPostgres(url) : null, env, local: false });

/** Inti backend produksi, dipakai Netlify dan Vercel. `ip` harus berasal dari platform, bukan dari pengunjung. */
export async function handle(req: Request, ip: string): Promise<Response> {
  const u = new URL(req.url);
  if (u.pathname.startsWith("/api/") || u.pathname.startsWith("/media/")) {
    const headers = new Headers(req.headers);
    headers.set("x-nf-client-connection-ip", ip);
    return app.fetch(new Request(req, { headers }));
  }
  const content = await app.content();
  if (u.pathname === "/sitemap.xml") return new Response(sitemap(content, u), { headers: { "Content-Type": "application/xml" } });
  // CDN menyimpan HTML 1 menit; browser tetap mengambil konten terbaru dari /api/content setelah halaman tampil.
  const cdn = content ? "public, s-maxage=60, stale-while-revalidate=3600" : "no-store";
  return new Response(renderHtml(template, content, u), {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=0, must-revalidate",
      "Netlify-CDN-Cache-Control": cdn,
      "Vercel-CDN-Cache-Control": cdn,
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
      "Referrer-Policy": "strict-origin-when-cross-origin",
    },
  });
}
