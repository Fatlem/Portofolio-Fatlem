import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { defaults } from "../../shared/defaults";
import type { Content } from "../../shared/schema";

const Ctx = createContext<Content | null>(null);
export const useContent = () => useContext(Ctx)!;

/** Konten yang sudah disisipkan server ke dalam HTML (lihat server/html.ts). */
function embedded(): Content | null {
  const el = document.getElementById("content");
  try {
    return el?.textContent ? (JSON.parse(el.textContent) as Content) : null;
  } catch {
    return null;
  }
}

export function ContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<Content | null>(embedded);
  useEffect(() => {
    const ctl = new AbortController();
    const timeout = setTimeout(() => ctl.abort(), 8000);
    let alive = true;
    fetch("/api/content", { signal: ctl.signal })
      .then((r) => (r.ok && r.headers.get("content-type")?.includes("json") ? (r.json() as Promise<Content>) : Promise.reject()))
      .then((fresh) => alive && setContent((old) => (JSON.stringify(old) === JSON.stringify(fresh) ? old : fresh)))
      // API mati: pakai konten bawaan supaya portfolio tidak pernah kosong.
      .catch(() => alive && setContent((old) => old ?? defaults))
      .finally(() => clearTimeout(timeout));
    return () => {
      alive = false;
      clearTimeout(timeout);
    };
  }, []);
  if (!content) return <div className="grid min-h-svh place-items-center text-muted" role="status">Loading portfolio…</div>;
  return <Ctx.Provider value={content}>{children}</Ctx.Provider>;
}
