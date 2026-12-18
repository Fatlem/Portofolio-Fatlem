import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Certificate } from "../../shared/schema";
import { useContent } from "../lib/content";
import { ease, TextReveal } from "./ui";

function Viewer({ cert, close }: { cert: Certificate; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog ref={ref} onCancel={(e) => { e.preventDefault(); close(); }} onClick={(e) => e.target === e.currentTarget && close()} aria-label={cert.title} className="m-auto w-[min(64rem,94vw)] bg-transparent p-0 text-ink backdrop:bg-ground/90">
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4, ease }} className="overflow-hidden rounded-lg bg-raised">
        <div className="flex items-start justify-between gap-4 p-5">
          <p className="font-semibold">{cert.title}</p>
          <button type="button" onClick={close} aria-label="Tutup" className="-m-2 grid h-11 w-11 shrink-0 place-items-center"><X /></button>
        </div>
        <img src={cert.image} alt={`Sertifikat ${cert.title}`} className="max-h-[76vh] w-full object-contain" />
      </motion.div>
    </dialog>
  );
}

export function Certificates() {
  const { certificates } = useContent();
  const [all, setAll] = useState(false);
  const [open, setOpen] = useState<Certificate | null>(null);
  if (!certificates.length) return null;
  const list = all ? certificates : certificates.slice(0, 8);
  return (
    <section id="certificates" className="bg-raised py-24 md:py-40">
      <div className="wrap grid gap-10 md:grid-cols-12 md:gap-8">
        <div className="md:col-span-5">
          <div className="md:sticky md:top-28">
            <TextReveal text="Certificates" className="h2" />
            <p className="mt-6 max-w-sm text-lg">{certificates.length} sertifikat kompetensi, pelatihan, dan penghargaan.</p>
            {certificates.length > 8 && <button type="button" className="btn-quiet mt-6" aria-expanded={all} onClick={() => setAll(!all)}>{all ? "Tampilkan lebih sedikit" : "Lihat semua sertifikat"}</button>}
          </div>
        </div>
        <ul className="grid gap-2 md:col-span-7">
          <AnimatePresence initial={false}>
            {list.map((c, i) => {
              const body = (
                <>
                  <span className="min-w-0 flex-1"><span className="block text-lg font-semibold leading-tight">{c.title}</span><span className="mt-1 block text-[16px] leading-snug">{[c.issuer, c.date].filter(Boolean).join(", ")}</span></span>
                  {c.image && <img src={c.image} alt="" loading="lazy" className="h-16 w-[5.75rem] shrink-0 rounded object-cover" />}
                </>
              );
              const cls = "flex min-h-[6rem] w-full items-center gap-5 rounded-lg bg-lifted p-4 text-left md:px-6";
              return (
                <motion.li key={c.id} initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} viewport={{ once: true, margin: "0px 0px -5% 0px" }} transition={{ duration: 0.6, ease, delay: (i % 8) * 0.04 }}>
                  {c.image ? <button type="button" onClick={() => setOpen(c)} aria-label={`Buka sertifikat ${c.title}`} className={`${cls} transition-colors hover:bg-beige hover:text-ground`}>{body}</button> : <div className={cls}>{body}</div>}
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      </div>
      {open && <Viewer cert={open} close={() => setOpen(null)} />}
    </section>
  );
}
