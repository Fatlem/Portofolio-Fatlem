import { Award, Briefcase, ExternalLink, FolderKanban, KeyRound, LayoutDashboard, LogOut, Mail, Menu, Settings, UserRound, Wrench, X, type LucideIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, NavLink, Route, Routes, useLocation } from "react-router-dom";
import { api, ApiError } from "./api";
import { CollectionPage } from "./CollectionPage";
import { defs } from "./collections";
import { Dashboard } from "./Dashboard";
import { DataProvider, useData } from "./data";
import { EditPage } from "./EditPage";
import { Login } from "./Login";
import { MessagesPage } from "./MessagesPage";
import { AccountPage, ProfilePage, SettingsPage } from "./SinglePages";
import { Empty, Spinner, UiProvider, useUi } from "./ui";

const nav: [string, string, LucideIcon][] = [
  ["", "Dashboard", LayoutDashboard], ["messages", "Pesan", Mail], ["profile", "Profil", UserRound], ["projects", "Projects", FolderKanban], ["skills", "Skills", Wrench],
  ["experiences", "Experience & Education", Briefcase], ["certificates", "Certificates", Award], ["settings", "Pengaturan Website", Settings], ["account", "Akun", KeyRound],
];

function Shell({ email, logout }: { email: string; logout: () => void }) {
  const { content, unread } = useData();
  const { toast } = useUi();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  useEffect(() => { setOpen(false); scrollTo({ top: 0, behavior: "instant" }); }, [pathname]);
  const out = async () => { try { await api("/auth/logout", "POST", {}); logout(); } catch (e) { toast((e as Error).message, true); } };
  return (
    <div className="min-h-svh bg-ground lg:pl-64">
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between bg-raised px-3 lg:hidden">
        <button type="button" className="icon-btn text-ink" aria-label="Buka menu" aria-expanded={open} onClick={() => setOpen(true)}><Menu /></button>
        <img src={content.settings.logo || "/logo.png"} alt="" className="h-8 w-auto" /><span className="w-10" aria-hidden />
      </header>
      {open && <button type="button" aria-label="Tutup menu" className="fixed inset-0 z-40 bg-black/60 lg:hidden" onClick={() => setOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col overflow-y-auto bg-raised p-3 transition-transform duration-300 ease-out lg:visible lg:translate-x-0 ${open ? "visible translate-x-0" : "invisible -translate-x-full"}`}>
        <div className="flex items-center gap-3 px-2 pb-5 pt-2">
          {content.profile.photo ? <img src={content.profile.photo} alt="" className="h-11 w-11 rounded-full bg-beige object-cover" /> : <span className="h-11 w-11 rounded-full bg-lifted" />}
          <div className="min-w-0 flex-1 leading-tight"><p className="truncate font-semibold">{content.profile.name}</p><p className="truncate text-[14px] text-muted">{email}</p></div>
          <button type="button" className="icon-btn lg:hidden" aria-label="Tutup menu" onClick={() => setOpen(false)}><X /></button>
        </div>
        <nav aria-label="Menu CMS" className="grid gap-0.5">
          {nav.map(([to, label, Icon]) => (
            <NavLink key={to} to={`/admin${to && `/${to}`}`} end={!to} className={({ isActive }) => `flex min-h-11 items-center gap-3 rounded-md px-3 text-[16px] font-medium transition-colors ${isActive ? "bg-accent text-ground" : "hover:bg-lifted"}`}>
              <Icon size={19} aria-hidden /><span className="flex-1">{label}</span>
              {to === "messages" && unread > 0 && <span className="rounded-full bg-ink px-2 text-[14px] font-semibold leading-6 text-ground" aria-label={`${unread} belum dibaca`}>{unread}</span>}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto grid gap-0.5 pt-6">
          <a href="/" target="_blank" rel="noreferrer" className="flex min-h-11 items-center gap-3 rounded-md px-3 text-[16px] hover:bg-lifted"><ExternalLink size={19} aria-hidden /> Lihat website</a>
          <button type="button" onClick={() => void out()} className="flex min-h-11 items-center gap-3 rounded-md px-3 text-left text-[16px] hover:bg-lifted"><LogOut size={19} aria-hidden /> Keluar</button>
        </div>
      </aside>
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 md:py-10">
        <Routes>
          <Route index element={<Dashboard />} />
          <Route path="messages" element={<MessagesPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="account" element={<AccountPage email={email} />} />
          {Object.values(defs).map((d) => [
            <Route key={d.name} path={d.name} element={<CollectionPage key={d.name} def={d} />} />,
            <Route key={`${d.name}-e`} path={`${d.name}/:id`} element={<EditPage def={d} />} />,
          ])}
          <Route path="*" element={<Empty title="Halaman tidak ditemukan" text="Pilih menu di samping."><Link to="/admin" className="abtn-primary">Ke dashboard</Link></Empty>} />
        </Routes>
      </main>
    </div>
  );
}

function Gate() {
  const [email, setEmail] = useState<string | null | undefined>(undefined); // undefined = masih memeriksa sesi
  const [error, setError] = useState("");
  const check = () => {
    setError("");
    setEmail(undefined);
    api<{ email: string }>("/admin/me").then((r) => setEmail(r.email)).catch((e: ApiError) => (e.status === 401 ? setEmail(null) : setError(e.message)));
  };
  useEffect(() => {
    check();
    const out = () => setEmail(null);
    addEventListener("cms:logout", out);
    return () => removeEventListener("cms:logout", out);
  }, []);
  useEffect(() => {
    const m = document.createElement("meta");
    m.name = "robots";
    m.content = "noindex, nofollow";
    document.head.append(m);
    return () => m.remove();
  }, []);
  if (error) return <div className="mx-auto max-w-lg px-5 py-24"><Empty title="CMS belum bisa dibuka" text={error}><button type="button" className="abtn-primary" onClick={check}>Coba lagi</button></Empty></div>;
  if (email === undefined) return <Spinner label="Memeriksa sesi…" />;
  if (email === null) return <Login onLogin={setEmail} />;
  return <DataProvider><Shell email={email} logout={() => setEmail(null)} /></DataProvider>;
}

export default function Admin() {
  return <UiProvider><Gate /></UiProvider>;
}
