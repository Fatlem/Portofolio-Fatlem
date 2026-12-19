import { Showcase } from "./Showcase";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import type { Project } from "../../shared/schema";
import { useContent } from "../lib/content";
import { Cover } from "./Cover";
import { ease, Magnetic, TextReveal, useMedia } from "./ui";

// Ritme grid: lebar-sempit, sempit-lebar. Kartu sisa di baris terakhir melebar penuh.
const span = (i: number, total: number) => (i === total - 1 && total % 2 ? "md:col-span-12" : [0, 3].includes(i % 4) ? "md:col-span-7" : "md:col-span-5");

function Card({ p, i, total }: { p: Project; i: number; total: number }) {
  return (
    <motion.article layout="position" initial={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.15 } }} viewport={{ once: true, margin: "0px 0px -8% 0px" }} transition={{ duration: 0.85, ease, delay: (i % 2) * 0.09 }}
      className={`group relative ${span(i, total)}`}>
      <div data-cursor className={`${p.demo_url.startsWith("https://www.roblox.com/games/") ? "aspect-video" : "aspect-[16/10]"} overflow-hidden rounded-lg bg-lifted ${i === total - 1 && total % 2 && !p.demo_url.startsWith("https://www.roblox.com/games/") ? "md:aspect-[21/10]" : ""}`}>
        <Cover project={p} className="transition-transform duration-1000 ease-out group-hover:scale-[1.03]" />
      </div>
      <div className="mt-5 flex flex-col items-start justify-between gap-x-6 gap-y-3 lg:flex-row">
        <div>
          <h3 className="h3 text-2xl leading-tight md:text-3xl">
            <Link to={`/projects/${p.slug}`} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-accent">{p.title}</Link>
          </h3>
          <p className="mt-2 max-w-xl">{p.summary}</p>
          <p className="mt-3 text-[16px] text-muted">{[p.category, ...p.tech].join(", ")}</p>
        </div>
        <span aria-hidden className="flex shrink-0 items-center gap-1 font-semibold text-accent lg:mt-1">Lihat proyek <ArrowUpRight size={20} className="transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" /></span>
      </div>
    </motion.article>
  );
}

export function Projects() {
  const { projects } = useContent();
  const [cat, setCat] = useState("Unggulan");
  const featured = projects.filter((p) => p.featured);
  const cats = [...(featured.length ? ["Unggulan"] : []), "Semua", ...new Set(projects.map((p) => p.category))];
  const current = cats.includes(cat) ? cat : cats[0];
  const list = current === "Semua" ? projects : current === "Unggulan" ? featured : projects.filter((p) => p.category === current);

  // Kursor khusus hanya di atas gambar project, dan hanya untuk mouse.
  const fine = useMedia("(hover: hover) and (pointer: fine)");
  const [hot, setHot] = useState(false);
  const x = useSpring(useMotionValue(0), { stiffness: 500, damping: 40 });
  const y = useSpring(useMotionValue(0), { stiffness: 500, damping: 40 });

  return (
    <section id="projects" className="wrap py-24 md:py-40"
      onPointerMove={(e) => {
        if (!fine) return;
        const r = (e.target as Element).closest("article")?.querySelector("[data-cursor]")?.getBoundingClientRect();
        const inside = !!r && e.clientY >= r.top && e.clientY <= r.bottom;
        if (inside && !hot) { x.jump(e.clientX); y.jump(e.clientY); }
        x.set(e.clientX); y.set(e.clientY);
        setHot(inside);
      }}
      onPointerLeave={() => setHot(false)}>
      <div className="flex flex-wrap items-center justify-between gap-5"><TextReveal text="Proyek pilihan" className="h2" /><Showcase /></div>
      <div role="group" aria-label="Filter project" className="-mx-5 mt-8 flex gap-1 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 md:mt-12">
        {cats.map((c) => (
          <button key={c} type="button" aria-pressed={c === current} onClick={() => setCat(c)} className={`relative min-h-11 shrink-0 px-5 font-semibold transition-colors ${c === current ? "text-ground" : "hover:text-accent"}`}>
            {c === current && <motion.span layoutId="filter" className="absolute inset-0 rounded-full bg-accent" transition={{ duration: 0.45, ease }} />}
            <span className="relative">{c}</span>
          </button>
        ))}
      </div>
      <div className="mt-10 grid gap-x-8 gap-y-16 md:grid-cols-12 md:items-end md:gap-y-24">
        <AnimatePresence mode="popLayout" initial={false}>
          {list.map((p, i) => <Card key={`${current}-${p.id}`} p={p} i={i} total={list.length} />)}
        </AnimatePresence>
      </div>
      {list.length === 0 && <p className="mt-10 text-lg">Belum ada project di kategori ini.</p>}
      {current === "Unggulan" && projects.length > featured.length && (
        <div className="mt-16 md:mt-24"><Magnetic><button type="button" className="btn-quiet" onClick={() => { setCat("Semua"); document.getElementById("projects")?.scrollIntoView(); }}>Lihat semua {projects.length} project</button></Magnetic></div>
      )}
      <motion.div aria-hidden style={{ x, y }} className="pointer-events-none fixed left-0 top-0 z-40">
        <motion.span initial={false} animate={{ scale: hot ? 1 : 0 }} transition={{ duration: 0.35, ease }} className="-ml-12 -mt-12 grid h-24 w-24 place-items-center rounded-full bg-ink font-semibold text-ground">Lihat</motion.span>
      </motion.div>
    </section>
  );
}
