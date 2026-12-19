/** Aturan validasi & tipe data. Dipakai bersama oleh API (server) dan form CMS (browser). */
import { z } from "zod";

const text = (max: number) => z.string().trim().max(max, `Maksimal ${max} karakter`);
const required = (max: number) => text(max).min(1, "Wajib diisi");

/** Hanya http(s), supaya skema seperti javascript: tidak pernah bisa tersimpan. */
const httpUrl = text(500).refine((v) => v === "" || /^https?:\/\/[^\s]+\.[^\s]+$/i.test(v), "Harus diawali http:// atau https://");
/** Aset: file hasil upload, file bawaan di /public, atau URL https. */
const asset = text(500).refine(
  (v) => v === "" || /^\/(?!\/)[\w./%-]+$/.test(v) || /^https:\/\/[^\s]+$/i.test(v),
  "Upload file, atau isi dengan URL https://",
);
const link = text(500).refine(
  (v) => /^https?:\/\/[^\s]+\.[^\s]+$/i.test(v) || /^mailto:[^\s@]+@[^\s@]+\.[^\s@]+/i.test(v) || /^tel:\+?[\d\s-]+$/i.test(v),
  "Gunakan https://, mailto:, atau tel:",
);
const period = text(7).refine((v) => v === "" || /^\d{4}(-(0[1-9]|1[0-2]))?$/.test(v), "Format: 2025 atau 2025-07");
const slug = required(80).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Hanya huruf kecil, angka, dan tanda hubung");

export const projectSchema = z.object({
  title: required(120),
  slug,
  summary: required(300),
  description: text(6000).default(""),
  category: required(60),
  role: text(120).default(""),
  tech: z.array(required(40)).max(20, "Maksimal 20 teknologi").default([]),
  thumbnail: asset.default(""),
  gallery: z.array(asset).max(12, "Maksimal 12 gambar").default([]),
  features: z.array(z.object({ title: required(80), text: text(300).default("") })).max(8, "Maksimal 8 keunggulan").default([]),
  demo_url: httpUrl.default(""),
  repo_url: httpUrl.default(""),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
});

export const LEVELS = ["", "Dasar", "Menengah", "Mahir"] as const;
export const skillSchema = z.object({
  name: required(60),
  category: required(60),
  icon: text(40).default(""),
  level: z.enum(LEVELS).default(""),
});

export const KINDS = ["work", "organization", "education"] as const;
export const experienceSchema = z
  .object({
    kind: z.enum(KINDS),
    title: required(160),
    organization: required(200),
    location: text(120).default(""),
    start: period.default(""),
    end: period.default(""),
    current: z.boolean().default(false),
    description: text(3000).default(""),
  })
  .refine((v) => v.current || !v.start || !v.end || v.end.slice(0, 4) >= v.start.slice(0, 4), {
    path: ["end"],
    message: "Periode selesai lebih awal dari periode mulai",
  });

export const certificateSchema = z.object({
  title: required(200),
  issuer: text(200).default(""),
  date: text(60).default(""),
  description: text(1000).default(""),
  image: asset.default(""),
});

export const profileSchema = z.object({
  name: required(80),
  profession: required(120),
  headline: required(120),
  intro: required(400),
  photo: asset,
  portrait: asset,
  about_lead: required(400),
  about_body: required(4000),
  focus: z.array(required(160)).max(8),
  interests: z.array(required(80)).max(16),
  languages: z.array(required(80)).max(8),
  location: text(120),
  availability: text(120),
  cv: asset,
});

export const SOCIAL_ICONS = ["github", "linkedin", "email", "whatsapp", "instagram", "youtube", "tiktok", "x", "facebook", "discord", "roblox", "website"] as const;
export const settingsSchema = z.object({
  site_title: required(120),
  seo_description: required(320),
  site_url: httpUrl,
  logo: asset,
  favicon: asset,
  og_image: asset,
  contact_headline: required(120),
  contact_text: text(400),
  footer_text: text(200),
  socials: z.array(z.object({ label: required(40), url: link, icon: z.enum(SOCIAL_ICONS) })).max(12),
});

const messageText = (max: number) => z.string().trim().max(max, `Use at most ${max} characters.`);
export const messageSchema = z.object({
  name: messageText(100).min(1, "Enter your name."),
  email: messageText(160).min(1, "Enter your email address.").email("Enter a valid email address."),
  subject: messageText(160).default(""),
  body: messageText(4000).min(10, "Write at least 10 characters."),
  /** Honeypot: manusia tidak melihat kolom ini, bot biasanya mengisinya. */
  website: z.string().max(200).default(""),
});

export const loginSchema = z.object({
  email: required(160).email("Format email belum benar"),
  password: z.string().min(1, "Wajib diisi").max(200),
});
export const passwordSchema = z.object({
  current: z.string().min(1, "Wajib diisi").max(200),
  next: z.string().min(10, "Minimal 10 karakter").max(200),
});

/** Koleksi yang punya CRUD penuh + pengurutan. */
export const collections = {
  projects: projectSchema,
  skills: skillSchema,
  experiences: experienceSchema,
  certificates: certificateSchema,
} as const;
export type CollectionName = keyof typeof collections;
export const singletons = { profile: profileSchema, settings: settingsSchema } as const;
export type SingletonName = keyof typeof singletons;

type Row<T> = T & { id: number };
export type Project = Row<z.infer<typeof projectSchema>>;
export type Skill = Row<z.infer<typeof skillSchema>>;
export type Experience = Row<z.infer<typeof experienceSchema>>;
export type Certificate = Row<z.infer<typeof certificateSchema>>;
export type Profile = z.infer<typeof profileSchema>;
export type Settings = z.infer<typeof settingsSchema>;
export interface Message { id: number; name: string; email: string; subject: string; body: string; read: boolean; created_at: string }
export interface Activity { id: number; action: string; entity: string; label: string; created_at: string }

export interface Content {
  profile: Profile;
  settings: Settings;
  projects: Project[];
  skills: Skill[];
  experiences: Experience[];
  certificates: Certificate[];
}

/** Ubah error zod menjadi { "field": "pesan" } untuk ditampilkan di bawah input. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const i of error.issues) out[i.path.join(".")] ??= i.message;
  return out;
}
