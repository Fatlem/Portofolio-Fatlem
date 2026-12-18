import { mkdirSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import type { Db } from "./db";

/** Database lokal: Postgres asli yang berjalan di dalam Node, datanya di folder .data/. Tidak perlu install apa pun. */
export async function connectPglite(dir: string): Promise<Db> {
  mkdirSync(dir, { recursive: true });
  const pg = await PGlite.create(dir);
  return {
    query: async (text, params) => (await pg.query(text, params as never[])).rows as never,
    tx: (fn) => pg.transaction((t) => fn({ query: async (text, params) => (await t.query(text, params as never[])).rows as never })) as never,
  };
}
