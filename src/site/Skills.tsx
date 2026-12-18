import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useContent } from "../lib/content";
import { TechIcon } from "../lib/icons";
import { Cover } from "./Cover";
import { ease, Reveal, TextReveal } from "./ui";

const norm = (s: string) => s.toLowerCase().replace(/\.js$/, "").trim();

export function Skills() {
  const { skills, projects, experiences } = useContent();
  // Ukuran pemakaian dihitung dari data project, bukan persentase karangan.
  const usage = useMemo(() => new Map(skills.map((s) => {
    const word = new RegExp(`(^|[^\\w])${s.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^\\w]|$)`, "i");
    return [s.id, {
      projects: projects.filter((p) => p.tech.some((t) => norm(t) === norm(s.name))),
      jobs: experiences.filter((e) => word.test(e.description)),
    }];
  })), [skills, projects, experiences]);
  const max = Math.max(1, ...[...usage.values()].map((u) => u.projects.length));
  const busiest = skills.reduce((a, s) => ((usage.get(s.id)?.projects.length ?? 0) > (usage.get(a?.id)?.projects.length ?? -1) ? s : a), skills[0]);
  const panel = useRef<HTMLDivElement>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const active = skills.find((s) => s.id === picked) ?? busiest;
  if (!active) return null;
  const use = usage.get(active.id)!;
  const groups = [...new Set(skills.map((s) => s.category))];

  return (
    <section id="skills" className="bg-raised py-24 md:py-40">
      <div className="wrap">
        <TextReveal text="Skills & Technologies" className="h2" />
        <Reveal i={1}><p className="mt-6 max-w-xl text-lg">Pilih satu teknologi untuk melihat project yang benar-benar memakainya. Panjang garis dihitung dari jumlah project, bukan perkiraan.</p></Reveal>
        <div className="mt-12 grid gap-12 md:mt-16 lg:grid-cols-12 lg:gap-8">
          <div className="grid gap-10 lg:col-span-7">
            {groups.map((g) => (
              <div key={g}>
                <h3 className="h3 text-2xl">{g}</h3>
                <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
                  {skills.filter((s) => s.category === g).map((s, i) => {
                    const n = usage.get(s.id)!.projects.length;
                    const on = s.id === active.id;
                    return (
                      <motion.li key={s.id} initial={{ opacity: 0, y: 26 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "0px 0px -8% 0px" }} transition={{ duration: 0.6, ease, delay: i * 0.05 }}>
                        <motion.button type="button" aria-pressed={on} onClick={() => {
                            setPicked(s.id);
                            // Di HP panelnya ada di bawah daftar, jadi bawa pengunjung ke sana.
                            if (innerWidth < 1024) panel.current?.scrollIntoView({ block: "center" });
                          }} onPointerEnter={(e) => e.pointerType === "mouse" && setPicked(s.id)} whileTap={{ scale: 0.97 }}
                          className={`group flex h-full min-h-[8.75rem] w-full flex-col justify-between rounded-lg p-4 text-left transition-colors duration-300 ${on ? "bg-accent text-ground" : "bg-lifted"}`}>
                          <TechIcon name={s.icon} className={`h-8 w-8 transition-transform duration-500 ease-out ${on ? "-translate-y-0.5 scale-110" : ""}`} />
                          <span className="block">
                            <span className="block font-semibold leading-tight">{s.name}</span>
                            {s.level && <span className="block text-[15px] leading-tight">{s.level}</span>}
                            <span className="mt-2 block h-1" aria-hidden>
                              {n > 0 && <motion.span className={`block h-full origin-left rounded-full ${on ? "bg-ground" : "bg-accent"}`} style={{ width: `${(n / max) * 100}%` }} initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 0.9, ease, delay: 0.2 + i * 0.05 }} />}
                            </span>
                          </span>
                        </motion.button>
                      </motion.li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
          <div className="lg:col-span-5 lg:pl-8">
            <div ref={panel} className="lg:sticky lg:top-28" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={active.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.12 } }} transition={{ duration: 0.45, ease }}>
                  <p className="display text-[clamp(2rem,3.6vw,3.5rem)]">{active.name}</p>
                  <p className="mt-3 text-lg">
                    {use.projects.length > 0 ? `Dipakai di ${use.projects.length} dari ${projects.length} project di portfolio ini.`
                      : use.jobs.length > 0 ? "Dipakai dalam pekerjaan berikut." : "Bagian dari perangkat kerja saya, belum ditandai di project tertentu."}
                  </p>
                  {use.projects.length > 0 && (
                    <ul className="mt-6 grid gap-2">
                      {use.projects.slice(0, 4).map((p) => (
                        <li key={p.id}>
                          <Link to={`/projects/${p.slug}`} className="group grid grid-cols-[7rem_1fr_auto] items-center gap-4 rounded-lg bg-lifted p-2 pr-4 transition-colors hover:bg-edge">
                            <span className="aspect-[16/10] overflow-hidden rounded"><Cover project={p} small /></span>
                            <span className="font-semibold leading-tight">{p.title}</span>
                            <ArrowUpRight size={20} aria-hidden className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                  {use.projects.length === 0 && use.jobs.length > 0 && (
                    <ul className="mt-6 grid gap-2">{use.jobs.map((j) => <li key={j.id} className="rounded-lg bg-lifted p-4"><span className="font-semibold">{j.title}</span><br />{j.organization}</li>)}</ul>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
