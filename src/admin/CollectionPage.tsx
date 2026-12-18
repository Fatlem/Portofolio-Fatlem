import { ArrowDown, ArrowUp, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "./api";
import type { CollectionDef } from "./collections";
import { useData } from "./data";
import { Empty, PageHead, Pager, useUi } from "./ui";

const SIZE = 10;

export function CollectionPage({ def }: { def: CollectionDef }) {
  const { content, reload } = useData();
  const { toast, confirm } = useUi();
  const rows = content[def.name] as { id: number }[];
  const [q, setQ] = useState("");
  const [f, setF] = useState("");
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState(false);

  const options = [...new Set(rows.map(def.filter.value))];
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const list = rows.filter((r) => (!f || def.filter.value(r) === f) && words.every((w) => def.search(r).toLowerCase().includes(w)));
  const pages = Math.max(1, Math.ceil(list.length / SIZE));
  const now = Math.min(page, pages);
  const filtered = !!f || words.length > 0;

  const run = async (job: () => Promise<unknown>, ok: string) => {
    setBusy(true);
    try { await job(); await reload(); toast(ok); } catch (e) { toast((e as Error).message, true); }
    setBusy(false);
  };
  const remove = async (r: { id: number }) => {
    const name = def.label(r);
    if (await confirm({ title: `Hapus ${def.one} ini?`, text: `"${name}" akan hilang dari website dan tidak bisa dikembalikan.`, action: "Hapus" })) {
      await run(() => api(`/admin/${def.name}/${r.id}`, "DELETE"), `"${name}" dihapus.`);
    }
  };
  const shift = (id: number, d: number) => {
    const ids = rows.map((r) => r.id);
    const i = ids.indexOf(id);
    [ids[i], ids[i + d]] = [ids[i + d], ids[i]];
    void run(() => api(`/admin/${def.name}/order`, "PUT", { ids }), "Urutan diperbarui.");
  };

  return (
    <>
      <PageHead title={def.title} text={def.text}><Link to="new" className="abtn-primary"><Plus size={18} aria-hidden /> Tambah {def.one}</Link></PageHead>
      <div className="mb-4 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden />
          <input type="search" aria-label={`Cari ${def.one}`} placeholder={`Cari ${def.one}`} className="field pl-10" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
        </div>
        <select aria-label="Filter" className="field sm:w-56" value={f} onChange={(e) => { setF(e.target.value); setPage(1); }}>
          <option value="">{def.filter.label}</option>
          {options.map((o) => <option key={o} value={o}>{def.filter.text?.(o) ?? o}</option>)}
        </select>
      </div>
      {rows.length === 0 ? (
        <Empty title={`Belum ada ${def.one}`} text={`Tambahkan ${def.one} pertama, lalu hasilnya langsung tampil di website.`}><Link to="new" className="abtn-primary">Tambah {def.one}</Link></Empty>
      ) : list.length === 0 ? (
        <Empty title="Tidak ada yang cocok" text="Coba kata kunci lain atau hapus filternya."><button type="button" className="abtn-quiet" onClick={() => { setQ(""); setF(""); }}>Hapus filter</button></Empty>
      ) : (
        <div className={`overflow-hidden rounded-lg bg-raised transition-opacity ${busy ? "pointer-events-none opacity-60" : ""}`} aria-busy={busy}>
          <table className="w-full table-fixed text-left text-[16px]">
            <thead><tr className="text-[14px] text-muted">{def.columns.map((c) => <th key={c.head} scope="col" className={`px-4 py-3 font-medium ${c.hide ? "hidden md:table-cell md:w-[19%]" : ""}`}>{c.head}</th>)}<th scope="col" className="w-24 px-4 py-3 sm:w-44"><span className="sr-only">Aksi</span></th></tr></thead>
            <tbody>
              {list.slice((now - 1) * SIZE, now * SIZE).map((r) => {
                const i = rows.indexOf(r), name = def.label(r);
                return (
                  <tr key={r.id} className="border-t border-lifted transition-colors hover:bg-lifted/40">
                    {def.columns.map((c) => <td key={c.head} className={`px-4 py-3 align-middle ${c.hide ? "hidden md:table-cell" : ""}`}>{c.cell(r)}</td>)}
                    <td className="py-3 pr-2 align-middle">
                      <div className="flex flex-col items-end justify-end sm:flex-row sm:items-center">
                        {!filtered && (
                          <span className="flex">
                            <button type="button" className="icon-btn" aria-label={`Naikkan ${name}`} title="Naikkan" disabled={i === 0} onClick={() => shift(r.id, -1)}><ArrowUp size={18} /></button>
                            <button type="button" className="icon-btn" aria-label={`Turunkan ${name}`} title="Turunkan" disabled={i === rows.length - 1} onClick={() => shift(r.id, 1)}><ArrowDown size={18} /></button>
                          </span>
                        )}
                        <span className="flex">
                          <Link to={String(r.id)} className="icon-btn" aria-label={`Edit ${name}`} title="Edit"><Pencil size={18} /></Link>
                          <button type="button" className="icon-btn hover:text-danger" aria-label={`Hapus ${name}`} title="Hapus" onClick={() => void remove(r)}><Trash2 size={18} /></button>
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {list.length > 0 && <Pager page={now} pages={pages} total={list.length} onPage={setPage} />}
      {filtered && list.length > 1 && <p className="mt-2 text-[14px] text-muted">Hapus pencarian dan filter untuk mengubah urutan.</p>}
    </>
  );
}
