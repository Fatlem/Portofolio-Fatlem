import { useState } from "react";
import { passwordSchema, profileSchema, settingsSchema, type SingletonName } from "../../shared/schema";
import { api } from "./api";
import { useData } from "./data";
import { Field, type FieldDef } from "./fields";
import { PageHead, SaveButton, useUi } from "./ui";
import { useForm } from "./useForm";

type Group = [title: string, fields: FieldDef[]];

function SingletonForm({ name, title, text, groups }: { name: SingletonName; title: string; text: string; groups: Group[] }) {
  const { content, reload } = useData();
  const { toast } = useUi();
  const f = useForm(name === "profile" ? profileSchema : settingsSchema, content[name] as Record<string, unknown>, async (data) => {
    await api(`/admin/singletons/${name}`, "PUT", data);
    await reload();
    toast("Perubahan disimpan dan sudah tampil di website.");
  });
  return (
    <form ref={f.form} onSubmit={f.submit} noValidate className="max-w-4xl">
      <PageHead title={title} text={text} />
      <div className="grid gap-12">
        {groups.map(([t, fields]) => (
          <section key={t}>
            <h2 className="h3 mb-4 text-xl">{t}</h2>
            <div className="grid gap-5 md:grid-cols-2">{fields.map((d) => <Field key={d.key} def={d} values={f.values} set={f.set} errors={f.errors} />)}</div>
          </section>
        ))}
      </div>
      <div className="sticky bottom-0 -mx-1 mt-8 flex items-center gap-4 bg-ground px-1 py-4"><SaveButton busy={f.busy} />{f.dirty && <span className="text-[15px] text-accent">Ada perubahan yang belum disimpan</span>}</div>
    </form>
  );
}

export const ProfilePage = () => (
  <SingletonForm name="profile" title="Profil" text="Isi halaman depan dan bagian About Me. Link sosial media dan kontak ada di Pengaturan." groups={[
    ["Halaman depan", [
      { key: "name", label: "Nama" },
      { key: "profession", label: "Profesi" },
      { key: "headline", label: "Headline", wide: true },
      { key: "intro", label: "Deskripsi pembuka", type: "area", rows: 3, wide: true },
      { key: "cv", label: "File CV", type: "pdf", wide: true, hint: "Dipakai tombol Download CV. Kosongkan untuk menyembunyikan tombolnya." },
    ]],
    ["Foto", [
      { key: "portrait", label: "Foto utama", type: "image", wide: true, hint: "Tampil besar di About Me dan di layar laptop 3D." },
      { key: "photo", label: "Foto profil", type: "image", wide: true, hint: "Tampil di bagian Contact dan dashboard." },
    ]],
    ["About Me", [
      { key: "about_lead", label: "Kalimat pembuka", type: "area", rows: 3, wide: true },
      { key: "about_body", label: "Isi About Me", type: "area", rows: 8, wide: true, hint: "Kosongkan satu baris untuk memulai paragraf baru." },
      { key: "focus", label: "Fokus sekarang", type: "list", wide: true },
      { key: "interests", label: "Minat", type: "tags" },
      { key: "languages", label: "Bahasa", type: "list" },
      { key: "location", label: "Lokasi" },
      { key: "availability", label: "Status ketersediaan" },
    ]],
  ]} />
);

export const SettingsPage = () => (
  <SingletonForm name="settings" title="Pengaturan Website" text="Judul, SEO, logo, kontak, dan footer." groups={[
    ["SEO", [
      { key: "site_title", label: "Judul website", wide: true },
      { key: "seo_description", label: "Deskripsi SEO", type: "area", rows: 3, wide: true, hint: "Idealnya 120 sampai 160 karakter." },
      { key: "site_url", label: "Alamat website", placeholder: "https://portofatlem.netlify.app", hint: "Dipakai untuk link canonical dan sitemap." },
    ]],
    ["Logo dan gambar", [
      { key: "logo", label: "Logo", type: "image", wide: true },
      { key: "favicon", label: "Favicon", type: "image", wide: true, hint: "Gambar persegi, misalnya 64 × 64 piksel." },
      { key: "og_image", label: "Gambar saat link dibagikan", type: "image", wide: true, hint: "Tampil di WhatsApp dan LinkedIn. Ukuran ideal 1200 × 630." },
    ]],
    ["Kontak dan sosial media", [
      { key: "contact_headline", label: "Headline kontak", wide: true },
      { key: "contact_text", label: "Teks ajakan", type: "area", rows: 3, wide: true },
      { key: "socials", label: "Link", type: "socials", wide: true },
    ]],
    ["Footer", [{ key: "footer_text", label: "Teks footer", wide: true }]],
  ]} />
);

function PasswordForm({ done }: { done: () => void }) {
  const f = useForm(passwordSchema, { current: "", next: "" }, async (data) => {
    await api("/admin/password", "PUT", data);
    done();
  });
  const input = (k: "current" | "next", label: string, auto: string, hint?: string) => (
    <div data-field={k}>
      <label htmlFor={k} className="mb-1.5 block text-[15px] font-semibold">{label}</label>
      <input id={k} type="password" autoComplete={auto} className="field" value={String(f.values[k])} aria-invalid={!!f.errors[k]} aria-describedby={`${k}-d`} onChange={(e) => f.set(k, e.target.value)} />
      <p id={`${k}-d`} className={`mt-1.5 text-[14px] ${f.errors[k] ? "font-medium text-danger" : "text-muted"}`}>{f.errors[k] ?? hint}</p>
    </div>
  );
  return (
    <form ref={f.form} onSubmit={f.submit} noValidate className="grid max-w-md gap-4">
      {input("current", "Password saat ini", "current-password")}
      {input("next", "Password baru", "new-password", "Minimal 10 karakter.")}
      <div><SaveButton busy={f.busy}>Ganti password</SaveButton></div>
    </form>
  );
}

export function AccountPage({ email }: { email: string }) {
  const { toast } = useUi();
  const [n, setN] = useState(0); // key baru = form kosong lagi
  return (
    <>
      <PageHead title="Akun" text={`Login sebagai ${email}.`} />
      <PasswordForm key={n} done={() => { toast("Password diganti. Perangkat lain otomatis logout."); setN(n + 1); }} />
    </>
  );
}
