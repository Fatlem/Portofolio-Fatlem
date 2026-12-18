import { migrations } from "./migrations";
import { seed } from "./seed";

/** Antarmuka kecil supaya kode API sama persis untuk Postgres (produksi) dan PGlite (lokal). */
export interface Db {
  query<T = Record<string, unknown>>(text: string, params?: unknown[]): Promise<T[]>;
  /** Semua query di dalam fn berjalan dalam satu transaksi. */
  tx<T>(fn: (db: Pick<Db, "query">) => Promise<T>): Promise<T>;
}

/** Jalankan migration yang belum pernah jalan, lalu isi konten awal sekali saja. */
export async function migrate(db: Db) {
  await db.tx(async (t) => {
    // Kunci supaya dua instance yang menyala bersamaan tidak menjalankan migration dobel.
    await t.query("select pg_advisory_xact_lock(727202601)");
    await t.query("create table if not exists schema_migrations (id text primary key, applied_at timestamptz not null default now())");
    const done = new Set((await t.query<{ id: string }>("select id from schema_migrations")).map((r) => r.id));
    for (const m of migrations) {
      if (done.has(m.id)) continue;
      for (const sql of m.up) await t.query(sql);
      if (m.seed) await seed(t);
      if (m.run) await m.run(t);
      await t.query("insert into schema_migrations (id) values ($1)", [m.id]);
    }
  });
}
