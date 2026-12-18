/** Lupa password? `npm run admin:reset -- email@kamu.com password-baru` (pakai DATABASE_URL di .env bila ada). */
import { existsSync } from "node:fs";
import { hashPassword } from "../server/auth";
import { migrate } from "../server/db";
import { connectPostgres } from "../server/postgres";

if (existsSync(".env")) process.loadEnvFile(".env");
const [email, password] = process.argv.slice(2);
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email ?? "") || (password ?? "").length < 10) {
  console.error("Pemakaian: npm run admin:reset -- email@kamu.com password-baru   (password minimal 10 karakter)");
  process.exit(1);
}
const url = process.env.DATABASE_URL;
const db = url ? await connectPostgres(url) : await (await import("../server/pglite")).connectPglite(".data/pg");
await migrate(db);
const hash = await hashPassword(password);
await db.tx(async (t) => {
  await t.query("delete from sessions");
  await t.query("delete from admins");
  await t.query("insert into admins (email, password_hash) values ($1, $2)", [email.toLowerCase(), hash]);
});
console.log(`Admin ${email} siap di database ${url ? "produksi (DATABASE_URL)" : "lokal (.data/)"}.`);
process.exit(0);
