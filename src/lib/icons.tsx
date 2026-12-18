import { Code2, Globe, Linkedin, Mail, type LucideIcon } from "lucide-react";
import {
  siHtml5, siCss, siJavascript, siTypescript, siReact, siNextdotjs, siVuedotjs, siTailwindcss, siBootstrap, siSass, siRedux, siVite, siWebpack, siThreedotjs, siFramer, siPhp, siLaravel, siNodedotjs, siExpress, siPython, siGo, siOpenjdk, siKotlin, siDart, siFlutter, siCplusplus, siMysql, siPostgresql, siMongodb, siFirebase, siSupabase, siPrisma, siGraphql, siDocker, siGit, siGithub, siFigma, siPostman, siNetlify, siVercel, siWordpress, siUnity, siBlender, siRoblox, siRobloxstudio, siLua, siWhatsapp, siInstagram, siYoutube, siTiktok, siX, siFacebook, siDiscord,
} from "simple-icons";
import type { Settings } from "../../shared/schema";

type Brand = { title: string; path: string };
/** Ikon teknologi yang bisa dipilih di CMS. Tambah ikon baru cukup di sini. */
export const techIcons: Record<string, Brand> = {
  html5: siHtml5, css: siCss, javascript: siJavascript, typescript: siTypescript, react: siReact, nextdotjs: siNextdotjs, vuedotjs: siVuedotjs, tailwindcss: siTailwindcss, bootstrap: siBootstrap, sass: siSass, redux: siRedux, vite: siVite, webpack: siWebpack, threedotjs: siThreedotjs, framer: siFramer, php: siPhp, laravel: siLaravel, nodedotjs: siNodedotjs, express: siExpress, python: siPython, go: siGo, openjdk: siOpenjdk, kotlin: siKotlin, dart: siDart, flutter: siFlutter, cplusplus: siCplusplus, mysql: siMysql, postgresql: siPostgresql, mongodb: siMongodb, firebase: siFirebase, supabase: siSupabase, prisma: siPrisma, graphql: siGraphql, docker: siDocker, git: siGit, github: siGithub, figma: siFigma, postman: siPostman, netlify: siNetlify, vercel: siVercel, wordpress: siWordpress, unity: siUnity, blender: siBlender, roblox: siRoblox, robloxstudio: siRobloxstudio, lua: siLua,
};

const Svg = ({ path, className }: { path: string; className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}><path d={path} /></svg>
);
export function TechIcon({ name, className = "h-7 w-7" }: { name: string; className?: string }) {
  const brand = Object.hasOwn(techIcons, name) ? techIcons[name] : null;
  return brand ? <Svg path={brand.path} className={className} /> : <Code2 className={className} strokeWidth={1.75} aria-hidden />;
}

type SocialIconName = Settings["socials"][number]["icon"];
const social: Record<SocialIconName, Brand | LucideIcon> = {
  github: siGithub, linkedin: Linkedin, email: Mail, whatsapp: siWhatsapp, instagram: siInstagram, youtube: siYoutube,
  tiktok: siTiktok, x: siX, facebook: siFacebook, discord: siDiscord, roblox: siRoblox, website: Globe,
};
export function SocialIcon({ name, className = "h-5 w-5" }: { name: SocialIconName; className?: string }) {
  const i = social[name] ?? Globe;
  if ("path" in i) return <Svg path={i.path} className={className} />;
  const Icon = i;
  return <Icon className={className} aria-hidden />;
}
