import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ArrowUpRight, Download } from "lucide-react";
import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { useContent } from "../lib/content";
import { Cover } from "./Cover";
import { ease, FitText, Magnetic, useMedia } from "./ui";

// Three.js diunduh terpisah supaya teks hero langsung tampil.
const Laptop = lazy(() => import("./Laptop"));

/** WebGL mati atau model gagal dimuat: pakai gambar biasa supaya halaman tetap utuh. */
class Guard extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

const INTRO = 80;
const STEP = 60;

export function Hero() {
  const { profile, projects } = useContent();
  const still = useReducedMotion() ?? false;
  const narrow = useMedia("(max-width: 767px), (max-width: 1100px) and (orientation: portrait)");
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });

  // Semua project bergantian tampil di layar laptop saat di-scroll.
  const shown = projects;
  // Panjang scroll: INTRO untuk memutar laptop ke depan, lalu STEP untuk setiap project (dalam svh).
  const intro = INTRO / (INTRO + shown.length * STEP);
  const [slide, setSlide] = useState(0); // 0 = preview portfolio, 1..n = project
  useMotionValueEvent(p, "change", (v) => {
    if (still) return;
    setSlide(v < intro ? 0 : Math.min(shown.length, 1 + Math.floor(((v - intro) / (1 - intro)) * shown.length)));
  });

  // Layar tegak: laptop ditempatkan persis di ruang kosong antara nama dan teks bawah.
  const top = useRef<HTMLDivElement>(null);
  const bottom = useRef<HTMLDivElement>(null);
  const [slot, setSlot] = useState({ center: 0.48, height: 0.36 });
  useEffect(() => {
    const measure = () => {
      const a = top.current, b = bottom.current;
      if (!a || !b) return;
      const h = a.parentElement!.clientHeight;
      const from = a.offsetTop + a.offsetHeight, to = h - b.offsetHeight;
      setSlot({ center: (from + to) / 2 / h, height: Math.max(0.12, (to - from) / h) });
    };
    const ro = new ResizeObserver(measure);
    for (const el of [top.current!, bottom.current!, top.current!.parentElement!]) ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Adegan project: laptop mengisi ruang di atas judul, jadi judul dua baris tidak menimpanya.
  const caption = useRef<HTMLDivElement>(null);
  const [front, setFront] = useState(0.32);
  useEffect(() => {
    const el = caption.current;
    if (!el) return;
    let width = 0, max = 0;
    const ro = new ResizeObserver(() => {
      if (innerWidth !== width) { width = innerWidth; max = 0; }
      const h = el.offsetHeight / (el.offsetParent?.clientHeight || innerHeight);
      if (h > max && h < 0.6) setFront((max = h));
    });
    ro.observe(el);
    ro.observe(document.documentElement);
    return () => ro.disconnect();
  }, [still]);

  const textY = useTransform(p, [0, intro * 0.75], [0, -90]);
  const textO = useTransform(p, [0, intro * 0.62], [1, 0]);
  const gone = useTransform(p, (v) => (v > intro * 0.62 ? "hidden" : "visible"));
  const [first, ...rest] = profile.name.split(" ");
  const lines = narrow && rest.length ? [first, rest.join(" ")] : [profile.name];
  const current = shown[slide - 1];
  const tall = !still && shown.length > 0;

  return (
    <section id="home" ref={ref} className="relative" style={{ height: tall ? `${100 + INTRO + shown.length * STEP}svh` : "100svh" }}>
      <div className="sticky top-0 h-svh min-h-[620px] overflow-hidden">
        <motion.div ref={top} style={tall ? { y: textY, opacity: textO, visibility: gone } : {}} className="wrap relative z-10 pt-24">
          <h1 className="display uppercase" aria-label={`${profile.name}, ${profile.profession}`}>
            <motion.span aria-hidden className="block" initial={{ clipPath: "inset(0 0 100% 0)", y: 60 }} animate={{ clipPath: "inset(0 0 -10% 0)", y: 0 }} transition={{ duration: 1.1, ease }}>
              <FitText lines={lines} />
            </motion.span>
          </h1>
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease, delay: 0.35 }} className="mt-3 text-[clamp(.95rem,4.6vw,1.125rem)] font-medium text-accent md:mt-5 md:text-2xl">{profile.profession}</motion.p>
        </motion.div>

        <div className="absolute inset-0">
          <Guard fallback={current ? (
            <div className="absolute inset-x-0 top-[10%] grid place-items-center px-5" style={{ bottom: `${front * 100 + 3}%` }}>
              <div key={current.id} className="aspect-[16/10] max-h-full w-full max-w-4xl overflow-hidden rounded-lg bg-lifted" style={narrow ? { width: "100%" } : { width: "auto", height: "100%" }}>
                {current.thumbnail ? <img src={current.thumbnail} alt={`Tampilan ${current.title}`} className="h-full w-full object-cover object-top" /> : <Cover project={current} />}
              </div>
            </div>
          ) : <img src="/images/laptop-fallback.webp" alt="Laptop menampilkan portfolio" className="absolute bottom-[38%] right-0 w-full md:bottom-[4%] md:w-[54%]" />}><Suspense fallback={<Loading value={0} />}><Laptop progress={p} intro={intro} slide={slide} slides={shown} slot={slot} front={front} narrow={narrow} still={still} /></Suspense></Guard>
        </div>

        <motion.div ref={bottom} style={tall ? { y: textY, opacity: textO, visibility: gone } : {}} className="pointer-events-none absolute inset-x-0 bottom-0 z-10">
          <div className="wrap pb-7 md:pb-12">
            <div className="pointer-events-auto md:portrait:max-w-[70%] md:landscape:max-w-[35%]">
              <motion.p initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease, delay: 0.45 }} className="h3 text-[1.35rem] leading-tight md:text-[clamp(1.6rem,2.5vw,2.3rem)]">{profile.headline}</motion.p>
              <motion.p initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease, delay: 0.55 }} className="mt-3 text-[15px] leading-snug md:mt-5 md:text-lg md:leading-relaxed">{profile.intro}</motion.p>
              <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease, delay: 0.65 }} className="mt-5 flex flex-wrap gap-2 md:mt-7">
                <Magnetic><Link to="/#projects" className="btn-accent px-3.5 text-[14px] min-[380px]:px-4 min-[380px]:text-[15px] sm:px-6 sm:text-base">Explore My Work <ArrowDown size={18} aria-hidden /></Link></Magnetic>
                {profile.cv && <Magnetic><a href={profile.cv} download className="btn-quiet px-3.5 text-[14px] min-[380px]:px-4 min-[380px]:text-[15px] sm:px-6 sm:text-base"><Download size={18} aria-hidden /> Download CV</a></Magnetic>}
              </motion.div>
            </div>
          </div>
        </motion.div>

        {tall && (
          <div ref={caption} className="absolute inset-x-0 bottom-0 z-10">
            <div className="wrap pb-8 md:pb-10">
              <AnimatePresence mode="wait">
                {current && (
                  <motion.div key={current.id} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20, transition: { duration: 0.2 } }} transition={{ duration: 0.55, ease }}
                    className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                    <p className="display text-[clamp(2.25rem,min(5.4vw,8.5svh),5.25rem)] md:max-w-[62%]">{current.title}</p>
                    <div className="md:w-[27rem] md:shrink-0">
                      <p className="md:line-clamp-2 text-[15px] leading-snug md:text-[17px]">{current.summary}</p>
                      <Link to={`/projects/${current.slug}`} className="mt-2 inline-flex min-h-11 items-center gap-1.5 font-semibold text-accent underline-offset-4 hover:underline">View Project <ArrowUpRight size={18} aria-hidden /></Link>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              {current && (
                <div className="mt-4 flex items-center gap-4 text-[15px] md:mt-6">
                  <span className="tabular-nums">{slide} dari {shown.length}</span>
                  <span aria-hidden className="h-1 flex-1 overflow-hidden rounded-full bg-lifted"><motion.span className="block h-full origin-left bg-accent" initial={false} animate={{ scaleX: slide / shown.length }} transition={{ duration: 0.5, ease }} /></span>
                  <Link to="/#about" className="inline-flex min-h-11 items-center font-medium underline-offset-4 hover:underline">Lewati</Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export function Loading({ value }: { value: number }) {
  return (
    <div role="status" className="absolute bottom-[42%] left-1/2 w-44 -translate-x-1/2 text-center text-[15px] text-muted md:left-[68%]">
      Memuat laptop 3D, {Math.round(value)}%
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-lifted"><div className="h-full origin-left bg-accent transition-transform" style={{ transform: `scaleX(${value / 100})` }} /></div>
    </div>
  );
}
