import { Eye, EyeOff } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { fieldErrors, loginSchema } from "../../shared/schema";
import { api, ApiError } from "./api";
import { SaveButton } from "./ui";

export function Login({ onLogin }: { onLogin: (email: string) => void }) {
  const [v, set] = useState({ email: "", password: "" });
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [fail, setFail] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { document.title = "Login | CMS Fatlem"; }, []);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setFail("");
    const r = loginSchema.safeParse(v);
    if (!r.success) return setErrors(fieldErrors(r.error));
    setBusy(true);
    try { onLogin((await api<{ email: string }>("/auth/login", "POST", r.data)).email); }
    catch (err) { setFail((err as ApiError).message); setBusy(false); }
  };
  return (
    <main className="grid min-h-svh bg-ground lg:grid-cols-2">
      <div className="hidden overflow-hidden bg-beige lg:block"><img src="/images/wisuda.webp" alt="" className="h-full max-h-svh w-full object-cover object-[50%_25%]" /></div>
      <div className="flex flex-col justify-center px-5 py-12 sm:px-12 lg:px-20">
        <form onSubmit={submit} noValidate className="mx-auto w-full max-w-sm">
          <img src="/logo.png" alt="Logo Fatlem" className="h-14 w-auto" />
          <h1 className="h3 mt-8 text-3xl">Masuk ke CMS</h1>
          <div className="mt-8 grid gap-5">
            <div>
              <label htmlFor="email" className="mb-1.5 block text-[15px] font-semibold">Email</label>
              <input id="email" type="email" autoComplete="username" autoFocus className="field" value={v.email} aria-invalid={!!errors.email} aria-describedby="email-e" onChange={(e) => { set({ ...v, email: e.target.value }); setErrors({}); }} />
              {errors.email && <p id="email-e" className="mt-1.5 text-[14px] font-medium text-danger">{errors.email}</p>}
            </div>
            <div>
              <label htmlFor="password" className="mb-1.5 block text-[15px] font-semibold">Password</label>
              <div className="relative">
                <input id="password" type={show ? "text" : "password"} autoComplete="current-password" className="field pr-12" value={v.password} aria-invalid={!!errors.password} aria-describedby="password-e" onChange={(e) => { set({ ...v, password: e.target.value }); setErrors({}); }} />
                <button type="button" className="icon-btn absolute right-0.5 top-0.5" aria-label={show ? "Sembunyikan password" : "Tampilkan password"} onClick={() => setShow(!show)}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
              </div>
              {errors.password && <p id="password-e" className="mt-1.5 text-[14px] font-medium text-danger">{errors.password}</p>}
            </div>
            {fail && <p role="alert" className="rounded-md bg-lifted p-3 text-[15px] font-medium text-danger">{fail}</p>}
            <SaveButton busy={busy}>Masuk</SaveButton>
          </div>
          <Link to="/" className="mt-8 inline-flex min-h-10 items-center text-[15px] text-muted hover:text-ink">Kembali ke website</Link>
        </form>
      </div>
    </main>
  );
}
