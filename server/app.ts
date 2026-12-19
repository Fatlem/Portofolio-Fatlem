import { publicEnglish } from "./publicEnglish";
import { randomUUID } from "node:crypto";
import { Hono, type Context } from "hono";
import { bodyLimit } from "hono/body-limit";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import type { z } from "zod";
import {
  collections, fieldErrors, loginSchema, messageSchema, passwordSchema, singletons,
  type CollectionName, type Content, type SingletonName,
} from "../shared/schema";
import { createSession, ensureAdmin, hashPassword, hit, limited, SESSION_DAYS, sha256, verifyPassword } from "./auth";
import { migrate, type Db } from "./db";
import { insertRow, updateRow } from "./rows";

const COOKIE = "fatlem_session";
const MAX_UPLOAD = 4 * 1024 * 1024; // batas aman payload function Vercel (4,5 MB) dan Netlify
const GENERIC = "Terjadi kesalahan di server. Coba lagi.";

type Env = { Variables: { db: Db; adminId: number; email: string } };
interface Options {
  /** null = database belum dikonfigurasi: situs publik tetap jalan dengan konten bawaan. */
  connect: (() => Promise<Db>) | null;
  env: Record<string, string | undefined>;
  local: boolean;
}

/** Kenali tipe file dari isinya, bukan dari nama atau header yang bisa dipalsukan. SVG sengaja ditolak (bisa memuat script). */
function sniff(b: Uint8Array): string | null {
  const s = (from: number, t: string) => [...t].every((c, i) => b[from + i] === c.charCodeAt(0));
  if (b[0] === 0x89 && s(1, "PNG\r\n")) return "image/png";
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (s(0, "RIFF") && s(8, "WEBP")) return "image/webp";
  if (s(0, "GIF8")) return "image/gif";
  if (s(0, "%PDF-")) return "application/pdf";
  return null;
}

