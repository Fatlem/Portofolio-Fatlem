/** Simpan dist/index.html sebagai modul supaya ikut terbawa ke dalam Netlify Function. */
import { readFileSync, writeFileSync } from "node:fs";
const html = readFileSync("dist/index.html", "utf8");
if (!html.includes("<!--head:start-->")) throw new Error("Penanda <!--head:start--> hilang dari index.html");
writeFileSync("server/template.generated.ts", `export const template: string = ${JSON.stringify(html)};\n`);
