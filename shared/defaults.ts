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
    summary: "Platform edukasi interaktif yang menggabungkan pembelajaran dan permainan.",
    description:
      "Science Quest: The Battle of Number mengubah materi konvensional menjadi pengalaman visual interaktif untuk membantu anak belajar.\n\nProject ini menerima pendanaan nasional Program Pembinaan Mahasiswa Wirausaha (P2MW) 2025 kategori Bisnis Digital, dan pernah dibahas di TVKU serta RRI Semarang.\n\nSaya memimpin pengembangan teknis dari awal sampai akhir: JavaScript, Laravel di sisi back-end, dan React.js di sisi front-end.",
  }),
  project({
    title: "Peduli Sehat", slug: "peduli-sehat", category: "AI / ML", role: "Frontend & Backend, tim capstone 6 orang", featured: true,
    tech: ["React.js", "Express.js", "LSTM", "Tailwind CSS"], thumbnail: img("peduli-sehat"),
    demo_url: netlify("peduli-sehat-capstone"),
    summary: "Website deteksi penyakit umum masyarakat dengan React.js, Express.js, dan model Machine Learning LSTM.",
    description:
      "Platform kesehatan yang membantu masyarakat mengenali gejala penyakit lebih awal dan memberi rekomendasi tindakan pertama.\n\nPengguna menuliskan keluhan, model LSTM memprediksi kemungkinan penyakit, lalu aplikasi menampilkan rekomendasi pengobatan. Dikerjakan sebagai capstone project Coding Camp powered by DBS Foundation bersama Dicoding.",
  }),
  project({
    title: "Mount Yukihana", slug: "mount-yukihana", category: "Game", role: "Roblox Developer", featured: true,
    tech: ["Roblox Studio", "Lua"],
    thumbnail: "/images/projects/mount-yukihana.png",
    demo_url: "https://www.roblox.com/games/89503386658457/Mount-Yukihana",
    summary: "Map pendakian Roblox dengan sistem checkpoint, summit, dan anti-cheat.",
    description:
      "Map pendakian gunung di Roblox. Pemain naik dari satu checkpoint ke checkpoint berikutnya sampai puncak.\n\nUrutan checkpoint diperiksa di server, sehingga pemain yang melompati jalur tidak bisa mencatat summit. Progres pemain disimpan dengan DataStore.",
  }),
  project({
    title: "Serenity Isles", slug: "serenity-isles", category: "Game", role: "Roblox Developer", featured: true,
    tech: ["Roblox Studio", "Lua"], thumbnail: "/images/projects/serenity-isles.png",
    demo_url: "https://www.roblox.com/games/123120851083694/Serenity-Isles",
    summary: "Pulau di Roblox untuk memancing, berburu spot foto, dan mengobrol bersama teman.",
    description: "Di Serenity Isles, pemain bisa mengoleksi berbagai jenis ikan atau berjalan bersama teman mencari latar foto di sekitar kincir angin dan pepohonan berbunga. Map ini masih dalam tahap beta.",
  }),
  project({
    title: "Filmmaker Portfolio", slug: "filmmaker-portfolio", category: "Web App", featured: true, tech: ["React.js", "Three.js", "Vite", "Sanity CMS", "Lenis"], thumbnail: img("filmmaker-portfolio"),
    demo_url: "https://filmmaker-portfolio-green.vercel.app/",
    summary: "Website portfolio sinematik untuk seorang filmmaker, dengan film strip 3D dan CMS.",
    description:
      "Website portfolio untuk client di bidang perfilman. Karya ditampilkan sebagai film strip 3D yang dibuat dengan Three.js, dengan smooth scroll dari Lenis.\n\nFilm, penghargaan, halaman About, dan kontak dikelola sendiri oleh pemilik website lewat Sanity CMS, tanpa menyentuh kode.",
  }),
  project({
    title: "SIRKULOPI", slug: "sirkulopi", category: "Web App", featured: true, tech: ["Web Design", "Green Tech"], thumbnail: img("sirkulopi"), demo_url: netlify("sirkulopi"),
    summary: "Website bisnis hijau yang mengolah limbah ampas kopi menjadi briket biomassa, dengan misi inklusi sosial.",
  }),
  project({
    title: "Okky Bakery", slug: "okky-bakery", category: "F&B / Landing", featured: true, tech: ["HTML", "Tailwind CSS", "JavaScript", "WhatsApp"], thumbnail: img("okky-bakery"), demo_url: netlify("okky-bakery"),
    summary: "Website toko roti di Guntur, Jakarta Selatan: menu favorit, cerita toko, peta lokasi, dan order lewat WhatsApp.",
  }),
  project({
    title: "Tangi Coffee Kuningan", slug: "tangi-coffee-kuningan", category: "F&B / Landing", tech: ["HTML", "CSS", "JavaScript", "WhatsApp"], thumbnail: img("tangi-coffee"), demo_url: netlify("tangi-coffe-kuningan"),
    summary: "Website kedai kopi di Kuningan, Jakarta Selatan, dengan menu, ulasan, Google Maps, dan pesan WhatsApp.",
  }),
  project({
    title: "Arah Coffee Setiabudi", slug: "arah-coffee-setiabudi", category: "F&B / Landing", tech: ["HTML", "CSS", "JavaScript", "Google Maps"], thumbnail: img("arah-coffee"), demo_url: netlify("arah-coffe-setiabudi"),
    summary: "Website profil kedai kopi di Setiabudi: layanan dine-in dan takeaway, peta lokasi, serta jam buka.",
  }),
  project({
    title: "Wekidiくん", slug: "wekidi", category: "Web App", tech: ["React.js", "Tailwind CSS", "PWA"], thumbnail: img("wekidi"), demo_url: netlify("wekidiv2"),
    summary: "Platform restoran interaktif dengan desain playful dan karakter kartun untuk menjelajah tempat makan.",
  }),
  project({
    title: "DicoStory", slug: "dicostory", category: "PWA", tech: ["JavaScript", "REST API", "PWA"], thumbnail: img("dicostory"), demo_url: netlify("dicostoryv2"),
    summary: "Platform berbagi cerita komunitas: unggah pengalaman, lihat detail, dan simpan cerita favorit.",
  }),
  project({
    title: "ElSplitStruk", slug: "elsplitstruk", category: "Web App", tech: ["React.js", "OCR API", "Tailwind CSS"], thumbnail: img("elsplitstruk"), demo_url: netlify("elsplit"),
    summary: "Aplikasi keuangan dengan scan struk otomatis, split bill, dan statistik pengeluaran.",
  }),
  project({
    title: "ElBooth Studio", slug: "elbooth-studio", category: "PWA", tech: ["TypeScript", "Vite", "Tailwind CSS", "Canvas API", "PWA"], thumbnail: img("elbooth-studio"),
    demo_url: netlify("elbooth-studio"),
    summary: "Photobooth online dengan 6 layout strip, 17 tema frame, filter foto, dan editor stiker.",
    description:
      "Photobooth yang berjalan langsung di browser. Pengguna memotret lewat kamera atau mengunggah foto, memilih layout dan frame, lalu menghiasnya dengan stiker.\n\nStrip dirakit dengan Canvas dan diunduh sebagai PNG HD. Ada pilihan frame lucu, modern, dan nikahan, serta perakit emot sendiri. Karena berupa PWA, aplikasi ini bisa dipasang di HP dan dibuka offline.",
  }),
  project({
    title: "Tabunganku", slug: "tabunganku", category: "PWA", tech: ["Next.js", "TypeScript", "Tailwind CSS", "PWA"], thumbnail: img("tabunganku"), demo_url: netlify("tabnganku"),
    summary: "PWA pencatat keuangan pribadi: alokasi gaji bulanan, target tabungan, dan grafik transaksi.",
  }),
  project({
    title: "AetherChat", slug: "aetherchat", category: "PWA", tech: ["React.js", "Firebase Auth", "Firestore"], thumbnail: img("aetherchat"), demo_url: netlify("pawaetherchat"),
    summary: "Aplikasi chat realtime dengan akun pengguna, daftar teman, dan saluran publik maupun pribadi.",
  }),
  project({
    title: "Elcode", slug: "elcode", category: "Web App", tech: ["React.js", "Tailwind CSS"], thumbnail: img("elcode"), demo_url: netlify("elcode"),
    summary: "Website layanan coding dan pembuatan website, dengan daftar layanan, filter, dan halaman kontak.",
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
  exp({ title: "Full Stack Web Developer", organization: "Kementerian Koordinator Bidang Pangan", current: true, description: "Bidang Manajemen Kinerja, Data, dan Informasi (MKDI)." }),
  exp({ title: "Web Developer Intern", organization: "Dinas Kominfo, Statistik dan Persandian Kota Semarang", location: "Semarang", start: "2025-11", end: "2025-12", description: "Memperbarui tampilan dan performa website sekolah dengan React.js, merancang UI/UX di Figma, dan mengelola struktur basis data." }),
  exp({ title: "Peserta Program", organization: "Kementerian Pendidikan Tinggi, Sains, dan Teknologi RI", location: "Magelang, Jawa Tengah", start: "2025-07", end: "2025-12" }),
  exp({ title: "Co-Founder & Game Developer", organization: "Science Quest: The Battle of Number", location: "Semarang", start: "2025-05", end: "2025-12", description: "Penerima pendanaan P2MW 2025. Memimpin pengembangan teknis dan merancang sistem belajar berbasis game." }),
  exp({ title: "Web Developer, Program MSIB", organization: "Coding Camp powered by DBS Foundation & Dicoding", start: "2025-02", end: "2025-07", description: "Lulus dengan predikat Full Graduate. Mengerjakan Peduli Sehat sebagai capstone project." }),
  exp({ title: "Full Stack Developer", organization: "Freelance / ElCode", start: "2025", description: "Mengerjakan website dan aplikasi untuk klien." }),
  exp({ kind: "education", title: "S1 Teknik Informatika", organization: "Universitas Dian Nuswantoro", location: "Semarang", start: "2022", end: "2026-07", description: "IPK 3.49 dari 4.00." }),
  exp({ kind: "education", title: "Teknik Elektronika Industri", organization: "SMK Ananda Mitra Industri Deltamas", location: "Bekasi", start: "2019", end: "2022-06" }),
]) as Experience[];

