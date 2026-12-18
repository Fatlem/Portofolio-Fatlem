import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useContent } from "../lib/content";
import { About } from "./About";
import { Certificates } from "./Certificates";
import { Contact } from "./Contact";
import { Hero } from "./Hero";
import { Projects } from "./Projects";
import { Skills } from "./Skills";

export function Home() {
  const { settings } = useContent();
  const { hash, key } = useLocation();
  useEffect(() => { document.title = settings.site_title; }, [settings.site_title]);
  useEffect(() => {
    if (!hash) return;
    const id = requestAnimationFrame(() => {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (!el) return;
      // Adegan laptop panjang sekali: lompat dulu ke dekat tujuan, sisanya baru scroll halus.
      const top = el.getBoundingClientRect().top;
      if (Math.abs(top) > innerHeight * 2) scrollBy({ top: top - Math.sign(top) * innerHeight * 0.6, behavior: "instant" });
      el.scrollIntoView();
    });
    return () => cancelAnimationFrame(id);
  }, [hash, key]);
  return <main id="main"><Hero /><About /><Skills /><Projects /><Certificates /><Contact /></main>;
}