export function createApp({ connect, env, local }: Options) {
  let ready: Promise<Db> | null = null;
  const getDb = () => {
    if (!connect) return null;
    ready ??= (async () => {
      const db = await connect();
      await migrate(db);
      await ensureAdmin(db, env, local);
      return db;
    })().catch((e) => {
      ready = null; // coba lagi pada permintaan berikutnya
      throw e;
    });
    return ready;
  };

  async function loadContent(db: Db, includeDrafts: boolean): Promise<Content> {
    const list = (t: string, where = "") => db.query(`select * from ${t} ${where} order by position, id`);
    const [singles, projects, skills, experiences, certificates] = await Promise.all([
      db.query<{ key: string; value: unknown }>("select key, value from singletons"),
      list("projects", includeDrafts ? "" : "where published"),
      list("skills"), list("experiences"), list("certificates"),
    ]);
    const one = Object.fromEntries(singles.map((s) => [s.key, s.value]));
    const content = { profile: one.profile, settings: one.settings, projects, skills, experiences, certificates } as unknown as Content;
    return includeDrafts ? content : publicEnglish(content);
  }

  const app = new Hono<Env>();

  app.onError((err, c) => {
    console.error(`[api] ${c.req.method} ${c.req.path}`, err);
    return c.json({ error: GENERIC }, 500);
  });
  app.use("*", async (c, next) => {
    await next();
    c.header("X-Content-Type-Options", "nosniff");
    if (c.req.path.startsWith("/api/")) c.header("Cache-Control", "no-store");
  });

  const unavailable = (c: Context) => c.json({ error: "Database belum terhubung. Isi DATABASE_URL lalu deploy ulang.", code: "no_database" }, 503);
  const needDb = async (c: Context<Env>, next: () => Promise<void>) => {
    let db: Db | null;
    try {
      db = await getDb();
    } catch (e) {
      console.error("[db] gagal terhubung", e);
      return c.json({ error: "Database tidak bisa dihubungi. Periksa DATABASE_URL.", code: "no_database" }, 503);
    }
    if (!db) return unavailable(c);
    c.set("db", db);
    await next();
  };
  app.use("/api/*", needDb);
  app.use("/media/*", needDb);

  // CSRF: selain cookie SameSite=Strict, permintaan yang mengubah data harus berasal dari situs ini sendiri.
  app.use("/api/*", async (c, next) => {
    if (c.req.method !== "GET" && c.req.method !== "HEAD") {
      const site = c.req.header("sec-fetch-site");
      const origin = c.req.header("origin");
      const sameOrigin = !origin || (URL.canParse(origin) && [c.req.header("host"), new URL(c.req.url).host].includes(new URL(origin).host));
      if ((site && site !== "same-origin") || !sameOrigin) return c.json({ error: "Permintaan ditolak." }, 403);
    }
    await next();
  });
  app.use("/api/*", async (c, next) =>
    c.req.path === "/api/admin/media" ? next() : bodyLimit({ maxSize: 256 * 1024, onError: (x) => x.json({ error: "Data terlalu besar." }, 413) })(c, next),
  );

  const ip = (c: Context) => c.req.header("x-nf-client-connection-ip") ?? c.req.header("x-client-ip") ?? "unknown";
  async function parse<S extends z.ZodTypeAny>(c: Context, schema: S): Promise<{ data: z.output<S> } | { res: Response }> {
    const raw = await c.req.json().catch(() => null);
    const r = schema.safeParse(raw);
    return r.success ? { data: r.data } : { res: c.json({ error: "Periksa lagi isian yang ditandai.", fields: fieldErrors(r.error) }, 422) };
  }

  // ───────────────────────── Publik ─────────────────────────
  app.get("/api/content", async (c) => c.json(await loadContent(c.get("db"), false)));

  app.get("/media/:id", async (c) => {
    const id = c.req.param("id").replace(/\.\w+$/, "");
    if (!/^[0-9a-f-]{36}$/.test(id)) return c.notFound();
    const [m] = await c.get("db").query<{ mime: string; name: string; bytes: Uint8Array }>("select mime, name, bytes from media where id = $1", [id]);
    if (!m) return c.notFound();
    return new Response(new Uint8Array(m.bytes), {
      headers: {
        "Content-Type": m.mime,
        "Cache-Control": "public, max-age=31536000, immutable",
        "Content-Disposition": `inline; filename="${m.name}"`,
        "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'",
      },
    });
  });

  app.post("/api/messages", async (c) => {
    const db = c.get("db");
    const p = await parse(c, messageSchema);
    if ("res" in p) return p.res;
    const { website, ...m } = p.data;
    if (website) return c.json({ ok: true }, 201); // bot: pura-pura berhasil, tidak disimpan
    const bucket = `msg:${ip(c)}`;
    if (await limited(db, bucket, 5, 60)) return c.json({ error: "Terlalu banyak pesan. Coba lagi satu jam lagi." }, 429);
    await hit(db, bucket);
    await db.query("insert into messages (name, email, subject, body) values ($1, $2, $3, $4)", [m.name, m.email, m.subject, m.body]);
    return c.json({ ok: true }, 201);
  });

  // ───────────────────────── Login ─────────────────────────
  // Hash palsu supaya waktu respons email yang tidak terdaftar sama dengan yang terdaftar.
  const dummy = hashPassword(randomUUID());
  app.post("/api/auth/login", async (c) => {
    const db = c.get("db");
    const p = await parse(c, loginSchema);
    if ("res" in p) return p.res;
    const email = p.data.email.toLowerCase();
    const byIp = `login:${ip(c)}`, byEmail = `login:${email}`;
    if ((await limited(db, byIp, 8, 15)) || (await limited(db, byEmail, 20, 15))) {
      return c.json({ error: "Terlalu banyak percobaan. Coba lagi 15 menit lagi." }, 429);
    }
    const [admin] = await db.query<{ id: number; password_hash: string }>("select id, password_hash from admins where email = $1", [email]);
    const ok = await verifyPassword(p.data.password, admin?.password_hash ?? (await dummy));
    if (!admin || !ok) {
      await hit(db, byIp);
      await hit(db, byEmail);
      return c.json({ error: "Email atau password salah." }, 401);
    }
    const token = await createSession(db, admin.id);
    setCookie(c, COOKIE, token, {
      httpOnly: true, sameSite: "Strict", path: "/", maxAge: SESSION_DAYS * 86400,
      secure: !local,
    });
    return c.json({ email });
  });

  app.post("/api/auth/logout", async (c) => {
    const token = getCookie(c, COOKIE);
    if (token) await c.get("db").query("delete from sessions where token_hash = $1", [sha256(token)]);
    deleteCookie(c, COOKIE, { path: "/" });
    return c.json({ ok: true });
  });

  // ───────────────────────── Admin ─────────────────────────
  // Semua rute di bawah /api/admin wajib punya sesi yang masih berlaku.
  app.use("/api/admin/*", async (c, next) => {
    const token = getCookie(c, COOKIE);
    const [s] = token
      ? await c.get("db").query<{ id: number; email: string }>(
          "select a.id, a.email from sessions s join admins a on a.id = s.admin_id where s.token_hash = $1 and s.expires_at > now()",
          [sha256(token)],
        )
      : [];
    if (!s) return c.json({ error: "Sesi berakhir. Silakan login lagi." }, 401);
    c.set("adminId", s.id);
    c.set("email", s.email);
    await next();
  });

  const log = (db: Pick<Db, "query">, action: string, entity: string, label: string) =>
    db.query("insert into activity (action, entity, label) values ($1, $2, $3)", [action, entity, label.slice(0, 160)]);

  /** Hapus file upload yang sudah tidak dipakai konten mana pun (beri jeda 1 hari untuk form yang belum disimpan). */
  async function sweepMedia(db: Db) {
    const old = await db.query<{ id: string }>("select id::text as id from media where created_at < now() - interval '1 day'");
    if (!old.length) return;
    const used = JSON.stringify(await loadContent(db, true));
    for (const { id } of old) if (!used.includes(id)) await db.query("delete from media where id = $1", [id]);
  }

  app.get("/api/admin/me", (c) => c.json({ email: c.get("email") }));
  app.get("/api/admin/content", async (c) => c.json(await loadContent(c.get("db"), true)));

  app.get("/api/admin/overview", async (c) => {
    const db = c.get("db");
    const [[counts], categories, activity, messages] = await Promise.all([
      db.query(`select
        (select count(*)::int from projects) as projects,
        (select count(*)::int from projects where published) as published,
        (select count(*)::int from projects where featured) as featured,
        (select count(*)::int from projects where thumbnail = '') as no_thumbnail,
        (select count(*)::int from skills) as skills,
        (select count(*)::int from experiences) as experiences,
        (select count(*)::int from certificates) as certificates,
        (select count(*)::int from certificates where image = '') as no_certificate_image,
        (select count(*)::int from messages) as messages,
        (select count(*)::int from messages where not read) as unread`),
      db.query("select category, count(*)::int as total from projects group by category order by total desc, category"),
      db.query("select * from activity order by id desc limit 8"),
      db.query("select * from messages order by id desc limit 4"),
    ]);
    return c.json({ counts, categories, activity, messages });
  });

  app.put("/api/admin/password", async (c) => {
    const db = c.get("db");
    const p = await parse(c, passwordSchema);
    if ("res" in p) return p.res;
    const [a] = await db.query<{ password_hash: string }>("select password_hash from admins where id = $1", [c.get("adminId")]);
    if (!(await verifyPassword(p.data.current, a.password_hash))) {
      return c.json({ error: "Password saat ini salah.", fields: { current: "Password saat ini salah" } }, 422);
    }
    await db.query("update admins set password_hash = $1 where id = $2", [await hashPassword(p.data.next), c.get("adminId")]);
    // Keluarkan semua perangkat lain.
    await db.query("delete from sessions where admin_id = $1 and token_hash <> $2", [c.get("adminId"), sha256(getCookie(c, COOKIE)!)]);
    await log(db, "update", "account", "Password admin");
    return c.json({ ok: true });
  });

  app.post("/api/admin/media", async (c) => {
    if (Number(c.req.header("content-length") ?? 0) > MAX_UPLOAD) return c.json({ error: "File maksimal 4 MB." }, 413);
    const bytes = new Uint8Array(await c.req.arrayBuffer());
    if (bytes.length > MAX_UPLOAD) return c.json({ error: "File maksimal 4 MB." }, 413);
    const mime = sniff(bytes);
    if (!mime) return c.json({ error: "Format tidak didukung. Gunakan JPG, PNG, WebP, GIF, atau PDF." }, 415);
    const id = randomUUID();
    const ext = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/gif": "gif", "application/pdf": "pdf" }[mime]!;
    const base = (c.req.query("name") ?? "file").replace(/\.\w+$/, "").replace(/[^\w-]+/g, "-").slice(0, 60) || "file";
    const name = `${base}.${ext}`;
    await c.get("db").query("insert into media (id, mime, name, size, bytes) values ($1, $2, $3, $4, $5)", [id, mime, name, bytes.length, Buffer.from(bytes)]);
    return c.json({ url: `/media/${id}.${ext}`, name, size: bytes.length }, 201);
  });

  // Pesan masuk: pencarian, filter, dan pagination dikerjakan database.
  app.get("/api/admin/messages", async (c) => {
    const size = 10;
    const page = Math.max(1, Math.trunc(Number(c.req.query("page"))) || 1);
    const status = c.req.query("status") ?? "all";
    const q = `%${(c.req.query("q") ?? "").slice(0, 100).replace(/[\\%_]/g, "\\$&")}%`;
    const where = `where (name ilike $1 or email ilike $1 or subject ilike $1 or body ilike $1)
      ${status === "unread" ? "and not read" : status === "read" ? "and read" : ""}`;
    const db = c.get("db");
    const [[{ n }], rows] = await Promise.all([
      db.query<{ n: number }>(`select count(*)::int as n from messages ${where}`, [q]),
      db.query(`select * from messages ${where} order by id desc limit ${size} offset ${(page - 1) * size}`, [q]),
    ]);
    return c.json({ rows, total: n, page, size });
  });
  const idOf = (c: Context) => {
    const id = Number(c.req.param("id"));
    return Number.isSafeInteger(id) && id > 0 && id < 2 ** 31 ? id : 0;
  };
  app.patch("/api/admin/messages/:id", async (c) => {
    const body = (await c.req.json().catch(() => null)) as { read?: unknown } | null;
    if (typeof body?.read !== "boolean") return c.json({ error: "Status tidak valid." }, 422);
    const [m] = await c.get("db").query("update messages set read = $1 where id = $2 returning *", [body.read, idOf(c)]);
    return m ? c.json(m) : c.json({ error: "Pesan tidak ditemukan." }, 404);
  });
  app.delete("/api/admin/messages/:id", async (c) => {
    const [m] = await c.get("db").query<{ name: string }>("delete from messages where id = $1 returning name", [idOf(c)]);
    if (!m) return c.json({ error: "Pesan tidak ditemukan." }, 404);
    await log(c.get("db"), "delete", "messages", `Pesan dari ${m.name}`);
    return c.json({ ok: true });
  });

  // Profil & pengaturan website.
  app.put("/api/admin/singletons/:key", async (c) => {
    const key = c.req.param("key");
    if (!Object.hasOwn(singletons, key)) return c.json({ error: "Tidak ditemukan." }, 404);
    const p = await parse(c, singletons[key as SingletonName]);
    if ("res" in p) return p.res;
    const db = c.get("db");
    await db.query("update singletons set value = $1::text::jsonb, updated_at = now() where key = $2", [JSON.stringify(p.data), key]);
    await log(db, "update", key, key === "profile" ? "Profil" : "Pengaturan website");
    await sweepMedia(db);
    return c.json(p.data);
  });

  // CRUD generik untuk projects, skills, experiences, certificates.
  const nameOf = (c: Context): CollectionName | null => {
    const n = c.req.param("collection") ?? "";
    return Object.hasOwn(collections, n) ? (n as CollectionName) : null;
  };
  const label = (row: object) => String((row as { title?: string; name?: string }).title ?? (row as { name?: string }).name ?? "");
  const conflict = (c: Context, e: unknown) => {
    if ((e as { code?: string })?.code === "23505") {
      return c.json({ error: "Slug sudah dipakai project lain.", fields: { slug: "Slug sudah dipakai project lain" } }, 422);
    }
    throw e;
  };

  app.put("/api/admin/:collection/order", async (c) => {
    const table = nameOf(c);
    if (!table) return c.json({ error: "Tidak ditemukan." }, 404);
    const body = (await c.req.json().catch(() => null)) as { ids?: unknown } | null;
    const ids: unknown = body?.ids;
    if (!Array.isArray(ids) || ids.length > 500 || !ids.every((i) => Number.isSafeInteger(i))) return c.json({ error: "Urutan tidak valid." }, 422);
    await c.get("db").tx(async (t) => {
      for (const [i, id] of ids.entries()) await t.query(`update ${table} set position = $1 where id = $2`, [i, id]);
      await log(t, "reorder", table, "Urutan");
    });
    return c.json({ ok: true });
  });
  app.post("/api/admin/:collection", async (c) => {
    const table = nameOf(c);
    if (!table) return c.json({ error: "Tidak ditemukan." }, 404);
    const p = await parse(c, collections[table]);
    if ("res" in p) return p.res;
    const db = c.get("db");
    try {
      const [{ next }] = await db.query<{ next: number }>(`select coalesce(max(position), -1)::int + 1 as next from ${table}`);
      const row = await insertRow(db, table, p.data, next);
      await log(db, "create", table, label(row));
      return c.json(row, 201);
    } catch (e) {
      return conflict(c, e);
    }
  });
  app.put("/api/admin/:collection/:id", async (c) => {
    const table = nameOf(c);
    if (!table) return c.json({ error: "Tidak ditemukan." }, 404);
    const p = await parse(c, collections[table]);
    if ("res" in p) return p.res;
    const db = c.get("db");
    try {
      const row = await updateRow(db, table, idOf(c), p.data);
      if (!row) return c.json({ error: "Data tidak ditemukan." }, 404);
      await log(db, "update", table, label(row));
      await sweepMedia(db);
      return c.json(row);
    } catch (e) {
      return conflict(c, e);
    }
  });
  app.delete("/api/admin/:collection/:id", async (c) => {
    const table = nameOf(c);
    if (!table) return c.json({ error: "Tidak ditemukan." }, 404);
    const db = c.get("db");
    const [row] = await db.query(`delete from ${table} where id = $1 returning *`, [idOf(c)]);
    if (!row) return c.json({ error: "Data tidak ditemukan." }, 404);
    await log(db, "delete", table, label(row));
    await sweepMedia(db);
    return c.json({ ok: true });
  });

  app.all("/api/*", (c) => c.json({ error: "Tidak ditemukan." }, 404));

  return {
    fetch: (req: Request) => app.fetch(req),
    /** Konten publik untuk disisipkan ke HTML; null bila database tidak tersedia. */
    async content(): Promise<Content | null> {
      try {
        const db = await getDb();
        return db ? await loadContent(db, false) : null;
      } catch (e) {
        console.error("[db] konten publik memakai data bawaan", e);
        return null;
      }
    },
  };
}
