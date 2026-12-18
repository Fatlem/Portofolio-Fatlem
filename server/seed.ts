import { defaults } from "../shared/defaults";
import type { Db } from "./db";
import { insertRow } from "./rows";

/** Konten awal, diambil dari repository portfolio lama. Hanya jalan sekali, saat database baru dibuat. */
export async function seed(db: Pick<Db, "query">) {
  for (const key of ["profile", "settings"] as const) {
    await db.query("insert into singletons (key, value) values ($1, $2::text::jsonb)", [key, JSON.stringify(defaults[key])]);
  }
  for (const table of ["projects", "skills", "experiences", "certificates"] as const) {
    let position = 0;
    for (const { id: _id, ...row } of defaults[table]) await insertRow(db, table, row, position++);
  }
}
