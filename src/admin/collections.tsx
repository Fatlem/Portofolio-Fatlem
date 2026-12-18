import type { ReactNode } from "react";
import { KINDS, LEVELS, type Certificate, type CollectionName, type Content, type Experience, type Project, type Skill } from "../../shared/schema";
import { periodOf } from "../lib/format";
import { TechIcon } from "../lib/icons";
import type { FieldDef } from "./fields";

// Tiap definisi memakai tipe datanya sendiri; tabel dan form cukup tahu bahwa setiap baris punya id.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
export interface CollectionDef {
  name: CollectionName;
  title: string;
  one: string;
  text: string;
  label: (r: Any) => string;
  search: (r: Any) => string;
  filter: { label: string; value: (r: Any) => string; text?: (v: string) => string };
  columns: { head: string; cell: (r: Any) => ReactNode; hide?: boolean }[];
  blank: Record<string, unknown>;
  fields: (c: Content) => FieldDef[];
}
const kindLabel: Record<(typeof KINDS)[number], string> = { work: "Pekerjaan", organization: "Organisasi", education: "Pendidikan" };
const uniq = (a: string[]) => [...new Set(a)].sort();
const Thumb = ({ src }: { src: string }) => <span className="block h-11 w-[4.5rem] shrink-0 overflow-hidden rounded bg-lifted">{src && <img src={src} alt="" loading="lazy" className="h-full w-full object-cover object-top" />}</span>;
const Pill = ({ on, children }: { on?: boolean; children: ReactNode }) => <span className={`inline-block rounded px-2 py-0.5 text-[14px] font-medium ${on ? "bg-accent text-ground" : "bg-lifted"}`}>{children}</span>;

