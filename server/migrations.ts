import { defaults } from "../shared/defaults";
import type { Db } from "./db";
import { insertRow, updateRow } from "./rows";

/**
 * Migration database. JANGAN ubah migration yang sudah pernah jalan di produksi;
 * tambahkan objek baru di akhir array untuk setiap perubahan struktur tabel.
 */
export const migrations: { id: string; up: string[]; seed?: boolean; run?: (db: Pick<Db, "query">) => Promise<void> }[] = [
  {
    id: "001_init",
    seed: true,
    up: [
      `create table admins (
        id serial primary key,
        email text not null unique,
        password_hash text not null,
        created_at timestamptz not null default now()
      )`,
      `create table sessions (
        token_hash text primary key,
        admin_id int not null references admins(id) on delete cascade,
        expires_at timestamptz not null,
        created_at timestamptz not null default now()
      )`,
      `create table rate_hits (bucket text not null, at timestamptz not null default now())`,
      `create index rate_hits_bucket on rate_hits (bucket, at)`,
      `create table singletons (
        key text primary key,
        value jsonb not null,
        updated_at timestamptz not null default now()
      )`,
      `create table projects (
        id serial primary key,
        title text not null,
        slug text not null unique,
        summary text not null,
        description text not null default '',
        category text not null,
        role text not null default '',
        tech jsonb not null default '[]',
        thumbnail text not null default '',
        gallery jsonb not null default '[]',
        features jsonb not null default '[]',
        demo_url text not null default '',
        repo_url text not null default '',
        featured boolean not null default false,
        published boolean not null default true,
        position int not null default 0,
        created_at timestamptz not null default now(),
        updated_at timestamptz not null default now()
      )`,
      `create table skills (
        id serial primary key,
        name text not null,
        category text not null,
        icon text not null default '',
        level text not null default '',
        position int not null default 0,
        created_at timestamptz not null default now(),
        updated_at timestamptz not null default now()
      )`,
      `create table experiences (
        id serial primary key,
        kind text not null check (kind in ('work','organization','education')),
        title text not null,
        organization text not null,
        location text not null default '',
        "start" text not null default '',
        "end" text not null default '',
        current boolean not null default false,
        description text not null default '',
        position int not null default 0,
        created_at timestamptz not null default now(),
        updated_at timestamptz not null default now()
      )`,
      `create table certificates (
        id serial primary key,
        title text not null,
        issuer text not null default '',
        date text not null default '',
        description text not null default '',
        image text not null default '',
        position int not null default 0,
        created_at timestamptz not null default now(),
        updated_at timestamptz not null default now()
      )`,
      `create table messages (
        id serial primary key,
        name text not null,
        email text not null,
        subject text not null default '',
        body text not null,
        read boolean not null default false,
        created_at timestamptz not null default now()
      )`,
      `create table media (
        id uuid primary key,
        mime text not null,
        name text not null,
        size int not null,
        bytes bytea not null,
        created_at timestamptz not null default now()
      )`,
      `create table activity (
        id serial primary key,
        action text not null,
        entity text not null,
        label text not null,
        created_at timestamptz not null default now()
      )`,
      // Supabase membuka semua tabel "public" lewat REST API-nya. RLS tanpa policy menutup pintu itu;
      // API kita tetap bisa akses karena terhubung sebagai pemilik tabel.
      ...["admins", "sessions", "rate_hits", "singletons", "projects", "skills", "experiences", "certificates", "messages", "media", "activity", "schema_migrations"].map(
        (t) => `alter table ${t} enable row level security`,
      ),
    ],
  },
  {
    // El - FunBooth diganti ElBooth Studio, dan Filmmaker Portfolio ditambahkan.
    // Di database baru keduanya sudah ada dari konten awal, jadi langkah ini tidak mengubah apa pun.
    id: "002_elbooth_filmmaker",
    // Kolom ini dibutuhkan insertRow di bawah; database baru sudah punya sejak 001.
    up: ["alter table projects add column if not exists features jsonb not null default '[]'"],
    run: async (db) => {
      const row = (slug: string) => defaults.projects.find((p) => p.slug === slug)!;
      const has = async (slug: string) => (await db.query("select 1 from projects where slug = $1", [slug])).length > 0;
      if (!(await has("elbooth-studio"))) {
        const [old] = await db.query<{ id: number }>("select id from projects where slug = 'el-funbooth'");
        if (old) await updateRow(db, "projects", old.id, row("elbooth-studio"));
        else await insertRow(db, "projects", row("elbooth-studio"), 999);
      }
      if (!(await has("filmmaker-portfolio"))) {
        await db.query("update projects set position = position + 1 where position >= 3");
        await insertRow(db, "projects", row("filmmaker-portfolio"), 3);
      }
    },
  },
  {
    // Galeri lebih lengkap, bagian Keunggulan, dan link GitHub dilepas dari semua project.
    id: "003_gallery_features",
    up: ["alter table projects add column if not exists features jsonb not null default '[]'", "update projects set repo_url = ''"],
    run: async (db) => {
      type Row = { id: number; slug: string; gallery: string[]; features: unknown[]; tech: string[]; thumbnail: string; role: string };
      // Teknologi yang dulu salah tercatat; diganti hanya bila belum diubah lewat CMS.
      const oldTech = ['["React.js","Tailwind CSS","WhatsApp API"]', '["React.js","PWA","LocalStorage"]'];
      for (const row of await db.query<Row>("select * from projects")) {
        const next = defaults.projects.find((p) => p.slug === row.slug);
        if (!next) continue;
        const own = row.gallery.some((g) => !g.startsWith("/images/projects/")); // ada foto upload sendiri: jangan disentuh
        await db.query(
          "update projects set gallery = $1::text::jsonb, features = $2::text::jsonb, tech = $3::text::jsonb, thumbnail = $4, role = $5 where id = $6",
          [
            JSON.stringify(own ? row.gallery : next.gallery),
            JSON.stringify(row.features.length ? row.features : next.features),
            JSON.stringify(oldTech.includes(JSON.stringify(row.tech)) ? next.tech : row.tech),
            row.thumbnail || next.thumbnail,
            row.role === "Capstone Project, Coding Camp DBS Foundation" ? next.role : row.role,
            row.id,
          ],
        );
      }
    },
  },
  {
    id: "004_roblox_maps",
    up: [],
    run: async (db) => {
      const yukihana = defaults.projects.find(p => p.slug === "mount-yukihana")!;
      const serenity = defaults.projects.find(p => p.slug === "serenity-isles")!;
      // Pertahankan foto dan galeri khusus yang sudah dipilih di CMS.
      for (const map of [yukihana, serenity]) {
        const [existing] = await db.query<{ id: number }>(
          "select id from projects where slug = $1 or demo_url = $2 order by (slug = $1) desc limit 1",
          [map.slug, map.demo_url],
        );
        if (existing) {
          await db.query(
            "update projects set demo_url = $1, thumbnail = coalesce(nullif(thumbnail, ''), $2), gallery = case when gallery = '[]'::jsonb then $3::text::jsonb else gallery end where id = $4",
            [map.demo_url, map.thumbnail, JSON.stringify(map.gallery), existing.id],
          );
        } else {
          const [prev] = await db.query<{ position: number }>("select position from projects where slug = $1", [yukihana.slug]);
          const position = prev ? prev.position + 1 : 2;
          await db.query("update projects set position = position + 1 where position >= $1", [position]);
          await insertRow(db, "projects", map, position);
        }
      }
    },
  },
  {
    id: "005_retired_photos",
    up: [
      // Hanya ganti referensi ke dua aset lama. Unggahan CMS lain tetap dipakai.
      `update singletons set value = jsonb_set(value, '{photo}', '"/images/faathir.jpg"'::jsonb), updated_at = now()
       where key = 'profile' and value->>'photo' in ('/images/profile.webp', '/images/portrait.webp')`,
      `update singletons set value = jsonb_set(value, '{portrait}', '"/images/wisuda.webp"'::jsonb), updated_at = now()
       where key = 'profile' and value->>'portrait' in ('/images/profile.webp', '/images/portrait.webp')`,
    ],
  },
];
