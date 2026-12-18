import { ArrowDown, ArrowUp, FileText, ImagePlus, Loader2, Plus, Trash2, X } from "lucide-react";
import { useId, useRef, useState, type ReactNode } from "react";
import { SOCIAL_ICONS, type Settings } from "../../shared/schema";
import { TechIcon, techIcons } from "../lib/icons";
import { type ApiError, upload } from "./api";
import { useUi } from "./ui";

export interface FieldDef {
  key: string;
  label: string;
  type?: "text" | "area" | "select" | "check" | "tags" | "image" | "pdf" | "gallery" | "list" | "icon" | "socials" | "features";
  hint?: string;
  options?: [string, string][];
  suggest?: string[];
  rows?: number;
  wide?: boolean;
  placeholder?: string;
  disabled?: (v: Record<string, unknown>) => boolean;
}
type Set = (v: unknown) => void;

function usePick(accept: string, onUrl: (urls: string[]) => void, multiple = false) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(0);
  const { toast } = useUi();
  const send = async (files: File[]) => {
    const urls: string[] = [];
    for (const [i, f] of files.entries()) {
      setBusy(files.length - i);
      try { urls.push(await upload(f)); } catch (e) { toast(`${f.name}: ${(e as ApiError).message}`, true); }
    }
    setBusy(0);
    if (urls.length) onUrl(urls);
  };
  const el = <input ref={input} type="file" accept={accept} multiple={multiple} className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => { void send([...(e.target.files ?? [])]); e.target.value = ""; }} />;
  return { el, busy, open: () => input.current?.click(), send };
}
const IMG = "image/png,image/jpeg,image/webp,image/gif";

function ImageField({ id, value, set, label }: { id: string; value: string; set: Set; label: string }) {
  const pick = usePick(IMG, (u) => set(u[0]));
  const [over, setOver] = useState(false);
  return (
    <div className={`flex flex-col gap-4 rounded-md border border-dashed p-3 sm:flex-row sm:items-center ${over ? "border-accent" : "border-edge"}`}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); void pick.send([...e.dataTransfer.files].slice(0, 1)); }}>
      <div className="flex h-28 w-full shrink-0 items-center justify-center overflow-hidden rounded bg-lifted p-1 sm:w-44">
        {pick.busy ? <Loader2 className="animate-spin text-muted" aria-label="Mengupload" /> : value ? <img src={value} alt={`Pratinjau ${label}`} className="max-h-full max-w-full object-contain" /> : <ImagePlus className="text-muted" aria-hidden />}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap gap-2">
          <button type="button" className="abtn-quiet" onClick={pick.open} disabled={!!pick.busy}>{value ? "Ganti gambar" : "Pilih gambar"}</button>
          {value && <button type="button" className="abtn text-danger hover:bg-lifted" onClick={() => set("")}>Lepas</button>}
        </div>
        <input id={id} className="field mt-2" value={value} placeholder="atau tempel URL https://" aria-label={`URL ${label}`} onChange={(e) => set(e.target.value)} />
        <p className="mt-1.5 text-[14px] text-muted">JPG, PNG, WebP, atau GIF. Gambar besar dikecilkan otomatis.</p>
      </div>
      {pick.el}
    </div>
  );
}

function PdfField({ id, value, set }: { id: string; value: string; set: Set }) {
  const pick = usePick("application/pdf", (u) => set(u[0]));
  return (
    <div className="flex flex-wrap items-center gap-2">
      {value && <a href={value} target="_blank" rel="noreferrer" className="abtn-quiet"><FileText size={18} aria-hidden /> Lihat CV sekarang</a>}
      <button id={id} type="button" className="abtn-quiet" onClick={pick.open} disabled={!!pick.busy}>{pick.busy ? "Mengupload…" : value ? "Ganti PDF" : "Pilih PDF"}</button>
      {value && <button type="button" className="abtn text-danger hover:bg-lifted" onClick={() => set("")}>Lepas</button>}
      {pick.el}
    </div>
  );
}

