/**
 * Konten awal website, dipindahkan dari repository lama + CV.
 * Dipakai untuk (1) mengisi database pertama kali dan (2) cadangan bila database tidak bisa dihubungi.
 * Setelah CMS aktif, ubah konten lewat /admin, bukan lewat file ini.
 */
import { details } from "./project-details";
import type { Certificate, Content, Experience, Project, Skill } from "./schema";

const withId = <T,>(rows: T[]) => rows.map((r, i) => ({ id: i + 1, ...r }));
const netlify = (s: string) => `https://${s}.netlify.app/`;
const img = (s: string) => `/images/projects/${s}.webp`;

const project = (p: Partial<Project> & Pick<Project, "title" | "slug" | "summary" | "category" | "tech">): Omit<Project, "id"> => ({
  description: "", role: "", thumbnail: "", demo_url: "", repo_url: "", featured: false, published: true, ...details[p.slug], ...p,
});

const projects = withId([
  project({
    title: "Science Quest", slug: "science-quest", category: "Game", role: "Co-Founder & Lead Developer", featured: true,
    tech: ["JavaScript", "Laravel", "React.js"], thumbnail: img("science-quest"),
    summary: "A science and math game that turns elementary school lessons into timed challenges.",
    description: "Science Quest: The Battle of Number helps children practice science and math through short rounds of play.\n\nThe project received national funding in the digital business category of P2MW 2025 and was featured by TVKU and RRI Semarang.\n\nI led development across the stack, using JavaScript, Laravel, and React.",
  }),
  project({
    title: "Peduli Sehat", slug: "peduli-sehat", category: "AI / ML", role: "Frontend and backend developer, six-person capstone team", featured: true,
    tech: ["React.js", "Express.js", "LSTM", "Tailwind CSS"], thumbnail: img("peduli-sehat"),
    demo_url: netlify("peduli-sehat-capstone"),
    summary: "A symptom checker built with React, Express, and an LSTM model.",
    description: "Users describe their symptoms in everyday language. The app suggests possible conditions and presents initial guidance.\n\nI worked on the frontend and backend with a six-person team for our Coding Camp capstone, a program by DBS Foundation and Dicoding.",
  }),
  project({
    title: "Mount Yukihana", slug: "mount-yukihana", category: "Game", role: "Roblox Developer", featured: true,
    tech: ["Roblox Studio", "Lua"],
    thumbnail: "/images/projects/mount-yukihana.png",
    demo_url: "https://www.roblox.com/games/89503386658457/Mount-Yukihana",
    summary: "A Roblox mountain climb with checkpoints, summit tracking, and server-side checks.",
    description: "Players climb from one checkpoint to the next until they reach the summit.\n\nThe server verifies each route before counting a summit. DataStore saves progress between sessions.",
  }),
  project({
    title: "Serenity Isles", slug: "serenity-isles", category: "Game", role: "Roblox Developer", featured: true,
    tech: ["Roblox Studio", "Lua"], thumbnail: "/images/projects/serenity-isles.png",
    demo_url: "https://www.roblox.com/games/123120851083694/Serenity-Isles",
    summary: "A Roblox island where friends can fish, take photos, and hang out.",
    description: "Players can collect fish or explore the island with friends in search of a photo spot among flowering trees and windmills. Serenity Isles is in beta.",
  }),
  project({
    title: "Filmmaker Portfolio", slug: "filmmaker-portfolio", category: "Web App", featured: true, tech: ["React.js", "Three.js", "Vite", "Sanity CMS", "Lenis"], thumbnail: img("filmmaker-portfolio"),
    demo_url: "https://filmmaker-portfolio-green.vercel.app/",
    summary: "A filmmaker’s portfolio with a 3D filmstrip and a Sanity CMS editor.",
    description: "A scrolling filmstrip introduces the filmmaker’s work. Visitors can browse the archive in three ways and open individual film pages.\n\nThe filmmaker manages films, awards, and editorial pages through Sanity CMS.",
  }),
  project({
    title: "SIRKULOPI", slug: "sirkulopi", category: "Web App", featured: true, tech: ["Web Design", "Green Tech"], thumbnail: img("sirkulopi"), demo_url: netlify("sirkulopi"),
    summary: "A site for a social enterprise turning used coffee grounds into biomass briquettes.",
  }),
  project({
    title: "Okky Bakery", slug: "okky-bakery", category: "F&B / Landing", featured: true, tech: ["HTML", "Tailwind CSS", "JavaScript", "WhatsApp"], thumbnail: img("okky-bakery"), demo_url: netlify("okky-bakery"),
    summary: "A South Jakarta bakery site with a menu, store history, directions, and WhatsApp ordering.",
  }),
  project({
    title: "Tangi Coffee Kuningan", slug: "tangi-coffee-kuningan", category: "F&B / Landing", tech: ["HTML", "CSS", "JavaScript", "WhatsApp"], thumbnail: img("tangi-coffee"), demo_url: netlify("tangi-coffe-kuningan"),
    summary: "A café guide for Kuningan, South Jakarta, with reviews, directions, and WhatsApp ordering.",
  }),
  project({
    title: "Arah Coffee Setiabudi", slug: "arah-coffee-setiabudi", category: "F&B / Landing", tech: ["HTML", "CSS", "JavaScript", "Google Maps"], thumbnail: img("arah-coffee"), demo_url: netlify("arah-coffe-setiabudi"),
    summary: "A Setiabudi coffee shop website with opening hours, directions, and dining options.",
  }),
  project({
    title: "Wekidiくん", slug: "wekidi", category: "Web App", tech: ["React.js", "Tailwind CSS", "PWA"], thumbnail: img("wekidi"), demo_url: netlify("wekidiv2"),
    summary: "A restaurant discovery app with illustrated characters and interactive menus.",
  }),
  project({
    title: "DicoStory", slug: "dicostory", category: "PWA", tech: ["JavaScript", "REST API", "PWA"], thumbnail: img("dicostory"), demo_url: netlify("dicostoryv2"),
    summary: "A community app for sharing stories, exploring locations, and saving favorites.",
  }),
  project({
    title: "ElSplitStruk", slug: "elsplitstruk", category: "Web App", tech: ["React.js", "OCR API", "Tailwind CSS"], thumbnail: img("elsplitstruk"), demo_url: netlify("elsplit"),
    summary: "A receipt scanner that splits bills and tracks spending.",
  }),
  project({
    title: "ElBooth Studio", slug: "elbooth-studio", category: "PWA", tech: ["TypeScript", "Vite", "Tailwind CSS", "Canvas API", "PWA"], thumbnail: img("elbooth-studio"),
    demo_url: netlify("elbooth-studio"),
    summary: "A browser photo booth with six strip layouts, 17 frame themes, filters, and stickers.",
    description: "Users can take photos with a webcam or upload their own, choose a layout and frame, and decorate the strip with stickers.\n\nThe Canvas API assembles the strip for high-resolution PNG export. The app also includes a custom emoji builder and works offline after installation.",
  }),
  project({
    title: "Tabunganku", slug: "tabunganku", category: "PWA", tech: ["Next.js", "TypeScript", "Tailwind CSS", "PWA"], thumbnail: img("tabunganku"), demo_url: netlify("tabnganku"),
    summary: "A budgeting app for monthly income, savings goals, and transaction history.",
  }),
  project({
    title: "AetherChat", slug: "aetherchat", category: "PWA", tech: ["React.js", "Firebase Auth", "Firestore"], thumbnail: img("aetherchat"), demo_url: netlify("pawaetherchat"),
    summary: "A real-time chat app with friend lists and public and private channels.",
  }),
  project({
    title: "Elcode", slug: "elcode", category: "Web App", tech: ["React.js", "Tailwind CSS"], thumbnail: img("elcode"), demo_url: netlify("elcode"),
    summary: "A development services site with searchable listings and a project inquiry form.",
  }),
]) as Project[];

