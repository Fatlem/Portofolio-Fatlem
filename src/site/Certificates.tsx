import { PartnerMark } from "./PartnerMark";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarDays, Maximize2, X } from "lucide-react";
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
      <div className="wrap">
        <div className="cert-heading">
          <TextReveal text="Sertifikat" className="h2" />
          <p>{certificates.length} sertifikat kompetensi, pelatihan, dan penghargaan</p>
        </div>
        <ul className="credential-list" id="credential-list">
          <AnimatePresence initial={false}>
            {list.map(c => {
              const body = (
                <>
                  {c.image ? (
                    <span className="cert-preview">
                      <img src={c.image} alt="" loading="lazy" />
                      <Maximize2 size={17} aria-hidden />
                    </span>
                  ) : <PartnerMark kind="certificate" text={[c.title, c.issuer].join(" ")} />}
                  <span className="credential-info">
                    {c.date && <span className="cert-date"><CalendarDays size={15} aria-hidden />{c.date}</span>}
                    <strong>{c.title}</strong>
                    {c.issuer && <span className="issuer">{c.issuer}</span>}
                  </span>
                </>
              );
              return (
                <motion.li key={c.id} initial={{ y: 12 }} animate={{ y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25, ease }}>
                  {c.image ? <button type="button" onClick={() => setOpen(c)} aria-label={`Buka sertifikat ${c.title}`} className="credential">{body}</button> : <div className="credential">{body}</div>}
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
        {certificates.length > 8 && (
          <div className="mt-10 text-center">
            <button type="button" className="btn-quiet" aria-controls="credential-list" aria-expanded={all}
              onClick={() => {
                if (all) document.getElementById("certificates")?.scrollIntoView();
                setAll(!all);
              }}>{all ? "Tampilkan lebih sedikit" : "Lihat semua sertifikat"}</button>
          </div>
        )}
      </div>
      {open && <Viewer cert={open} close={() => setOpen(null)} />}
    </section>
  );
}