export const defs: Record<CollectionName, CollectionDef> = {
  projects: {
    name: "projects", title: "Projects", one: "project", text: "Urutan di sini sama dengan urutan di website. Semua project yang tayang bergantian di layar laptop 3D.",
    label: (r: Project) => r.title, search: (r: Project) => [r.title, r.summary, r.category, ...r.tech].join(" "),
    filter: { label: "Semua kategori", value: (r: Project) => r.category },
    columns: [
      { head: "Project", cell: (r: Project) => <span className="flex items-center gap-3"><Thumb src={r.thumbnail} /><span className="min-w-0"><span className="block font-semibold">{r.title}</span><span className="block truncate text-[14px] text-muted">{r.tech.join(", ")}</span></span></span> },
      { head: "Kategori", cell: (r: Project) => r.category, hide: true },
      { head: "Status", cell: (r: Project) => <span className="flex flex-wrap gap-1">{r.featured && <Pill on>Unggulan</Pill>}<Pill>{r.published ? "Tayang" : "Draft"}</Pill></span>, hide: true },
    ],
    blank: { title: "", slug: "", summary: "", description: "", category: "", role: "", tech: [], thumbnail: "", gallery: [], features: [], demo_url: "", repo_url: "", featured: false, published: true },
    fields: (c) => [
      { key: "title", label: "Nama project" },
      { key: "slug", label: "Slug", hint: "Alamat halaman: /projects/slug. Terisi otomatis dari nama." },
      { key: "summary", label: "Deskripsi singkat", type: "area", rows: 2, wide: true, hint: "Tampil di kartu project dan hasil pencarian Google." },
      { key: "description", label: "Deskripsi lengkap", type: "area", rows: 8, wide: true, hint: "Kosongkan satu baris untuk memulai paragraf baru." },
      { key: "category", label: "Kategori", suggest: uniq(c.projects.map((p) => p.category)) },
      { key: "role", label: "Peran kamu", placeholder: "Contoh: Frontend Developer" },
      { key: "tech", label: "Teknologi", type: "tags", wide: true, suggest: uniq([...c.skills.map((s) => s.name), ...c.projects.flatMap((p) => p.tech)]), hint: "Nama yang sama dengan skill otomatis terhitung di section Skills." },
      { key: "thumbnail", label: "Thumbnail", type: "image", wide: true },
      { key: "gallery", label: "Galeri", type: "gallery", wide: true, hint: "Gambar pertama tampil paling besar. Maksimal 12 gambar." },
      { key: "features", label: "Keunggulan", type: "features", wide: true, hint: "Tampil di halaman detail project. Tiga sampai empat poin sudah cukup." },
      { key: "demo_url", label: "Link website", placeholder: "https://" },
      { key: "repo_url", label: "Link GitHub (opsional)", placeholder: "https://github.com/", hint: "Kosong = tombol GitHub tidak tampil." },
      { key: "featured", label: "Project unggulan", type: "check", hint: "Tampil di tab Unggulan." },
      { key: "published", label: "Tayangkan", type: "check", hint: "Matikan untuk menyimpan sebagai draft." },
    ],
  },
  skills: {
    name: "skills", title: "Skills", one: "skill", text: "Garis pemakaian di website dihitung otomatis dari jumlah project yang memakai skill ini.",
    label: (r: Skill) => r.name, search: (r: Skill) => `${r.name} ${r.category} ${r.level}`,
    filter: { label: "Semua kategori", value: (r: Skill) => r.category },
    columns: [
      { head: "Skill", cell: (r: Skill) => <span className="flex items-center gap-3 font-semibold"><span className="grid h-11 w-11 place-items-center rounded bg-lifted"><TechIcon name={r.icon} className="h-6 w-6" /></span>{r.name}</span> },
      { head: "Kategori", cell: (r: Skill) => r.category, hide: true },
      { head: "Tingkat", cell: (r: Skill) => r.level || <span className="text-muted">Tidak ditampilkan</span>, hide: true },
    ],
    blank: { name: "", category: "", icon: "", level: "" },
    fields: (c) => [
      { key: "name", label: "Nama skill" },
      { key: "category", label: "Kategori", suggest: uniq(c.skills.map((s) => s.category)), hint: "Kategori baru otomatis jadi kelompok baru di website." },
      { key: "icon", label: "Ikon", type: "icon" },
      { key: "level", label: "Tingkat keahlian", type: "select", options: LEVELS.map((l) => [l, l || "Jangan tampilkan"]) },
    ],
  },
  experiences: {
    name: "experiences", title: "Experience & Education", one: "riwayat", text: "Pengalaman kerja, organisasi, dan pendidikan di bagian Developer Journey.",
    label: (r: Experience) => r.title, search: (r: Experience) => `${r.title} ${r.organization} ${r.location}`,
    filter: { label: "Semua jenis", value: (r: Experience) => r.kind, text: (v) => kindLabel[v as keyof typeof kindLabel] },
    columns: [
      { head: "Posisi", cell: (r: Experience) => <span><span className="block font-semibold">{r.title}</span><span className="block text-[14px] text-muted">{r.organization}</span></span> },
      { head: "Jenis", cell: (r: Experience) => kindLabel[r.kind], hide: true },
      { head: "Periode", cell: (r: Experience) => periodOf(r) || "Belum diisi", hide: true },
    ],
    blank: { kind: "work", title: "", organization: "", location: "", start: "", end: "", current: false, description: "" },
    fields: () => [
      { key: "kind", label: "Jenis", type: "select", options: KINDS.map((k) => [k, kindLabel[k]]) },
      { key: "location", label: "Lokasi" },
      { key: "title", label: "Posisi atau jurusan" },
      { key: "organization", label: "Tempat" },
      { key: "start", label: "Mulai", placeholder: "2025-07", hint: "Tahun saja (2025) atau tahun-bulan (2025-07)." },
      { key: "end", label: "Selesai", placeholder: "2025-12", disabled: (v) => !!v.current },
      { key: "current", label: "Masih berjalan", type: "check", wide: true, hint: "Periode tampil sampai \"Sekarang\"." },
      { key: "description", label: "Deskripsi", type: "area", rows: 5, wide: true },
    ],
  },
  certificates: {
    name: "certificates", title: "Certificates", one: "sertifikat", text: "Sertifikat yang punya gambar bisa dibuka pengunjung.",
    label: (r: Certificate) => r.title, search: (r: Certificate) => `${r.title} ${r.issuer}`,
    filter: { label: "Semua", value: (r: Certificate) => (r.image ? "ada" : "belum"), text: (v) => (v === "ada" ? "Ada gambar" : "Belum ada gambar") },
    columns: [
      { head: "Sertifikat", cell: (r: Certificate) => <span className="flex items-center gap-3"><Thumb src={r.image} /><span><span className="block font-semibold">{r.title}</span><span className="block text-[14px] text-muted">{r.issuer}</span></span></span> },
      { head: "Masa berlaku", cell: (r: Certificate) => r.date, hide: true },
    ],
    blank: { title: "", issuer: "", date: "", description: "", image: "" },
    fields: () => [
      { key: "title", label: "Nama sertifikat", wide: true },
      { key: "issuer", label: "Penerbit" },
      { key: "date", label: "Tanggal atau masa berlaku", placeholder: "Apr 2026 – Apr 2029" },
      { key: "image", label: "Gambar sertifikat", type: "image", wide: true },
      { key: "description", label: "Catatan", type: "area", rows: 3, wide: true },
    ],
  },
};