const skill = (category: string, list: [string, string][]): Omit<Skill, "id">[] => list.map(([name, icon]) => ({ name, icon, category, level: "" }));
const skills = withId([
  ...skill("Frontend", [["HTML", "html5"], ["CSS", "css"], ["JavaScript", "javascript"], ["React.js", "react"], ["TypeScript", "typescript"], ["Tailwind CSS", "tailwindcss"], ["Next.js", "nextdotjs"]]),
  ...skill("Backend", [["PHP", "php"], ["Laravel", "laravel"], ["Express.js", "express"], ["Node.js", "nodedotjs"], ["MySQL", "mysql"]]),
  ...skill("Tools", [["Git", "git"], ["GitHub", "github"], ["Figma", "figma"], ["VS Code", "code"], ["Roblox Studio", "robloxstudio"], ["Lua", "lua"]]),
]) as Skill[];

const exp = (e: Partial<Experience> & Pick<Experience, "title" | "organization">): Omit<Experience, "id"> => ({
  kind: "work", location: "", start: "", end: "", current: false, description: "", ...e,
});
const experiences = withId([
  exp({ title: "Full Stack Web Developer", organization: "Kementerian Koordinator Bidang Pangan", current: true, description: "I build web applications for the Performance Management, Data, and Information unit (MKDI)." }),
  exp({ title: "Web Developer Intern", organization: "Dinas Kominfo, Statistik dan Persandian Kota Semarang", location: "Semarang", start: "2025-11", end: "2025-12", description: "I redesigned school websites in Figma, improved frontend performance with React, and managed database structures." }),
  exp({ title: "Program participant", organization: "Kementerian Pendidikan Tinggi, Sains, dan Teknologi RI", location: "Magelang, Central Java", start: "2025-07", end: "2025-12" }),
  exp({ title: "Co-Founder & Game Developer", organization: "Science Quest: The Battle of Number", location: "Semarang", start: "2025-05", end: "2025-12", description: "I led technical development and designed the learning mechanics for a game funded by P2MW 2025." }),
  exp({ title: "Web Developer, MSIB Program", organization: "Coding Camp powered by DBS Foundation & Dicoding", start: "2025-02", end: "2025-07", description: "I earned Full Graduate status and built Peduli Sehat with my capstone team." }),
  exp({ title: "Full Stack Developer", organization: "Freelance / ElCode", start: "2025", description: "I build websites and applications for clients." }),
  exp({ kind: "education", title: "Bachelor’s degree in Informatics Engineering", organization: "Universitas Dian Nuswantoro", location: "Semarang", start: "2022", end: "2026-07", description: "GPA 3.49 out of 4.00" }),
  exp({ kind: "education", title: "Industrial Electronics Engineering", organization: "SMK Ananda Mitra Industri Deltamas", location: "Bekasi", start: "2019", end: "2022-06" }),
]) as Experience[];