const move = <T,>(a: T[], i: number, d: number) => { const b = [...a]; [b[i], b[i + d]] = [b[i + d], b[i]]; return b; };

function Gallery({ value, set }: { value: string[]; set: Set }) {
  const pick = usePick(IMG, (u) => set([...value, ...u]), true);
  return (
    <div>
      {value.length > 0 && (
        <ul className="mb-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {value.map((src, i) => (
            <li key={src + i} className="overflow-hidden rounded-md bg-lifted">
              <img src={src} alt={`Galeri ${i + 1}`} className="aspect-[16/10] w-full object-cover object-top" />
              <div className="flex justify-between">
                <button type="button" className="icon-btn" aria-label={`Majukan gambar ${i + 1}`} disabled={i === 0} onClick={() => set(move(value, i, -1))}><ArrowUp size={17} className="-rotate-90" /></button>
                <button type="button" className="icon-btn" aria-label={`Mundurkan gambar ${i + 1}`} disabled={i === value.length - 1} onClick={() => set(move(value, i, 1))}><ArrowDown size={17} className="-rotate-90" /></button>
                <button type="button" className="icon-btn hover:text-danger" aria-label={`Lepas gambar ${i + 1}`} onClick={() => set(value.filter((_, x) => x !== i))}><Trash2 size={17} /></button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <button type="button" className="abtn-quiet" onClick={pick.open} disabled={!!pick.busy}><ImagePlus size={18} aria-hidden /> {pick.busy ? `Mengupload, sisa ${pick.busy}` : "Tambah gambar galeri"}</button>
      {pick.el}
    </div>
  );
}

function Tags({ id, value, set, suggest, placeholder }: { id: string; value: string[]; set: Set; suggest?: string[]; placeholder?: string }) {
  const [t, setT] = useState("");
  const add = (raw: string) => {
    const next = raw.split(",").map((s) => s.trim()).filter((s) => s && !value.some((v) => v.toLowerCase() === s.toLowerCase()));
    if (next.length) set([...value, ...next]);
    setT("");
  };
  return (
    <div className="field flex flex-wrap items-center gap-1.5 focus-within:border-accent">
      {value.map((v) => (
        <span key={v} className="inline-flex items-center gap-1 rounded bg-lifted py-1 pl-2.5 pr-1">{v}<button type="button" aria-label={`Hapus ${v}`} onClick={() => set(value.filter((x) => x !== v))} className="rounded p-0.5 hover:text-danger"><X size={15} /></button></span>
      ))}
      <input id={id} value={t} list={`${id}-l`} placeholder={value.length ? "" : placeholder ?? "Ketik lalu Enter"} className="min-w-[8rem] flex-1 bg-transparent py-0.5 focus:outline-none"
        onChange={(e) => setT(e.target.value)} onBlur={() => t.trim() && add(t)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === ",") { e.preventDefault(); add(t); }
          else if (e.key === "Backspace" && !t && value.length) set(value.slice(0, -1));
        }} />
      {suggest && <datalist id={`${id}-l`}>{suggest.filter((s) => !value.includes(s)).map((s) => <option key={s} value={s} />)}</datalist>}
    </div>
  );
}

function List({ id, value, set, label }: { id: string; value: string[]; set: Set; label: string }) {
  return (
    <div className="grid gap-2">
      {value.map((v, i) => (
        <div key={i} className="flex gap-1">
          <input id={i === 0 ? id : undefined} className="field" aria-label={`${label} ${i + 1}`} value={v} onChange={(e) => set(value.map((x, n) => (n === i ? e.target.value : x)))} />
          <button type="button" className="icon-btn hover:text-danger" aria-label={`Hapus ${label} ${i + 1}`} onClick={() => set(value.filter((_, n) => n !== i))}><Trash2 size={18} /></button>
        </div>
      ))}
      <button type="button" className="abtn-quiet justify-self-start" onClick={() => set([...value, ""])}><Plus size={18} aria-hidden /> Tambah baris</button>
    </div>
  );
}

