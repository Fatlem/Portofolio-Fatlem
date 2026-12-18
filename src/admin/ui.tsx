import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, ChevronLeft, ChevronRight, Loader2, X } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";

/* ── Toast ── */
type Toast = { id: number; text: string; bad?: boolean };
type Ask = { title: string; text: string; action: string; resolve: (ok: boolean) => void };
const Ctx = createContext<{ toast: (text: string, bad?: boolean) => void; confirm: (a: Omit<Ask, "resolve">) => Promise<boolean> }>(null!);
export const useUi = () => useContext(Ctx);

export function UiProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [ask, setAsk] = useState<Ask | null>(null);
  const drop = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const toast = useCallback((text: string, bad = false) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-2), { id, text, bad }]);
    setTimeout(() => drop(id), bad ? 7000 : 3500);
  }, [drop]);
  const confirm = useCallback((a: Omit<Ask, "resolve">) => new Promise<boolean>((resolve) => setAsk({ ...a, resolve })), []);
  const answer = (ok: boolean) => { ask?.resolve(ok); setAsk(null); };
  return (
    <Ctx.Provider value={{ toast, confirm }}>
      {children}
      <div aria-live="polite" className="fixed inset-x-4 bottom-4 z-[100] flex flex-col items-end gap-2 sm:left-auto sm:w-96">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div key={t.id} layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 30 }} role={t.bad ? "alert" : "status"}
              className="flex w-full items-start gap-3 rounded-md bg-ink p-3.5 text-[15px] font-medium text-ground shadow-xl shadow-black/40">
              {t.bad ? <AlertTriangle size={20} className="mt-0.5 shrink-0 text-[#a63d22]" aria-hidden /> : <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-[#4d6b33]" aria-hidden />}
              <span className="flex-1">{t.text}</span>
              <button type="button" aria-label="Tutup notifikasi" onClick={() => drop(t.id)} className="-m-1 p-1"><X size={18} /></button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      {ask && <Confirm {...ask} answer={answer} />}
    </Ctx.Provider>
  );
}

function Confirm({ title, text, action, answer }: Ask & { answer: (ok: boolean) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current!; d.showModal(); return () => d.close(); }, []);
  return (
    <dialog ref={ref} onCancel={(e) => { e.preventDefault(); answer(false); }} onClick={(e) => e.target === e.currentTarget && answer(false)} aria-labelledby="confirm-title"
      className="m-auto w-[min(26rem,92vw)] rounded-lg bg-raised p-0 text-ink backdrop:bg-black/70">
      <div className="p-6">
        <h2 id="confirm-title" className="h3 text-xl">{title}</h2>
        <p className="mt-2 text-[16px]">{text}</p>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" autoFocus className="abtn-quiet" onClick={() => answer(false)}>Batal</button>
          <button type="button" className="abtn-danger" onClick={() => answer(true)}>{action}</button>
        </div>
      </div>
    </dialog>
  );
}

/* ── Potongan kecil ── */
export const Spinner = ({ label = "Memuat data…" }: { label?: string }) => (
  <p role="status" className="flex items-center justify-center gap-3 py-16 text-muted"><Loader2 className="animate-spin" size={20} aria-hidden /> {label}</p>
);
export const Skeleton = ({ rows = 5 }: { rows?: number }) => (
  <div role="status" aria-label="Memuat data" className="grid gap-2">{Array.from({ length: rows }, (_, i) => <div key={i} className="h-16 animate-pulse rounded-md bg-raised" />)}</div>
);
export function Empty({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return <div className="rounded-lg bg-raised px-6 py-14 text-center"><p className="h3 text-lg">{title}</p><p className="mx-auto mt-1 max-w-sm text-[16px] text-muted">{text}</p>{children && <div className="mt-5">{children}</div>}</div>;
}
export function PageHead({ title, text, children }: { title: string; text?: string; children?: ReactNode }) {
  useEffect(() => { document.title = `${title} | CMS Fatlem`; }, [title]);
  return (
    <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end md:mb-8">
      <div><h1 className="h3 text-2xl md:text-3xl">{title}</h1>{text && <p className="mt-1 max-w-2xl text-[16px] text-muted">{text}</p>}</div>
      {children && <div className="flex shrink-0 flex-wrap gap-2">{children}</div>}
    </div>
  );
}
export function Pager({ page, pages, total, onPage }: { page: number; pages: number; total: number; onPage: (p: number) => void }) {
  return (
    <div className="mt-4 flex items-center justify-between gap-4 text-[15px] text-muted">
      <span>{total} data{pages > 1 && `, halaman ${page} dari ${pages}`}</span>
      {pages > 1 && (
        <div className="flex gap-1">
          <button type="button" className="icon-btn" aria-label="Halaman sebelumnya" disabled={page <= 1} onClick={() => onPage(page - 1)}><ChevronLeft size={20} /></button>
          <button type="button" className="icon-btn" aria-label="Halaman berikutnya" disabled={page >= pages} onClick={() => onPage(page + 1)}><ChevronRight size={20} /></button>
        </div>
      )}
    </div>
  );
}
export const SaveButton = ({ busy, children = "Simpan" }: { busy: boolean; children?: ReactNode }) => (
  <button type="submit" className="abtn-primary" disabled={busy}>{busy && <Loader2 size={18} className="animate-spin" aria-hidden />}{busy ? "Menyimpan…" : children}</button>
);