const cert = (title: string, issuer: string, date = "", image = "", description = ""): Omit<Certificate, "id"> => ({ title, issuer, date, description, image: image && `/images/certificates/${image}.webp` });
const DI = "Dicoding Indonesia";
const certificates = withId([
  cert("Web Developer (Pengembang Web)", "BNSP via LSP Universitas Dian Nuswantoro", "Apr 2026 – Apr 2029", "", "BNSP professional certification in web development."),
  cert("Full Graduate, Coding Camp powered by DBS Foundation", "Dicoding x DBS Foundation", "July 2025", "", "Completed the Coding Camp program."),
  cert("P2MW 2025 funding recipient, Digital Business", "Kementerian Pendidikan Tinggi, Sains, dan Teknologi RI", "Dec 2025 – Dec 2028", "", "Funding from the 2025 Student Entrepreneurship Development Program."),
  cert("Web Developer Internship", "Dinas Kominfo, Statistik dan Persandian Kota Semarang", "Dec 2025 – Dec 2028"),
  cert("AI Literacy for Everyone", "BASS Training Center & LPK Gemawira Udinus", "Nov 2025 – Nov 2028"),
  cert("English Proficiency Assessment", "Center for Foreign Language Training UDINUS", "Jan 2026 – Jan 2028"),
  cert("Intermediate Web Development", DI, "", "dicoding-web-intermediate"),
  cert("Fundamentals of Front-End Web Development", DI, "", "dicoding-frontend-fundamentals"),
  cert("Beginner Back-End Development with JavaScript", DI, "", "dicoding-backend-beginner"),
  cert("Building Front-End Web for Beginners", DI, "", "dicoding-frontend-beginners"),
  cert("Basic JavaScript Programming", DI, "", "dicoding-javascript"),
  cert("Introduction to Web Programming Basics", DI, "", "dicoding-web-basics"),
  cert("Basic Git with GitHub", DI, "", "dicoding-git"),
  cert("Introduction to Programming Logic", DI, "", "dicoding-logic-101"),
  cert("Starting with Programming to Become a Software Developer", DI, "", "dicoding-starting-programming"),
  cert("Financial Literacy 101", "", "", "financial-literacy-101"),
]) as Certificate[];

