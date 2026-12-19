import "./portfolio.css";
import { useAnimate, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Route, Routes, useLocation, useNavigationType } from "react-router-dom";
import { ContentProvider, useContent } from "../lib/content";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { Home } from "./Home";
import { NotFound } from "./NotFound";
import { ProjectPage } from "./ProjectPage";
import { ease } from "./ui";

function Head() {
  const { settings } = useContent();
  useEffect(() => {
    const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (icon && settings.favicon) icon.href = settings.favicon;
  }, [settings.favicon]);
  return null;
}

/**
 * Transisi halaman: tirai beige menutup halaman lama, isi ditukar di baliknya, lalu tirai terbuka.
 * `shown` adalah halaman yang sedang tampil; ia menyusul `location` setelah tirai tertutup.
 */
function usePageTransition() {
  const location = useLocation();
  const [shown, setShown] = useState(location);
  const [curtain, animate] = useAnimate<HTMLDivElement>();
  const still = useReducedMotion();
  const type = useNavigationType();
  const places = useRef(new Map<string, number>());
  useEffect(() => {
    if (location.pathname === shown.pathname) return setShown(location);
    let alive = true;
    places.current.set(shown.key, scrollY);
    // Tombol Back mengembalikan posisi scroll terakhir, misalnya di tengah adegan laptop.
    const back = type === "POP" ? places.current.get(location.key) : undefined;
    const swap = () => {
      setShown(location);
      if (back !== undefined) setTimeout(() => scrollTo({ top: back, behavior: "instant" }), 60);
      else if (!location.hash) scrollTo({ top: 0, behavior: "instant" });
    };
    if (still) return swap();
    void (async () => {
      const el = curtain.current;
      el.style.transformOrigin = "bottom";
      await animate(el, { scaleY: 1 }, { duration: 0.45, ease });
      if (!alive) return;
      swap();
      el.style.transformOrigin = "top";
      await animate(el, { scaleY: 0 }, { duration: 0.6, ease, delay: 0.08 });
    })();
    return () => { alive = false; };
    // Hanya bereaksi pada perpindahan alamat, bukan saat `shown` menyusul.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location]);
  return { shown, curtain };
}

function Shell() {
  const { shown, curtain } = usePageTransition();
  return (
    <>
      <Head />
      <a href="#main" className="btn-accent fixed left-4 top-4 z-[80] -translate-y-24 focus:translate-y-0">Langsung ke konten</a>
      <Header pathname={shown.pathname} />
      <Routes location={shown}>
        <Route path="/" element={<Home />} />
        <Route path="/projects/:slug" element={<ProjectPage key={shown.pathname} />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
      <div ref={curtain} aria-hidden className="pointer-events-none fixed inset-0 z-[70] bg-beige" style={{ transform: "scaleY(0)" }} />
    </>
  );
}

export const Site = () => <ContentProvider><Shell /></ContentProvider>;
