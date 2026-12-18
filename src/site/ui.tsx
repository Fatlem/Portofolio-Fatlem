import { motion, useInView, useMotionValue, useReducedMotion, useSpring, type HTMLMotionProps } from "framer-motion";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

export const ease = [0.16, 1, 0.3, 1] as const;
const view = { once: true, margin: "0px 0px -12% 0px" } as const;

/** Muncul saat di-scroll. `i` dipakai untuk stagger. */
export function Reveal({ i = 0, children, ...rest }: HTMLMotionProps<"div"> & { i?: number }) {
  return (
    <motion.div initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={view} transition={{ duration: 0.8, ease, delay: i * 0.07 }} {...rest}>
      {children}
    </motion.div>
  );
}

/** Teks naik kata demi kata dari balik garisnya. */
export function TextReveal({ text, className, as = "h2", delay = 0 }: { text: string; className?: string; as?: "h1" | "h2" | "p"; delay?: number }) {
  const Tag = motion[as];
  return (
    <Tag className={className} initial="hide" whileInView="show" viewport={view} transition={{ staggerChildren: 0.06, delayChildren: delay }} aria-label={text}>
      {text.split(" ").map((w, i) => (
        <span key={i} aria-hidden className="-mb-[0.14em] inline-block overflow-hidden pb-[0.14em] align-top">
          <motion.span className="inline-block" variants={{ hide: { y: "112%" }, show: { y: 0, transition: { duration: 0.9, ease } } }}>{w}</motion.span>
          {"\u00a0"}
        </span>
      ))}
    </Tag>
  );
}

/** Gambar terbuka dari bawah ke atas dengan skala yang mereda. */
export function ImageReveal({ src, alt, className = "", imgClass = "", eager }: { src: string; alt: string; className?: string; imgClass?: string; eager?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, view);
  const still = useReducedMotion();
  const open = seen || still;
  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <motion.div className="h-full w-full" initial={false} animate={{ clipPath: open ? "inset(0% 0 0 0)" : "inset(100% 0 0 0)" }} transition={{ duration: 1.1, ease }}>
        <motion.img src={src} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" initial={false} animate={{ scale: open ? 1 : 1.18 }} transition={{ duration: 1.5, ease }} className={`h-full w-full object-cover ${imgClass}`} />
      </motion.div>
    </div>
  );
}

/** Tombol yang sedikit tertarik ke arah kursor. */
export function Magnetic({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 16 });
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 16 });
  return (
    <motion.div
      ref={ref} style={{ x, y }} className="inline-block" whileTap={{ scale: 0.97 }}
      onPointerMove={(e) => {
        if (still || e.pointerType !== "mouse") return;
        const r = ref.current!.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * 0.28);
        y.set((e.clientY - r.top - r.height / 2) * 0.35);
      }}
      onPointerLeave={() => { x.set(0); y.set(0); }}
    >
      {children}
    </motion.div>
  );
}

/** Ukur teks lalu besarkan sampai selebar wadahnya. */
export function FitText({ lines, className = "", max = 400 }: { lines: string[]; className?: string; max?: number }) {
  const box = useRef<HTMLSpanElement>(null);
  const [size, setSize] = useState(0);
  const key = lines.join("|");
  useLayoutEffect(() => {
    const el = box.current!;
    const fit = () => {
      const widest = Math.max(...[...el.querySelectorAll<HTMLElement>("[data-line]")].map((l) => l.scrollWidth / parseFloat(getComputedStyle(l).fontSize)));
      if (widest) setSize(Math.min(max, (el.clientWidth * 0.995) / widest));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    void document.fonts.ready.then(fit);
    return () => ro.disconnect();
  }, [key, max]);
  return (
    <span ref={box} className={`block w-full ${className}`} style={{ fontSize: size || "8vw" }}>
      {lines.map((l) => <span key={l} data-line className="block w-max whitespace-nowrap">{l}</span>)}
    </span>
  );
}

export function useMedia(query: string) {
  const [on, set] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const m = matchMedia(query);
    const f = () => set(m.matches);
    f();
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, [query]);
  return on;
}
