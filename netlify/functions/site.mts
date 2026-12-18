import type { Config, Context } from "@netlify/functions";
import { handle } from "../../server/handler";

export default (req: Request, context: Context) => handle(req, context.ip ?? "unknown");

export const config: Config = { path: ["/", "/projects/*", "/sitemap.xml", "/api/*", "/media/*"] };
