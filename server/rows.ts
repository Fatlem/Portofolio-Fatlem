import type { CollectionName } from "../shared/schema";
import type { Db } from "./db";

/** Daftar kolom yang boleh ditulis. Nama kolom tidak pernah berasal dari input pengguna. */
export const columns: Record<CollectionName, string[]> = {
  projects: ["title", "slug", "summary", "description", "category", "role", "tech", "thumbnail", "gallery", "features", "demo_url", "repo_url", "featured", "published"],
  skills: ["name", "category", "icon", "level"],
  experiences: ["kind", "title", "organization", "location", "start", "end", "current", "description"],
  certificates: ["title", "issuer", "date", "description", "image"],
};
const json = new Set(["tech", "gallery", "features"]);
const value = (c: string, row: Record<string, unknown>) => (json.has(c) ? JSON.stringify(row[c]) : row[c]);
// ::text::jsonb: driver mengirim string apa adanya, Postgres yang mengurai JSON-nya.
const ph = (c: string, i: number) => (json.has(c) ? `$${i}::text::jsonb` : `$${i}`);

export async function insertRow(db: Pick<Db, "query">, table: CollectionName, row: object, position: number) {
  const cols = columns[table];
  const [out] = await db.query<{ id: number }>(
    `insert into ${table} (${cols.map((c) => `"${c}"`).join(", ")}, position)
     values (${cols.map((c, i) => ph(c, i + 1)).join(", ")}, $${cols.length + 1}) returning *`,
    [...cols.map((c) => value(c, row as Record<string, unknown>)), position],
  );
  return out;
}

export async function updateRow(db: Pick<Db, "query">, table: CollectionName, id: number, row: object) {
  const cols = columns[table];
  const [out] = await db.query<{ id: number }>(
    `update ${table} set ${cols.map((c, i) => `"${c}" = ${ph(c, i + 1)}`).join(", ")}, updated_at = now()
     where id = $${cols.length + 1} returning *`,
    [...cols.map((c) => value(c, row as Record<string, unknown>)), id],
  );
  return out;
}
