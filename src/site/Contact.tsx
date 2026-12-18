import { motion } from "framer-motion";
import { ArrowUpRight, Send } from "lucide-react";
import { useId, useRef, useState, type FormEvent } from "react";
import { fieldErrors, messageSchema } from "../../shared/schema";
import { useContent } from "../lib/content";
import { external } from "../lib/format";
import { SocialIcon } from "../lib/icons";
import { Magnetic, Reveal, TextReveal } from "./ui";

const empty = { name: "", email: "", subject: "", body: "", website: "" };
type Key = keyof typeof empty;

function Form() {
  const { settings } = useContent();
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  const [v, set] = useState(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "busy" | "sent">("idle");
  const [fail, setFail] = useState("");
  const mail = settings.socials.find((s) => s.icon === "email")?.url;

  const focusFirst = (e: Record<string, string>) => requestAnimationFrame(() => form.current?.querySelector<HTMLElement>(`[name="${Object.keys(e)[0]}"]`)?.focus());
  async function submit(e: FormEvent) {
    e.preventDefault();
    const r = messageSchema.safeParse(v);
    if (!r.success) {
      const x = fieldErrors(r.error);
      setErrors(x);
      return focusFirst(x);
    }
    setErrors({});
    setFail("");
    setState("busy");
    try {
      const res = await fetch("/api/messages", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(v) });
      const body = await res.json().catch(() => ({}));
      if (res.ok) {
        set(empty);
        return setState("sent");
      }
      if (body.fields) { setErrors(body.fields); focusFirst(body.fields); }
      setFail(res.status === 429 || res.status === 422 ? body.error : "Pesan belum terkirim karena server sedang tidak bisa dihubungi.");
    } catch {
      setFail("Pesan belum terkirim. Periksa koneksi internet kamu.");
    }
    setState("idle");
  }

  if (state === "sent") {
    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} role="status" className="rounded-lg bg-ground p-8 text-ink md:p-12">
        <p className="h3 text-3xl">Pesan terkirim.</p>
        <p className="mt-3 text-lg">Terima kasih. Saya akan membalas lewat email kamu.</p>
        <button type="button" className="btn-quiet mt-8" onClick={() => setState("idle")}>Kirim pesan lain</button>
      </motion.div>
    );
  }
  const field = (k: Key, label: string, props: { type?: string; autoComplete?: string; area?: boolean; optional?: boolean } = {}) => {
    const { area, optional, ...rest } = props;
    const Tag = area ? "textarea" : "input";
    return (
      <div className={area || k === "subject" ? "sm:col-span-2" : ""}>
        <label htmlFor={id + k} className="font-semibold">{label}{optional && " (opsional)"}</label>
        <Tag id={id + k} name={k} value={v[k]} {...rest} {...(area ? { rows: 5 } : {})} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `${id + k}-e` : undefined}
          onChange={(e: { target: { value: string } }) => { set({ ...v, [k]: e.target.value }); if (errors[k]) setErrors(({ [k]: _, ...r }) => r); }}
          className="mt-2 block min-h-12 w-full rounded-md border-2 border-transparent bg-lifted px-4 py-3 text-ink transition-colors focus:border-accent focus:outline-none aria-[invalid=true]:border-danger" />
        {errors[k] && <p id={`${id + k}-e`} className="mt-1.5 text-[15px] font-medium text-danger">{errors[k]}</p>}
      </div>
    );
  };
  return (
    <form ref={form} onSubmit={submit} noValidate className="grid gap-5 rounded-lg bg-ground p-6 text-ink sm:grid-cols-2 md:p-10">
      {field("name", "Nama", { autoComplete: "name" })}
      {field("email", "Email", { type: "email", autoComplete: "email" })}
      {field("subject", "Tentang apa", { optional: true })}
      {field("body", "Pesan", { area: true })}
      <div aria-hidden className="absolute -left-[9999px]"><label>Website<input name="website" tabIndex={-1} autoComplete="off" value={v.website} onChange={(e) => set({ ...v, website: e.target.value })} /></label></div>
      {fail && <p role="alert" className="font-medium text-danger sm:col-span-2">{fail}{mail && <> Kamu juga bisa <a href={mail} className="underline">kirim lewat email</a>.</>}</p>}
      <div className="sm:col-span-2"><Magnetic><button type="submit" disabled={state === "busy"} className="btn-accent">{state === "busy" ? "Mengirim…" : "Kirim pesan"} <Send size={18} aria-hidden /></button></Magnetic></div>
    </form>
  );
}

export function Contact() {
  const { settings, profile } = useContent();
  return (
    <section id="contact" className="bg-beige py-24 text-ground md:py-40">
      <div className="wrap">
        <TextReveal text={settings.contact_headline} className="h2 max-w-[18ch]" />
        <div className="mt-12 grid gap-12 md:mt-20 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-5">
            {settings.contact_text && <Reveal><p className="max-w-md text-xl leading-snug md:text-2xl">{settings.contact_text}</p></Reveal>}
            {profile.photo && <Reveal i={1}><img src={profile.photo} alt={`Foto ${profile.name}`} loading="lazy" className="mt-8 aspect-[4/3] w-full max-w-md object-cover object-top mix-blend-multiply" /></Reveal>}
            <ul className="mt-6 grid gap-1">
              {settings.socials.map((s, i) => (
                <li key={s.url}>
                  <Reveal i={i}>
                    <a href={s.url} {...external(s.url)} className="group -mx-4 flex min-h-14 items-center gap-4 rounded-lg px-4 transition-colors hover:bg-ground hover:text-ink">
                      <SocialIcon name={s.icon} className="h-6 w-6" />
                      <span className="flex-1 text-xl font-semibold">{s.label}</span>
                      <ArrowUpRight aria-hidden className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </a>
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
          <Reveal i={1} className="relative md:col-span-7 md:pl-8"><Form /></Reveal>
        </div>
      </div>
    </section>
  );
}