type Feature = { title: string; text: string };
function Features({ value, set, errors }: { value: Feature[]; set: Set; errors: Record<string, string> }) {
  const put = (i: number, p: Partial<Feature>) => set(value.map((x, n) => (n === i ? { ...x, ...p } : x)));
  return (
    <div className="grid gap-3">
      {value.map((f, i) => {
        const err = errors[`features.${i}.title`] ?? errors[`features.${i}.text`];
        return (
          <div key={i} className="rounded-md bg-raised p-3">
            <div className="flex gap-1">
              <input className="field" aria-label={`Judul keunggulan ${i + 1}`} placeholder="Judul singkat" value={f.title} aria-invalid={!!errors[`features.${i}.title`]} onChange={(e) => put(i, { title: e.target.value })} />
              <button type="button" className="icon-btn" aria-label={`Naikkan keunggulan ${i + 1}`} disabled={i === 0} onClick={() => set(move(value, i, -1))}><ArrowUp size={18} /></button>
              <button type="button" className="icon-btn hover:text-danger" aria-label={`Hapus keunggulan ${i + 1}`} onClick={() => set(value.filter((_, n) => n !== i))}><Trash2 size={18} /></button>
            </div>
            <textarea className="field mt-2" rows={2} aria-label={`Penjelasan keunggulan ${i + 1}`} placeholder="Penjelasan satu kalimat" value={f.text} aria-invalid={!!errors[`features.${i}.text`]} onChange={(e) => put(i, { text: e.target.value })} />
            {err && <p className="mt-1.5 text-[14px] font-medium text-danger">{err}</p>}
          </div>
        );
      })}
      <button type="button" className="abtn-quiet justify-self-start" onClick={() => set([...value, { title: "", text: "" }])}><Plus size={18} aria-hidden /> Tambah keunggulan</button>
    </div>
  );
}

type Social = Settings["socials"][number];
function Socials({ value, set, errors }: { value: Social[]; set: Set; errors: Record<string, string> }) {
  const put = (i: number, p: Partial<Social>) => set(value.map((x, n) => (n === i ? { ...x, ...p } : x)));
  return (
    <div className="grid gap-3">
      {value.map((s, i) => {
        const err = errors[`socials.${i}.label`] ?? errors[`socials.${i}.url`];
        return (
          <div key={i} className="rounded-md bg-lifted p-3">
            <div className="grid items-center gap-2 sm:grid-cols-[9rem_10rem_1fr_auto]">
              <select className="field" aria-label={`Ikon link ${i + 1}`} value={s.icon} onChange={(e) => put(i, { icon: e.target.value as Social["icon"] })}>{SOCIAL_ICONS.map((o) => <option key={o}>{o}</option>)}</select>
              <input className="field" aria-label={`Nama link ${i + 1}`} placeholder="Nama" value={s.label} aria-invalid={!!errors[`socials.${i}.label`]} onChange={(e) => put(i, { label: e.target.value })} />
              <input className="field" aria-label={`Alamat link ${i + 1}`} placeholder="https://, mailto:, atau tel:" value={s.url} aria-invalid={!!errors[`socials.${i}.url`]} onChange={(e) => put(i, { url: e.target.value })} />
              <div className="flex">
                <button type="button" className="icon-btn hover:bg-edge" aria-label={`Naikkan link ${i + 1}`} disabled={i === 0} onClick={() => set(move(value, i, -1))}><ArrowUp size={18} /></button>
                <button type="button" className="icon-btn hover:bg-edge" aria-label={`Turunkan link ${i + 1}`} disabled={i === value.length - 1} onClick={() => set(move(value, i, 1))}><ArrowDown size={18} /></button>
                <button type="button" className="icon-btn hover:bg-edge hover:text-danger" aria-label={`Hapus link ${i + 1}`} onClick={() => set(value.filter((_, n) => n !== i))}><Trash2 size={18} /></button>
              </div>
            </div>
            {err && <p className="mt-2 text-[14px] font-medium text-danger">{err}</p>}
          </div>
        );
      })}
      <button type="button" className="abtn-quiet justify-self-start" onClick={() => set([...value, { label: "", url: "", icon: "website" }])}><Plus size={18} aria-hidden /> Tambah link</button>
    </div>
  );
}

