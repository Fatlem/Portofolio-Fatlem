import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { Activity, Message } from "../../shared/schema";
import { when } from "../lib/format";
import { api } from "./api";
import { Empty, PageHead, Skeleton } from "./ui";

interface Overview {
  counts: Record<"projects" | "published" | "featured" | "no_thumbnail" | "skills" | "experiences" | "certificates" | "no_certificate_image" | "messages" | "unread", number>;
  categories: { category: string; total: number }[];
  activity: Activity[];
  messages: Message[];
}
const verb: Record<string, string> = { create: "ditambahkan", update: "diperbarui", delete: "dihapus", reorder: "diperbarui" };
const noun: Record<string, string> = { projects: "Project", skills: "Skill", experiences: "Riwayat", certificates: "Sertifikat", messages: "", profile: "", settings: "", account: "" };

export function Dashboard() {
  const [d, setD] = useState<Overview | null>(null);
  const [error, setError] = useState("");
  const load = () => { setError(""); api<Overview>("/admin/overview").then(setD).catch((e) => setError(e.message)); };
  useEffect(load, []);
  if (error) return <Empty title="Ringkasan gagal dimuat" text={error}><button type="button" className="abtn-primary" onClick={load}>Coba lagi</button></Empty>;
  if (!d) return <><PageHead title="Dashboard" /><Skeleton /></>;
  const c = d.counts;
  const max = Math.max(1, ...d.categories.map((x) => x.total));
  const stats: [string, number, string, string][] = [
    ["Project", c.projects, `${c.published} tayang, ${c.featured} unggulan`, "projects"],
    ["Pesan masuk", c.messages, c.unread ? `${c.unread} belum dibaca` : "Semua sudah dibaca", "messages"],
    ["Skill", c.skills, "Di section Skills", "skills"],
    ["Sertifikat", c.certificates, `${c.experiences} riwayat kerja dan pendidikan`, "certificates"],
  ];
  const todo = [
    c.no_thumbnail > 0 && { to: "projects", text: `${c.no_thumbnail} project belum punya thumbnail` },
    c.no_certificate_image > 0 && { to: "certificates", text: `${c.no_certificate_image} sertifikat belum punya gambar` },
  ].filter(Boolean) as { to: string; text: string }[];
  return (
    <>
      <PageHead title="Dashboard" />
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(([label, n, note, to]) => (
          <li key={label}><Link to={`/admin/${to}`} className="block h-full rounded-lg bg-raised p-4 transition-colors hover:bg-lifted md:p-5">
            <span className="text-[15px]">{label}</span><span className="h3 my-1 block text-4xl tabular-nums">{n}</span><span className="block text-[14px] leading-snug text-muted">{note}</span>
          </Link></li>
        ))}
      </ul>
      <div className="mt-3 grid gap-3 lg:grid-cols-2">
        <section className="rounded-lg bg-raised p-5">
          <h2 className="font-semibold">Project per kategori</h2>
          <ul className="mt-4 grid gap-3">
            {d.categories.map((x) => (
              <li key={x.category} className="grid grid-cols-[8rem_1fr_1.5rem] items-center gap-3 text-[15px]">
                <span className="truncate">{x.category}</span><span className="h-2.5 rounded-sm bg-accent" style={{ width: `${(x.total / max) * 100}%` }} /><span className="text-right tabular-nums">{x.total}</span>
              </li>
            ))}
            {!d.categories.length && <li className="text-muted">Belum ada project.</li>}
          </ul>
          {todo.length > 0 && <><h2 className="mt-8 font-semibold">Yang bisa dilengkapi</h2><ul className="mt-2">{todo.map((t) => <li key={t.text}><Link to={`/admin/${t.to}`} className="inline-flex min-h-10 items-center text-[16px] text-accent underline-offset-4 hover:underline">{t.text}</Link></li>)}</ul></>}
        </section>
        <section className="rounded-lg bg-raised p-5">
          <h2 className="font-semibold">Aktivitas terbaru</h2>
          {d.activity.length ? (
            <ul className="mt-3 grid gap-3">{d.activity.map((a) => <li key={a.id} className="text-[16px] leading-snug">{(a.action === "reorder" ? ["Urutan", noun[a.entity].toLowerCase(), verb.reorder] : [noun[a.entity], a.label, verb[a.action]]).filter(Boolean).join(" ")}<span className="block text-[14px] text-muted">{when(a.created_at)}</span></li>)}</ul>
          ) : <p className="mt-3 text-[16px] text-muted">Belum ada perubahan. Aktivitas tercatat setiap kali kamu menyimpan sesuatu.</p>}
        </section>
        <section className="rounded-lg bg-raised p-5 lg:col-span-2">
          <div className="flex items-center justify-between"><h2 className="font-semibold">Pesan terbaru</h2><Link to="/admin/messages" className="text-[15px] text-accent underline-offset-4 hover:underline">Buka semua</Link></div>
          {d.messages.length ? (
            <ul className="mt-2">{d.messages.map((m) => <li key={m.id}><Link to={`/admin/messages?open=${m.id}`} className="-mx-2 grid gap-x-4 rounded-md px-2 py-2.5 text-[16px] hover:bg-lifted sm:grid-cols-[12rem_1fr_auto]"><span className={m.read ? "" : "font-semibold text-accent"}>{m.name}</span><span className="truncate">{m.subject || m.body}</span><span className="text-[14px] text-muted">{when(m.created_at)}</span></Link></li>)}</ul>
          ) : <p className="mt-3 text-[16px] text-muted">Belum ada pesan dari pengunjung.</p>}
        </section>
      </div>
    </>
  );
}
