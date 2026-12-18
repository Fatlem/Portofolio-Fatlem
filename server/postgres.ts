import postgres from "postgres";
import type { Db } from "./db";

/** Koneksi produksi: Supabase, Neon, Netlify Database, atau Postgres mana pun. */
export async function connectPostgres(url: string): Promise<Db> {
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
