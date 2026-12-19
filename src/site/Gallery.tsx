import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ease, ImageReveal } from "./ui";

/** Foto pertama paling besar, sisanya dua kolom. Klik foto untuk memperbesar. */
export function Gallery({ images, title }: { images: string[]; title: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const rest = images.length - 1;
  return (
    <>
      <ul className="grid gap-3 sm:grid-cols-2 md:gap-6">
        {images.map((src, i) => {
          const wide = i === 0 || (i === rest && rest % 2 === 1);
          return (
            <li key={src + i} className={wide ? "sm:col-span-2" : ""}>
              <button type="button" onClick={() => setOpen(i)} aria-label={`Enlarge image ${i + 1} of ${images.length}`} className="group block w-full overflow-hidden rounded-lg">
                <ImageReveal src={src} eager={i === 0} alt={`Preview of ${title}, image ${i + 1}`} className={`${/^\/images\/projects\/(mount-yukihana|serenity-isles)/.test(src) ? "aspect-video" : "aspect-[16/10]"} bg-lifted ${wide && i > 0 ? "sm:aspect-[21/10]" : ""}`} imgClass="object-top" />
              </button>
            </li>
          );
        })}
      </ul>
      {open !== null && <Viewer images={images} title={title} index={open} go={setOpen} />}
    </>
  );
}

function Viewer({ images, title, index, go }: { images: string[]; title: string; index: number; go: (i: number | null) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const step = (d: number) => go((index + d + images.length) % images.length);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => { d.close(); document.documentElement.style.overflow = ""; };
  }, []);
  useEffect(() => { box.current?.scrollTo(0, 0); }, [index]);
  const btn = "grid h-12 w-12 place-items-center rounded-full bg-lifted transition-colors hover:bg-accent hover:text-ground";
  return (
    <dialog ref={ref} aria-label={`Images of ${title}`} onCancel={(e) => { e.preventDefault(); go(null); }} onClick={(e) => e.target === e.currentTarget && go(null)}
      onKeyDown={(e) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); }}
      className="m-auto w-[min(96vw,calc((100svh-7rem)*1.6))] max-w-none overflow-visible bg-transparent p-0 text-ink backdrop:bg-ground/95">
      <motion.div key={index} ref={box} initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.35, ease }} className="max-h-[calc(100svh-7rem)] overflow-y-auto overscroll-contain rounded-lg">
        <img src={images[index]} alt={`Preview of ${title}, image ${index + 1}`} className="block w-full" />
      </motion.div>
      <div className="mt-4 flex items-center justify-between">
        <span className="tabular-nums" aria-live="polite">{index + 1} of {images.length}</span>
        <div className="flex gap-2">
          {images.length > 1 && <><button type="button" className={btn} aria-label="Previous image" onClick={() => step(-1)}><ArrowLeft size={20} /></button><button type="button" className={btn} aria-label="Next image" onClick={() => step(1)}><ArrowRight size={20} /></button></>}
          <button type="button" className={btn} aria-label="Close" onClick={() => go(null)}><X size={20} /></button>
        </div>
      </div>
    </dialog>
  );
}
