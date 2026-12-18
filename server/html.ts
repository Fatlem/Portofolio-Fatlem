import type { Content } from "../shared/schema";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Sisipkan judul, SEO, favicon, dan konten terbaru dari CMS ke dalam index.html. */
export function renderHtml(template: string, content: Content | null, url: URL): string {
  if (!content) return template;
  const { settings: s } = content;
  const origin = (s.site_url || url.origin).replace(/\/$/, "");
  const abs = (p: string) => (p.startsWith("/") ? origin + p : p);
  const slug = /^\/projects\/([a-z0-9-]+)\/?$/.exec(url.pathname)?.[1];
  const project = slug && content.projects.find((p) => p.slug === slug);
  const title = project ? `${project.title} | ${content.profile.name}` : s.site_title;
  const description = project ? project.summary : s.seo_description;
  const image = project && project.thumbnail ? project.thumbnail : s.og_image;
  const person = {
    "@context": "https://schema.org", "@type": "Person", name: content.profile.name, jobTitle: content.profile.profession,
    url: origin, sameAs: s.socials.map((x) => x.url).filter((u) => u.startsWith("http")),
  };
  const safe = (v: unknown) => JSON.stringify(v).replace(/</g, "\\u003c");
  const head = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<link rel="canonical" href="${esc(origin + (project ? `/projects/${project.slug}` : "/"))}" />`,
    `<link rel="icon" href="${esc(s.favicon || "/favicon.png")}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${esc(origin + url.pathname)}" />`,
    ...(image ? [`<meta property="og:image" content="${esc(abs(image))}" />`, `<meta name="twitter:card" content="summary_large_image" />`] : []),
    `<script type="application/ld+json">${safe(person)}</script>`,
    `<script type="application/json" id="content">${safe(content)}</script>`,
  ].join("\n    ");
  // Fungsi sebagai pengganti: teks yang memuat "$&" tidak boleh dianggap pola.
  return template.replace(/<!--head:start-->[\s\S]*?<!--head:end-->/, () => head);
}

export function sitemap(content: Content | null, url: URL) {
  const origin = (content?.settings.site_url || url.origin).replace(/\/$/, "");
  const urls = ["/", ...(content?.projects ?? []).map((p) => `/projects/${p.slug}`)];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((u) => `<url><loc>${esc(origin + u)}</loc></url>`).join("")}</urlset>`;
}
