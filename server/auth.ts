import { createHash, randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import type { Db } from "./db";

const scrypt = promisify(scryptCb) as (pw: string, salt: Buffer, len: number, opts: object) => Promise<Buffer>;
const PARAMS = { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
export const SESSION_DAYS = 7;

/** Password disimpan sebagai hash scrypt + salt acak, tidak pernah dalam bentuk asli. */
export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const key = await scrypt(password, salt, 64, PARAMS);
  return `scrypt$${salt.toString("base64")}$${key.toString("base64")}`;
}
export async function verifyPassword(password: string, stored: string) {
  const [, salt, key] = stored.split("$");
  const expected = Buffer.from(key, "base64");
  const actual = await scrypt(password, Buffer.from(salt, "base64"), expected.length, PARAMS);
  return timingSafeEqual(actual, expected);
}

export const sha256 = (v: string) => createHash("sha256").update(v).digest("hex");

/** Cookie berisi token acak; database hanya menyimpan hash-nya. */
export async function createSession(db: Db, adminId: number) {
  const token = randomBytes(32).toString("base64url");
  await db.query("delete from sessions where expires_at < now()");
  await db.query(`insert into sessions (token_hash, admin_id, expires_at) values ($1, $2, now() + interval '${SESSION_DAYS} days')`, [sha256(token), adminId]);
  return token;
}

/** true bila bucket sudah mencapai batas dalam jendela waktu (menit). */
export async function limited(db: Db, bucket: string, max: number, minutes: number) {
  const [r] = await db.query<{ n: number }>(
    "select count(*)::int as n from rate_hits where bucket = $1 and at > now() - make_interval(mins => $2::int)",
    [sha256(bucket), minutes],
  );
  return r.n >= max;
}
export async function hit(db: Db, bucket: string) {
  await db.query("delete from rate_hits where at < now() - interval '1 day'");
  await db.query("insert into rate_hits (bucket) values ($1)", [sha256(bucket)]);
}

/**
 * Buat admin pertama. Urutan: ADMIN_EMAIL + ADMIN_PASSWORD dari environment;
 * atau, khusus di komputer lokal, password acak yang dicetak di terminal.
 */
export async function ensureAdmin(db: Db, env: Record<string, string | undefined>, local: boolean) {
  const [existing] = await db.query("select 1 from admins limit 1");
  if (existing) return;
  const email = (env.ADMIN_EMAIL || (local ? "admin@fatlem.local" : "")).trim().toLowerCase();
  let password = env.ADMIN_PASSWORD || "";
  const generated = !password && local;
  if (generated) password = randomBytes(9).toString("base64url");
  if (!email || password.length < 10) {
    console.warn("[cms] Belum ada admin. Isi ADMIN_EMAIL dan ADMIN_PASSWORD (minimal 10 karakter), lalu deploy ulang.");
    return;
  }
  await db.query("insert into admins (email, password_hash) values ($1, $2) on conflict do nothing", [email, await hashPassword(password)]);
  if (generated) console.log(`\n  CMS siap: buka /admin\n  Email    : ${email}\n  Password : ${password}\n  (hanya ditampilkan sekali; ganti di menu Akun)\n`);
}
