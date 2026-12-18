/** Menjalankan API CMS di dalam `vite dev` dan `vite preview`, jadi cukup satu perintah di komputer lokal. */
import { existsSync, readFileSync } from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import { getRequestListener } from "@hono/node-server";
import type { Connect, Plugin } from "vite";
import { createApp } from "../server/app";
import { renderHtml, sitemap } from "../server/html";

export function cms(): Plugin {
  if (existsSync(".env")) process.loadEnvFile(".env");
  const url = process.env.DATABASE_URL;
  const app = createApp({
    connect: url
      ? async () => (await import("../server/postgres")).connectPostgres(url)
      : async () => (await import("../server/pglite")).connectPglite(".data/pg"),
    env: process.env,
    local: true,
  });
  const listener = getRequestListener(app.fetch);
  const api: Connect.NextHandleFunction = (req, res, next) => {
    if (!/^\/(api|media)\//.test(req.url ?? "")) return next();
    delete req.headers["x-nf-client-connection-ip"];
    req.headers["x-client-ip"] = req.socket.remoteAddress ?? "local";
    void listener(req as IncomingMessage, res as ServerResponse);
  };
  return {
    name: "fatlem-cms",
    configureServer(server) {
      server.middlewares.use(api);
      server.httpServer?.once("listening", () => void app.content());
    },
    configurePreviewServer(server) {
      server.middlewares.use(api);
      server.middlewares.use(async (req, res, next) => {
        const u = new URL(req.url ?? "/", `http://${req.headers.host}`);
        if (u.pathname === "/sitemap.xml") return void res.setHeader("Content-Type", "application/xml").end(sitemap(await app.content(), u));
        if (u.pathname !== "/" && !u.pathname.startsWith("/projects/")) return next();
        res.setHeader("Content-Type", "text/html; charset=utf-8").end(renderHtml(readFileSync("dist/index.html", "utf8"), await app.content(), u));
      });
      void app.content();
    },
  };
}
