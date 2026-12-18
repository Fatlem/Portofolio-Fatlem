import postgres from "postgres";
import type { Db } from "./db";

/** Koneksi produksi: Supabase, Neon, Netlify Database, atau Postgres mana pun. */
export async function connectPostgres(raw: string): Promise<Db> {
  // Buang parameter khusus Neon/Supabase yang akan ditolak server bila diteruskan sebagai opsi koneksi.
  const u = new URL(raw);
  for (const k of ["channel_binding", "supa", "pgbouncer"]) u.searchParams.delete(k);
  const url = u.toString();
  const isLocal = /@(localhost|127\.0\.0\.1)/.test(url);
  const sql = postgres(url, {
    max: 4,
    idle_timeout: 20,
    connect_timeout: 10,
    prepare: false, // wajib untuk pooler Supabase (port 6543)
    onnotice: () => {},
    ...(isLocal || /[?&]ssl(mode)?=/.test(url) ? {} : { ssl: "require" as const }),
  });
  const run = (s: postgres.Sql | postgres.TransactionSql): Pick<Db, "query"> => ({
    query: async <T,>(text: string, params: unknown[] = []) => [...(await s.unsafe(text, params as never[]))] as T[],
  });
  return { ...run(sql), tx: (fn) => sql.begin((t) => fn(run(t))) as never };
}
