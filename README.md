# Fatlem Portfolio 2026

Portfolio Faathir El Tasleem dengan laptop 3D interaktif dan CMS. Semua isi website diubah lewat `/admin`, tanpa menyentuh kode.

## Menjalankan di komputer

Butuh Node.js 22 atau lebih baru.

```bash
npm install
npm run dev
```

1. Buka `http://localhost:5173` untuk website dan `http://localhost:5173/admin` untuk CMS.
2. Email dan password admin **muncul di terminal saat pertama kali dijalankan**. Catat, lalu ganti di menu Akun.

Tidak perlu memasang database. Di komputer lokal, data tersimpan otomatis di folder `.data/`. Hapus folder itu untuk mulai dari awal.

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Mode pengembangan |
| `npm run build` | Build produksi ke `dist/` |
| `npm run preview` | Menjalankan hasil build, termasuk CMS |
| `npm run admin:reset -- email@kamu.com password-baru` | Lupa password |

## Deploy ke Vercel

1. Di Vercel pilih **Add New > Project**, lalu import repository ini. Pengaturan build tidak perlu diubah.
2. Buka project-nya, tab **Storage**, pilih **Create Database > Neon**, region **Singapore**, lalu hubungkan ke project. `DATABASE_URL` terisi otomatis.
3. Di **Settings > Environment Variables**, tambahkan `ADMIN_EMAIL` dan `ADMIN_PASSWORD` (minimal 10 karakter, jangan dipakai di tempat lain).
4. **Redeploy**, buka `/admin`, login, lalu ganti password di menu Akun. Setelah itu `ADMIN_PASSWORD` boleh dihapus dari Vercel.
5. Di **Pengaturan Website**, isi Alamat website dengan domain kamu.

Tanpa database, website tetap tampil dengan konten bawaan, tetapi CMS dan form kontak belum aktif. Setiap `git push` ke `main` otomatis di-deploy ulang.

## Deploy ke Netlify

Website ini punya backend (Netlify Functions), jadi **harus di-deploy dari GitHub atau Netlify CLI**. Drag-and-drop folder `dist` hanya menayangkan halaman tanpa CMS.

### 1. Siapkan database

Cara termudah memakai Supabase (gratis):

1. Buat project baru di [supabase.com](https://supabase.com).
2. Klik **Connect**, lalu pilih **Transaction pooler** (port 6543).
3. Salin connection string-nya dan ganti `[YOUR-PASSWORD]` dengan password database.

Postgres lain seperti Neon juga bisa. Tabel dan konten awal dibuat otomatis saat website pertama kali dibuka.

### 2. Push ke GitHub

```bash
git init && git add . && git commit -m "Portfolio 2026"
git branch -M main
git remote add origin https://github.com/Fatlem/NAMA-REPO.git
git push -u origin main
```

### 3. Hubungkan ke Netlify

1. **Add new project**, **Import an existing project**, lalu pilih repository-nya. Build command dan folder publish sudah diatur di `netlify.toml`.
2. Sebelum deploy, isi **Environment variables**:

| Nama | Isi |
| --- | --- |
| `DATABASE_URL` | Connection string dari langkah 1 |
| `ADMIN_EMAIL` | Email untuk login CMS |
| `ADMIN_PASSWORD` | Minimal 10 karakter, jangan dipakai di tempat lain |

3. Deploy, buka `/admin`, login, lalu ganti password di menu Akun.
4. Setelah berhasil login, hapus `ADMIN_PASSWORD` dari Netlify. Nilai itu hanya dipakai sekali.
5. Di **Pengaturan Website**, isi Alamat website dengan domain kamu supaya SEO dan sitemap benar.

## Struktur

```text
src/site/            Halaman publik. Laptop 3D ada di Laptop.tsx
src/admin/           Dashboard CMS
shared/schema.ts     Aturan validasi, dipakai form dan API
shared/defaults.ts   Konten awal + cadangan bila database mati
server/              API, login, migration, upload
server/vercel.ts     Pintu masuk backend di Vercel
netlify/functions/   Pintu masuk backend di Netlify
public/models/       laptop.glb, model yang dipakai website (dikompres)
design/              laptop-editable.glb, versi tanpa kompresi untuk dibuka di Blender
```

## Catatan teknis

- **Galeri dan keunggulan project**: diubah di `/admin` > Projects. Isi awalnya ada di `shared/project-details.ts`, fotonya di `public/images/projects/`.
- **Database**: PostgreSQL. Lokal memakai PGlite (Postgres yang berjalan di dalam Node), produksi memakai `DATABASE_URL`. Perubahan tabel ditambahkan sebagai migration baru di `server/migrations.ts`.
- **Login**: password di-hash dengan scrypt, sesi memakai cookie HttpOnly + SameSite Strict selama 7 hari, percobaan login dibatasi.
- **Upload**: JPG, PNG, WebP, GIF, dan PDF, maksimal 4 MB. Tipe file diperiksa dari isinya. File disimpan di database, jadi tidak butuh layanan penyimpanan lain.
- **Database mati**: halaman publik tetap tampil dengan konten bawaan.
- **Aksesibilitas**: animasi dikurangi otomatis untuk pengunjung yang mengaktifkan `prefers-reduced-motion`.
- **Ikon skill**: tambah pilihan baru di `src/lib/icons.tsx`.

## Memperbarui dari ZIP versi sebelumnya

Salin folder `.data` dan file `.env` (kalau ada) dari folder lama ke folder ini, lalu jalankan `npm install` dan `npm run dev`. Database diperbarui otomatis: galeri dan keunggulan terisi, link GitHub project dikosongkan. Galeri yang sudah berisi foto upload sendiri tidak diubah.
