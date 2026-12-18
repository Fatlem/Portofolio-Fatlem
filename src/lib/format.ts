import type { Experience } from "../../shared/schema";

const month = new Intl.DateTimeFormat("id-ID", { month: "short", year: "numeric" });
const one = (v: string) => (v.length === 7 ? month.format(new Date(`${v}-15`)) : v);

export function periodOf(e: Pick<Experience, "start" | "end" | "current">) {
  const end = e.current ? "Sekarang" : e.end && one(e.end);
  return [e.start && one(e.start), end].filter(Boolean).join(" – ");
}
export const when = (iso: string) => new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso));
export const external = (url: string) => (/^https?:/.test(url) ? { target: "_blank", rel: "noopener noreferrer" } : {});
export const pad = (text: string) => text.split(/\n{2,}/).filter((p) => p.trim());