export const defaults: Content = {
  profile: {
    name: "Faathir El Tasleem",
    profession: "Creative Developer & Frontend Developer",
    headline: "Building Digital Experiences That Feel Different.",
    intro: "I design interfaces and build websites, apps, and Roblox games.",
    photo: "/images/faathir.jpg",
    portrait: "/images/wisuda.webp",
    about_lead: "I’m Faathir, a full-stack developer based in Cikarang Utara, Indonesia.",
    about_body:
      "I work at Kementerian Koordinator Bidang Pangan, where I build web applications for the team that manages performance data. Outside work, I design websites for local businesses and build multiplayer experiences in Roblox.\n\nI graduated from Universitas Dian Nuswantoro with a degree in Informatics Engineering and hold a BNSP Web Developer certification.",
    focus: ["Web applications for the MKDI team at Kemenko Pangan", "Websites for cafés, bakeries, and local businesses", "Roblox maps and gameplay systems"],
    interests: ["Frontend development", "UI/UX", "Interactive technology", "Game development"],
    languages: ["Indonesian (native)", "English (intermediate)"],
    location: "Cikarang Utara, Indonesia",
    availability: "Available for freelance projects and collaborations",
    cv: "/CV_Faathir_El_Tasleem.pdf",
  },
  settings: {
    site_title: "Faathir El Tasleem | Creative Developer & Frontend Developer",
    seo_description: "Explore Faathir El Tasleem’s web apps, websites, and Roblox games built with React, Laravel, and Roblox Studio.",
    site_url: "",
    logo: "/logo.png",
    favicon: "/favicon.png",
    og_image: "/images/og.jpg",
    contact_headline: "Let’s build something together.",
    contact_text: "Have a project in mind or a role to discuss? Tell me what you’re working on.",
    footer_text: "© 2026 Fatlem. All rights reserved.",
    socials: [
      { label: "GitHub", url: "https://github.com/Fatlem", icon: "github" },
      { label: "LinkedIn", url: "https://www.linkedin.com/in/faathir-el-tasleem/", icon: "linkedin" },
      { label: "Email", url: "mailto:faathireltasleem321@gmail.com", icon: "email" },
      { label: "WhatsApp", url: "https://wa.me/6285156504046?text=Hi%20Faathir%2C%20I%20saw%20your%20portfolio.", icon: "whatsapp" },
    ],
  },
  projects, skills, experiences, certificates,
};
