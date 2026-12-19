import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { useContent } from "../lib/content";
import { pad } from "../lib/format";
import { SocialIcon } from "../lib/icons";
import { Cover } from "./Cover";
import { Gallery } from "./Gallery";
import { NotFound } from "./NotFound";
import { Magnetic, Reveal, TextReveal } from "./ui";

export function ProjectPage() {
  const { slug } = useParams();
  const { projects, profile } = useContent();
  const index = projects.findIndex((p) => p.slug === slug);
  const p = projects[index];
  useEffect(() => { if (p) document.title = `${p.title} | ${profile.name}`; }, [p, profile.name]);
  if (!p) return <NotFound />;
  const next = projects[(index + 1) % projects.length];
  const images = p.gallery.length ? p.gallery : p.thumbnail ? [p.thumbnail] : [];
  return (
    <main id="main">
      <div className="wrap pb-24 pt-28 md:pb-40 md:pt-36">
        <Link to="/#projects" className="inline-flex min-h-11 items-center gap-2 font-medium hover:text-accent"><ArrowLeft size={20} aria-hidden /> Semua project</Link>
        <TextReveal as="h1" text={p.title} className="display mt-6 text-[clamp(2.75rem,9vw,9rem)]" />
        <div className="mt-10 grid gap-10 md:mt-16 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-7">
            <Reveal><p className="h3 text-2xl leading-snug md:text-[2.1rem]">{p.summary}</p></Reveal>
            <div className="mt-8 grid max-w-2xl gap-4 text-lg">{pad(p.description).map((t, i) => <Reveal key={i} i={i + 1}><p className="whitespace-pre-line">{t}</p></Reveal>)}</div>
          </div>
          <Reveal i={2} className="md:col-span-4 md:col-start-9">
            <dl className="grid gap-6 text-lg">
              <div><dt className="text-[16px] text-muted">Kategori</dt><dd className="font-semibold">{p.category}</dd></div>
              {p.role && <div><dt className="text-[16px] text-muted">Peran</dt><dd className="font-semibold">{p.role}</dd></div>}
              {p.tech.length > 0 && <div><dt className="text-[16px] text-muted">Teknologi</dt><dd className="mt-2 flex flex-wrap gap-2">{p.tech.map((t) => <span key={t} className="rounded-full bg-lifted px-4 py-1.5 text-[16px]">{t}</span>)}</dd></div>}
            </dl>
            {(p.demo_url || p.repo_url) && (
              <div className="mt-8 flex flex-wrap gap-3">
                {p.demo_url && <Magnetic><a href={p.demo_url} target="_blank" rel="noopener noreferrer" className="btn-accent">{p.demo_url.startsWith("https://www.roblox.com/games/") ? "Main di Roblox" : "Buka website"} <ArrowUpRight size={18} aria-hidden /></a></Magnetic>}
                {p.repo_url && <Magnetic><a href={p.repo_url} target="_blank" rel="noopener noreferrer" className="btn-quiet"><SocialIcon name="github" /> Kode di GitHub</a></Magnetic>}
              </div>
            )}
          </Reveal>
        </div>
        {p.features.length > 0 && (
          <section className="mt-20 md:mt-32">
            <TextReveal text="Keunggulan" className="h2" />
            <ul className="mt-8 grid gap-2 sm:grid-cols-2 md:mt-12">
              {p.features.map((f, i) => (
                <li key={f.title + i} className={i === p.features.length - 1 && p.features.length % 2 ? "sm:col-span-2" : ""}>
                  <Reveal i={i} className="h-full rounded-lg bg-raised p-6 transition-colors duration-300 hover:bg-beige hover:text-ground md:p-8">
                    <h3 className="h3 text-xl leading-tight md:text-2xl">{f.title}</h3>
                    {f.text && <p className="mt-3 max-w-xl">{f.text}</p>}
                  </Reveal>
                </li>
              ))}
            </ul>
          </section>
        )}
        <section className="mt-20 md:mt-32">
          <TextReveal text="Tampilan" className="h2" />
          <div className="mt-8 md:mt-12">
            {images.length ? <Gallery images={images} title={p.title} /> : <div className="aspect-[16/10] overflow-hidden rounded-lg md:aspect-[21/9]"><Cover project={p} /></div>}
          </div>
        </section>
      </div>
      {next && next.id !== p.id && (
        <Link to={`/projects/${next.slug}`} className="group block bg-raised transition-colors duration-500 hover:bg-accent hover:text-ground">
          <div className="wrap flex items-center justify-between gap-8 py-16 md:py-24">
            <span><span className="text-lg">Project berikutnya</span><span className="display mt-2 block text-[clamp(2.25rem,6vw,5.5rem)]">{next.title}</span></span>
            <ArrowUpRight aria-hidden className="h-12 w-12 shrink-0 transition-transform duration-500 ease-out group-hover:-translate-y-2 group-hover:translate-x-2 md:h-20 md:w-20" />
          </div>
        </Link>
      )}
    </main>
  );
}