const cert = (title: string, issuer: string, date = "", image = "", description = ""): Omit<Certificate, "id"> => ({ title, issuer, date, description, image: image && `/images/certificates/${image}.webp` });
const DI = "Dicoding Indonesia";
const certificates = withId([
  cert("Pengembang Web (Web Developer)", "BNSP via LSP Universitas Dian Nuswantoro", "Apr 2026 – Apr 2029", "", "Sertifikasi kompetensi BNSP skema Pengembang Web."),
  cert("Full Graduate, Coding Camp powered by DBS Foundation", "Dicoding x DBS Foundation", "Juli 2025", "", "Lulus penuh program Coding Camp."),
  cert("Penerima Pendanaan P2MW 2025, Kategori Bisnis Digital", "Kementerian Pendidikan Tinggi, Sains, dan Teknologi RI", "Des 2025 – Des 2028", "", "Pendanaan Program Pembinaan Mahasiswa Wirausaha 2025."),
  cert("Praktik Kerja Lapangan, Web Developer", "Dinas Kominfo, Statistik dan Persandian Kota Semarang", "Des 2025 – Des 2028"),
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
    intro: "Saya merancang antarmuka dan menulis kode untuk website, aplikasi, dan game di Roblox.",
    photo: "/images/faathir.jpg",
    portrait: "/images/wisuda.webp",
    about_lead: "Saya merupakan seorang developer yang memiliki ketertarikan pada pengembangan website, frontend development, UI/UX, dan teknologi interaktif.",
    about_body:
      "Saya berfokus membangun aplikasi dan pengalaman digital yang modern, fungsional, serta memiliki desain yang menarik.\n\nSekarang saya bekerja sebagai Full Stack Web Developer di Kementerian Koordinator Bidang Pangan. Saya lulusan S1 Teknik Informatika Universitas Dian Nuswantoro dan pemegang sertifikat kompetensi BNSP skema Web Developer.",
    focus: ["Sistem web di Kemenko Pangan, bidang MKDI", "Website untuk kedai kopi, toko roti, dan usaha lokal", "Map dan sistem permainan di Roblox"],
    interests: ["Frontend development", "UI/UX", "Teknologi interaktif", "Game development"],
    languages: ["Bahasa Indonesia, native", "English, intermediate"],
    location: "Cikarang Utara, Indonesia",
    availability: "Terbuka untuk proyek freelance dan kolaborasi",
    cv: "/CV_Faathir_El_Tasleem.pdf",
  },
  settings: {
    site_title: "Faathir El Tasleem | Creative Developer & Frontend Developer",
    seo_description: "Portfolio Faathir El Tasleem (Fatlem): website, aplikasi, dan game interaktif dengan React, Laravel, dan Roblox Studio.",
    site_url: "",
    logo: "/logo.png",
    favicon: "/favicon.png",
    og_image: "/images/og.jpg",
    contact_headline: "Let's Create Something Great Together.",
    contact_text: "Ceritakan project kamu: website, aplikasi, atau game. Pesan dari form ini langsung masuk ke inbox saya.",
    footer_text: "© 2026 Fatlem. All rights reserved.",
    socials: [
      { label: "GitHub", url: "https://github.com/Fatlem", icon: "github" },
      { label: "LinkedIn", url: "https://www.linkedin.com/in/faathir-el-tasleem/", icon: "linkedin" },
      { label: "Email", url: "mailto:faathireltasleem321@gmail.com", icon: "email" },
      { label: "WhatsApp", url: "https://wa.me/6285156504046?text=Halo%20Faathir%2C%20saya%20melihat%20portofolio%20kamu.", icon: "whatsapp" },
    ],
  },
  projects, skills, experiences, certificates,
};
