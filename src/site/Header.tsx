import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useContent } from "../lib/content";
import { ease } from "./ui";

const nav = [["Home", "home"], ["About", "about"], ["Skills", "skills"], ["Projects", "projects"], ["Certificates", "certificates"], ["Contact", "contact"]] as const;

function useActive(pathname: string) {
  const [active, setActive] = useState("home");
  useEffect(() => {
    if (pathname !== "/") return setActive(pathname.startsWith("/projects/") ? "projects" : "");
    const on = () => {
      const line = innerHeight * 0.4;
      let cur = "home";
      for (const [, id] of nav) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) cur = id;
      }
      // Mentok bawah: section terakhir aktif walau layarnya tinggi.
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) cur = "contact";
      setActive(cur);
    };
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, [pathname]);
  return active;
}

export function Header({ pathname }: { pathname: string }) {
  const { settings, profile } = useContent();
  const active = useActive(pathname);
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setSolid(scrollY > 40);
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    if (!open) return;
    document.documentElement.style.overflow = "hidden";
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const wide = () => innerWidth >= 768 && setOpen(false);
    addEventListener("keydown", key);
    addEventListener("resize", wide);
    return () => {
      document.documentElement.style.overflow = "";
      removeEventListener("keydown", key);
      removeEventListener("resize", wide);
    };
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className={`transition-colors duration-500 ${solid || open ? "bg-ground" : "bg-transparent"}`}>
        <div className={`wrap flex items-center justify-between transition-[height] duration-500 ease-out ${solid ? "h-16" : "h-20"}`}>
          <Link to="/#home" onClick={() => setOpen(false)} aria-label={`${profile.name}, back to top`} className="flex h-11 items-center">
            <img src={settings.logo || "/logo.png"} alt="" className={`w-auto transition-[height] duration-500 ease-out ${solid ? "h-9" : "h-11"}`} />
          </Link>
          <nav aria-label="Main navigation" className="hidden gap-2 md:flex">
            {nav.slice(0,-1).map(([label, id]) => (
              <Link key={id} to={`/#${id}`} aria-current={active === id ? "true" : undefined}
                className={`relative flex min-h-11 items-center px-4 font-medium transition-colors ${active === id ? "text-accent" : "text-ink hover:text-accent"}`}>
                {active === id && <motion.span layoutId="nav-active" className="absolute inset-x-4 bottom-0 h-0.5 rounded-full bg-accent" transition={{ duration: 0.5, ease }} />}
                <span className="relative">{label}</span>
              </Link>
            ))}
          </nav>
          <Link to="/#contact" onClick={()=>setOpen(false)} className="contact-nav">Get in touch <ArrowUpRight size={17}/></Link>
          <button type="button" className="-mr-2 grid h-12 w-12 place-items-center md:hidden" aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav id="mobile-menu" aria-label="Main navigation" className="absolute inset-x-0 top-full flex h-[calc(100dvh-4rem)] flex-col justify-center bg-ground px-5 pb-20 md:hidden"
            initial={{ clipPath: "inset(0 0 100% 0)" }} animate={{ clipPath: "inset(0 0 0% 0)" }} exit={{ clipPath: "inset(0 0 100% 0)" }} transition={{ duration: 0.55, ease }}>
            {nav.map(([label, id], i) => (
              <motion.div key={id} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease, delay: 0.12 + i * 0.05 }}>
                <Link to={`/#${id}`} onClick={() => setOpen(false)} className={`display block py-3 text-5xl ${active === id ? "text-accent" : ""}`}>{label}</Link>
              </motion.div>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
