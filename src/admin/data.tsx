import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { Content } from "../../shared/schema";
import { api } from "./api";
import { Empty, Skeleton } from "./ui";

const Ctx = createContext<{ content: Content; reload: () => Promise<void>; unread: number; refreshUnread: () => void }>(null!);
export const useData = () => useContext(Ctx);

export function DataProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<Content | null>(null);
  const [unread, setUnread] = useState(0);
  const [error, setError] = useState("");
  const reload = useCallback(async () => { setContent(await api<Content>("/admin/content")); setError(""); }, []);
  const refreshUnread = useCallback(() => void api<{ total: number }>("/admin/messages?status=unread").then((r) => setUnread(r.total)).catch(() => {}), []);
  useEffect(() => {
    reload().catch((e) => setError(e.message));
    refreshUnread();
    const t = setInterval(refreshUnread, 60_000);
    return () => clearInterval(t);
  }, [reload, refreshUnread]);
  if (error && !content) return <div className="p-6"><Empty title="Data gagal dimuat" text={error}><button type="button" className="abtn-primary" onClick={() => reload().catch((e) => setError(e.message))}>Coba lagi</button></Empty></div>;
  if (!content) return <div className="p-6 md:p-10 lg:pl-72"><Skeleton rows={6} /></div>;
  return <Ctx.Provider value={{ content, reload, unread, refreshUnread }}>{children}</Ctx.Provider>;
}
