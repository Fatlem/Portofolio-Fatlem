import { getRequestListener } from "@hono/node-server";
import { handle } from "./handler";

/** Pintu masuk backend di Vercel. Dibundel oleh scripts/build-vercel.ts. */
export default getRequestListener((req) => {
  // Vercel selalu menimpa x-real-ip, jadi tidak bisa dipalsukan pengunjung.
  const ip = req.headers.get("x-real-ip") ?? "unknown";
  const https = new URL(req.url);
  if (req.headers.get("x-forwarded-proto") === "https") https.protocol = "https:";
  return handle(new Request(https, req), ip);
}, { overrideGlobalObjects: false });