export function Field({ def, values, set, errors }: { def: FieldDef; values: Record<string, unknown>; set: (k: string, v: unknown) => void; errors: Record<string, string> }) {
  const id = useId();
  const v = values[def.key];
  const on: Set = (x) => set(def.key, x);
  // Error untuk item di dalam daftar (mis. "focus.1") ditampilkan di bawah daftarnya.
  const error = errors[def.key] ?? (["socials", "features"].includes(def.type ?? "") ? undefined : Object.entries(errors).find(([k]) => k.startsWith(`${def.key}.`))?.[1]);
  const common = { id, "aria-invalid": !!error, "aria-describedby": error ? `${id}-e` : def.hint ? `${id}-h` : undefined, disabled: def.disabled?.(values) };
  if (def.type === "check") {
    return (
      <label className={`flex cursor-pointer items-start gap-3 rounded-md bg-raised p-3.5 ${def.wide ? "md:col-span-2" : ""}`}>
        <input type="checkbox" name={def.key} checked={!!v} onChange={(e) => on(e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-accent" />
        <span><span className="font-semibold">{def.label}</span>{def.hint && <span className="block text-[14px] leading-snug text-muted">{def.hint}</span>}</span>
      </label>
    );
  }
  let input: ReactNode;
  switch (def.type) {
    case "area": input = <textarea {...common} name={def.key} className="field" rows={def.rows ?? 4} value={String(v ?? "")} onChange={(e) => on(e.target.value)} />; break;
    case "select": input = <select {...common} name={def.key} className="field" value={String(v ?? "")} onChange={(e) => on(e.target.value)}>{def.options!.map(([o, l]) => <option key={o} value={o}>{l}</option>)}</select>; break;
    case "tags": input = <Tags id={id} value={v as string[]} set={on} suggest={def.suggest} placeholder={def.placeholder} />; break;
    case "image": input = <ImageField id={id} value={String(v ?? "")} set={on} label={def.label} />; break;
    case "pdf": input = <PdfField id={id} value={String(v ?? "")} set={on} />; break;
    case "gallery": input = <Gallery value={v as string[]} set={on} />; break;
    case "list": input = <List id={id} value={v as string[]} set={on} label={def.label} />; break;
    case "socials": input = <Socials value={v as Social[]} set={on} errors={errors} />; break;
    case "features": input = <Features value={v as Feature[]} set={on} errors={errors} />; break;
    case "icon": input = (
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-md bg-lifted"><TechIcon name={String(v ?? "")} className="h-6 w-6" /></span>
        <select {...common} name={def.key} className="field" value={String(v ?? "")} onChange={(e) => on(e.target.value)}>
          <option value="">Ikon kode (umum)</option>
          {v && !Object.hasOwn(techIcons, String(v)) ? <option value={String(v)}>Ikon kode (umum)</option> : null}
          {Object.entries(techIcons).sort((a, b) => a[1].title.localeCompare(b[1].title)).map(([k, i]) => <option key={k} value={k}>{i.title}</option>)}
        </select>
      </div>); break;
    default: input = (<>
      <input {...common} name={def.key} className="field disabled:opacity-50" value={String(v ?? "")} placeholder={def.placeholder} list={def.suggest ? `${id}-l` : undefined} onChange={(e) => on(e.target.value)} />
      {def.suggest && <datalist id={`${id}-l`}>{def.suggest.map((s) => <option key={s} value={s} />)}</datalist>}
    </>);
  }
  return (
    <div className={def.wide ? "md:col-span-2" : ""} data-field={def.key}>
      <label htmlFor={id} className="mb-1.5 block text-[15px] font-semibold">{def.label}</label>
      {input}
      {error ? <p id={`${id}-e`} className="mt-1.5 text-[14px] font-medium text-danger">{error}</p> : def.hint && <p id={`${id}-h`} className="mt-1.5 text-[14px] leading-snug text-muted">{def.hint}</p>}
    </div>
  );
}
