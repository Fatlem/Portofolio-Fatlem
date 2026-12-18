import { Mail, MailOpen, Reply, Search, Trash2, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import type { Message } from "../../shared/schema";
import { when } from "../lib/format";
import { api } from "./api";
import { useData } from "./data";
import { Empty, PageHead, Pager, Skeleton, useUi } from "./ui";

type Result = { rows: Message[]; total: number; page: number; size: number };

export function MessagesPage() {
  const { toast, confirm } = useUi();
  const { refreshUnread } = useData();
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState("");
  const [term, setTerm] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Result | null>(null);
  const [error, setError] = useState("");
  const [open, setOpen] = useState<Message | null>(null);

  useEffect(() => {
    const t = setTimeout(() => { setTerm(q); setPage(1); }, 300);
    return () => clearTimeout(t);
  }, [q]);
  const load = useCallback(async () => {
    try {
      const r = await api<Result>(`/admin/messages?${new URLSearchParams({ q: term, status, page: String(page) })}`);
      // Halaman terakhir bisa jadi kosong setelah pesan dihapus.
      if (!r.rows.length && page > 1) return setPage(page - 1);
      setData(r);
      setError("");
      return r;
    } catch (e) { setError((e as Error).message); }
  }, [term, status, page]);
  const mark = useCallback(async (m: Message, read: boolean) => {
    try {
      const next = await api<Message>(`/admin/messages/${m.id}`, "PATCH", { read });
      setData((d) => d && { ...d, rows: d.rows.map((r) => (r.id === m.id ? next : r)) });
      setOpen((o) => (o?.id === m.id ? next : o));
      refreshUnread();
      return true;
    } catch (e) { toast((e as Error).message, true); return false; }
  }, [refreshUnread, toast]);
  const view = useCallback((m: Message) => { setOpen(m); if (!m.read) void mark(m, true); }, [mark]);
  const wanted = params.get("open");
  useEffect(() => {
    void load().then((r) => {
      const m = wanted && r ? r.rows.find((x) => String(x.id) === wanted) : null;
      if (m) view(m);
      if (wanted) setParams({}, { replace: true });
    });
    // `wanted` hanya dibaca saat pertama dibuka dari dashboard.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [load]);

  const remove = async (m: Message) => {
    if (!(await confirm({ title: "Hapus pesan ini?", text: `Pesan dari ${m.name} tidak bisa dikembalikan.`, action: "Hapus" }))) return;
    try {
      await api(`/admin/messages/${m.id}`, "DELETE");
      setOpen((o) => (o?.id === m.id ? null : o));
      toast("Pesan dihapus.");
      refreshUnread();
      await load();
    } catch (e) { toast((e as Error).message, true); }
  };

  return (
    <>
      <PageHead title="Pesan" text="Pesan dari form Contact di website." />
      <div className="mb-4 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1"><Search size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden /><input type="search" aria-label="Cari pesan" placeholder="Cari nama, email, atau isi pesan" className="field pl-10" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <select aria-label="Status pesan" className="field sm:w-48" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}><option value="all">Semua pesan</option><option value="unread">Belum dibaca</option><option value="read">Sudah dibaca</option></select>
      </div>
      {error ? <Empty title="Pesan gagal dimuat" text={error}><button type="button" className="abtn-primary" onClick={() => void load()}>Coba lagi</button></Empty>
        : !data ? <Skeleton />
        : !data.total ? <Empty title={term || status !== "all" ? "Tidak ada yang cocok" : "Belum ada pesan"} text={term || status !== "all" ? "Coba kata kunci atau status lain." : "Pesan dari pengunjung website akan muncul di sini."} />
        : (
          <div className={`grid grid-cols-1 items-start gap-3 ${open ? "lg:grid-cols-2" : ""}`}>
            <div>
              <ul className="overflow-hidden rounded-lg bg-raised">
                {data.rows.map((m) => (
                  <li key={m.id} className={`flex items-center border-b border-lifted pr-2 last:border-0 ${open?.id === m.id ? "bg-lifted" : "hover:bg-lifted/40"}`}>
                    <button type="button" className="min-w-0 flex-1 px-4 py-3 text-left text-[16px]" onClick={() => view(m)}>
                      <span className="flex items-baseline justify-between gap-3"><span className={`truncate ${m.read ? "" : "font-semibold text-accent"}`}>{m.name}{!m.read && <span className="sr-only"> (belum dibaca)</span>}</span><span className="shrink-0 text-[14px] text-muted">{when(m.created_at)}</span></span>
                      <span className="block truncate text-[15px] text-muted">{m.subject ? `${m.subject}: ` : ""}{m.body}</span>
                    </button>
                    <button type="button" className="icon-btn" title={m.read ? "Tandai belum dibaca" : "Tandai sudah dibaca"} aria-label={`${m.read ? "Tandai belum dibaca" : "Tandai sudah dibaca"}: ${m.name}`} onClick={() => void mark(m, !m.read)}>{m.read ? <Mail size={18} /> : <MailOpen size={18} />}</button>
                    <button type="button" className="icon-btn hover:text-danger" title="Hapus" aria-label={`Hapus pesan ${m.name}`} onClick={() => void remove(m)}><Trash2 size={18} /></button>
                  </li>
                ))}
              </ul>
              <Pager page={data.page} pages={Math.ceil(data.total / data.size)} total={data.total} onPage={setPage} />
            </div>
            {open && (
              <article className="order-first rounded-lg bg-raised p-5 md:p-6 lg:sticky lg:top-6 lg:order-none" aria-label={`Pesan dari ${open.name}`}>
                <div className="flex items-start justify-between gap-3"><h2 className="h3 text-xl">{open.subject || "Tanpa subjek"}</h2><button type="button" className="icon-btn -m-2" aria-label="Tutup pesan" onClick={() => setOpen(null)}><X size={20} /></button></div>
                <p className="mt-1 text-[16px]">{open.name}, <a className="text-accent underline-offset-4 hover:underline" href={`mailto:${open.email}`}>{open.email}</a></p>
                <p className="text-[14px] text-muted">{when(open.created_at)}</p>
                <p className="mt-5 whitespace-pre-wrap break-words">{open.body}</p>
                <div className="mt-6 flex flex-wrap gap-2">
                  <a className="abtn-primary" href={`mailto:${open.email}?subject=${encodeURIComponent(`Re: ${open.subject || "Pesan dari website"}`)}`}><Reply size={18} aria-hidden /> Balas lewat email</a>
                  <button type="button" className="abtn-quiet" onClick={() => void mark(open, !open.read)}>{open.read ? "Tandai belum dibaca" : "Tandai sudah dibaca"}</button>
                  <button type="button" className="abtn text-danger hover:bg-lifted" onClick={() => void remove(open)}>Hapus</button>
                </div>
              </article>
            )}
          </div>
        )}
    </>
  );
}
