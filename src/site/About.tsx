import { motion } from "framer-motion";
import { useState } from "react";
import type { Experience } from "../../shared/schema";
import { useContent } from "../lib/content";
import { pad, periodOf } from "../lib/format";
import { ease, ImageReveal, Reveal, TextReveal } from "./ui";

function Journey({ rows }: { rows: Experience[] }) {
  return (
    <ol className="grid gap-2">
      {rows.map((e, i) => (
        <motion.li key={e.id} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "0px 0px -8% 0px" }} transition={{ duration: 0.7, ease, delay: i * 0.05 }}
          className="group grid gap-x-8 gap-y-1 rounded-lg bg-raised p-5 transition-colors duration-300 hover:bg-beige hover:text-ground md:grid-cols-12 md:p-7">
          <p className="font-medium text-accent transition-colors group-hover:text-ground md:col-span-3 md:text-lg">{periodOf(e) || "Selesai"}</p>
          <div className="md:col-span-5">
            <h3 className="h3 text-xl leading-tight md:text-2xl">{e.title}</h3>
            <p className="mt-1">{[e.organization, e.location].filter(Boolean).join(", ")}</p>
          </div>
          {e.description && <p className="mt-2 text-[16px] leading-normal md:col-span-4 md:mt-0">{e.description}</p>}
        </motion.li>
      ))}
    </ol>
  );
}

export function About() {
  const { profile, experiences } = useContent();
  const tabs = [
    ["Pengalaman", experiences.filter((e) => e.kind === "work")],
    ["Organisasi", experiences.filter((e) => e.kind === "organization")],
    ["Pendidikan", experiences.filter((e) => e.kind === "education")],
  ].filter(([, rows]) => rows.length) as [string, Experience[]][];
  const [tab, setTab] = useState(0);
  const [, rows] = tabs[Math.min(tab, tabs.length - 1)] ?? ["", []];

  return (
    <section id="about" className="wrap py-24 md:py-40">
      <TextReveal text="Tentang saya" className="h2" />
      <div className="mt-10 grid gap-10 md:mt-16 md:grid-cols-12 md:gap-8">
        {profile.portrait && <ImageReveal src={profile.portrait} alt={`Foto ${profile.name}`} className="grad-photo aspect-[4/5] md:col-span-5" imgClass="object-[50%_20%]" />}
        <div className={profile.portrait ? "md:col-span-7 md:pl-8 lg:pl-16" : "md:col-span-12"}>
          <Reveal><p className="h3 text-2xl leading-snug md:text-[2.1rem]">{profile.about_lead}</p></Reveal>
          <div className="mt-8 grid gap-4 text-lg">{pad(profile.about_body).map((p, i) => <Reveal key={i} i={i + 1}><p>{p}</p></Reveal>)}</div>
          <div className="mt-12 grid gap-10 sm:grid-cols-2">
            {profile.focus.length > 0 && (
              <Reveal i={1}><h3 className="h3 text-xl">Fokus sekarang</h3><ul className="mt-3 grid gap-2">{profile.focus.map((f) => <li key={f}>{f}</li>)}</ul></Reveal>
            )}
            {profile.interests.length > 0 && (
              <Reveal i={2}><h3 className="h3 text-xl">Yang saya suka kerjakan</h3><ul className="mt-3 flex flex-wrap gap-2">{profile.interests.map((f) => <li key={f} className="rounded-full bg-lifted px-4 py-1.5">{f}</li>)}</ul></Reveal>
            )}
            {(profile.location || profile.availability) && <Reveal i={3}><h3 className="h3 text-xl">Lokasi</h3><p className="mt-3">{profile.location}</p><p className="text-accent">{profile.availability}</p></Reveal>}
            {profile.languages.length > 0 && <Reveal i={4}><h3 className="h3 text-xl">Bahasa</h3><ul className="mt-3">{profile.languages.map((l) => <li key={l}>{l}</li>)}</ul></Reveal>}
          </div>
        </div>
      </div>

      {rows.length > 0 && (
        <div className="mt-24 md:mt-36">
          <div className="mb-8 flex flex-col justify-between gap-6 md:mb-12 md:flex-row md:items-end">
            <TextReveal text="Perjalanan saya" className="h2" />
            {tabs.length > 1 && (
              <div role="group" aria-label="Pilih riwayat" className="flex flex-wrap gap-1 text-sm sm:text-base">
                {tabs.map(([label], i) => (
                  <button key={label} type="button" aria-pressed={i === tab} onClick={() => setTab(i)} className={`relative min-h-11 px-2 sm:px-5 font-semibold transition-colors ${i === tab ? "text-ground" : "hover:text-accent"}`}>
                    {i === tab && <motion.span layoutId="journey" className="absolute inset-0 rounded-full bg-accent" transition={{ duration: 0.45, ease }} />}
                    <span className="relative">{label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <Journey key={tab} rows={rows} />
        </div>
      )}
    </section>
  );
}
