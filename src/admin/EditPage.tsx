import { ArrowLeft } from "lucide-react";
import { useRef } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { collections } from "../../shared/schema";
import { api } from "./api";
import type { CollectionDef } from "./collections";
import { useData } from "./data";
import { Field } from "./fields";
import { Empty, PageHead, SaveButton, useUi } from "./ui";
import { useForm } from "./useForm";

const slugify = (s: string) => s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80).replace(/-$/, "");

export function EditPage({ def }: { def: CollectionDef }) {
  const { id } = useParams();
  const { content } = useData();
  const row = id === "new" ? null : (content[def.name] as { id: number }[]).find((r) => String(r.id) === id);
  if (row === undefined) return <Empty title="Data tidak ditemukan" text="Mungkin sudah dihapus."><Link to={`/admin/${def.name}`} className="abtn-primary">Kembali ke daftar</Link></Empty>;
  return <Form key={id} def={def} row={row} />;
}

function Form({ def, row }: { def: CollectionDef; row: { id: number } | null }) {
  const { content, reload } = useData();
  const { toast, confirm } = useUi();
  const go = useNavigate();
  const back = `/admin/${def.name}`;
  const touchedSlug = useRef(!!row);
  const initial = row ? Object.fromEntries(Object.keys(def.blank).map((k) => [k, (row as Record<string, unknown>)[k]])) : def.blank;
  const f = useForm(collections[def.name], initial, async (data) => {
    await api(row ? `/admin/${def.name}/${row.id}` : `/admin/${def.name}`, row ? "PUT" : "POST", data);
    await reload();
    toast(row ? "Perubahan disimpan dan sudah tampil di website." : `${def.one[0].toUpperCase()}${def.one.slice(1)} baru ditambahkan.`);
    go(back);
  });
  const set = (k: string, v: unknown) => {
    f.set(k, v);
    if (def.name !== "projects") return;
    if (k === "slug") touchedSlug.current = v !== "";
    if (k === "title" && !touchedSlug.current) f.set("slug", slugify(String(v)));
  };
  const leave = async () => {
    if (!f.dirty || (await confirm({ title: "Buang perubahan?", text: "Perubahan di form ini belum disimpan.", action: "Buang" }))) go(back);
  };
  return (
    <form ref={f.form} onSubmit={f.submit} noValidate className="max-w-4xl">
      <button type="button" onClick={() => void leave()} className="mb-3 inline-flex min-h-10 items-center gap-2 text-[15px] text-muted hover:text-ink"><ArrowLeft size={18} aria-hidden /> {def.title}</button>
      <PageHead title={row ? `Edit ${def.label(row)}` : `Tambah ${def.one}`} />
      <div className="grid gap-5 md:grid-cols-2">{def.fields(content).map((d) => <Field key={d.key} def={d} values={f.values} set={set} errors={f.errors} />)}</div>
      <div className="sticky bottom-0 -mx-1 mt-8 flex gap-2 bg-ground px-1 py-4">
        <SaveButton busy={f.busy} />
        <button type="button" className="abtn-quiet" onClick={() => void leave()}>Batal</button>
      </div>
    </form>
  );
}
