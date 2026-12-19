/**
 * Galeri dan keunggulan tiap project (kunci = slug). Foto diambil dari website masing-masing,
 * keunggulan ditulis dari fitur yang memang ada di website atau repository-nya.
 */
const shots = (name: string, count: number, extra: string[] = []) => [...Array.from({ length: count }, (_, i) => `/images/projects/${name}${i ? `-${i + 1}` : ""}.webp`), ...extra.map((e) => `/images/projects/${e}.webp`)];

export const details: Record<string, { gallery: string[]; features: { title: string; text: string }[] }> = {
  "science-quest": {
    gallery: shots("science-quest", 4),
    features: [
      { title: "Sains dan matematika", text: "Dua mata pelajaran dalam satu permainan, dirancang untuk siswa sekolah dasar." },
      { title: "Belajar lewat soal berwaktu", text: "Pemain menjawab soal sebelum 30 detik habis, dengan skor dan nyawa seperti di game." },
      { title: "Level terbuka bertahap", text: "Ada lima level untuk tiap mata pelajaran. Level berikutnya terkunci sampai pemain siap." },
      { title: "Bintang dan badge", text: "Setiap level yang selesai memberi bintang, dan progres pemain tersimpan di profilnya." },
    ],
  },
  "peduli-sehat": {
    gallery: shots("peduli-sehat", 3, ["peduli-sehat-full"]),
    features: [
      { title: "Prediksi dari gejala", text: "Pengguna memilih beberapa gejala sekaligus, lalu model machine learning memprediksi kemungkinan penyakitnya." },
      { title: "Rekomendasi tindakan awal", text: "Hasil deteksi disertai saran pertama yang bisa dilakukan sebelum ke dokter." },
      { title: "Riwayat deteksi", text: "Hasil sebelumnya bisa dibuka lagi untuk dibandingkan." },
      { title: "Jujur soal batasannya", text: "Halaman deteksi menjelaskan cara kerja sistem dan mengingatkan bahwa hasilnya bukan pengganti diagnosis dokter." },
    ],
  },
  "serenity-isles": {
    gallery: ["/images/projects/serenity-isles.png"],
    features: [
      { title: "Memancing", text: "Pemain bisa menangkap dan mengoleksi berbagai jenis ikan." },
      { title: "Spot foto", text: "Pemain bisa berfoto bersama di taman atau di depan kincir angin." },
    ],
  },
  "mount-yukihana": {
    gallery: ["mount-yukihana", "mount-yukihana-2", "mount-yukihana-3", "mount-yukihana-4", "mount-yukihana-5"].map(name => "/images/projects/" + name + ".png"),
    features: [
      { title: "Checkpoint diperiksa server", text: "Urutan checkpoint divalidasi di server, jadi jalur tidak bisa dilompati." },
      { title: "Progres tersimpan", text: "Checkpoint dan summit pemain disimpan dengan DataStore." },
      { title: "Interaksi antar pemain", text: "Ada emote, tarian bersama yang sinkron, dan sistem gendong." },
    ],
  },
  "filmmaker-portfolio": {
    gallery: shots("filmmaker-portfolio", 4),
    features: [
      { title: "Film strip 3D", text: "Potongan film bergerak mengikuti scroll, dibuat dengan Three.js." },
      { title: "Tiga cara melihat karya", text: "Pengunjung bisa memilih tampilan Grid, Wall, atau List, lalu menyaring karya per kategori." },
      { title: "Halaman untuk setiap film", text: "Sinopsis, trailer, kredit, dan still film punya tempatnya sendiri." },
      { title: "Dikelola pemiliknya", text: "Semua isi diganti lewat Sanity CMS tanpa menyentuh kode." },
    ],
  },
  "sirkulopi": {
    gallery: shots("sirkulopi", 5),
    features: [
      { title: "Cerita dari masalah ke solusi", text: "Halaman depan membawa pengunjung dari persoalan limbah kopi sampai ke produknya." },
      { title: "Produk dijelaskan lengkap", text: "Spesifikasi, kandungan, dan tabel perbandingan dengan briket biasa ada di satu halaman." },
      { title: "Alur produksi yang jelas", text: "Empat tahap, dari pengumpulan ampas sampai distribusi, dijelaskan berurutan." },
      { title: "Identitas visual yang kuat", text: "Warna kopi dan emas dipakai konsisten di semua halaman." },
    ],
  },
  "okky-bakery": {
    gallery: shots("okky-bakery", 3),
    features: [
      { title: "Menu bisa disaring", text: "Pelanggan memilih kategori Gurih, Pastry, Kue Basah, atau Manis." },
      { title: "Keranjang pesanan", text: "Pilihan dikumpulkan dulu dengan total harga, lalu dikirim sekaligus lewat WhatsApp." },
      { title: "Lokasi dan jam buka", text: "Alamat, jam operasional, dan Google Maps ada di satu tempat." },
    ],
  },
  "tangi-coffee-kuningan": {
    gallery: shots("tangi-coffee", 3),
    features: [
      { title: "Pesan per menu", text: "Setiap menu punya tombol WhatsApp dengan pesan yang sudah terisi nama menunya." },
      { title: "Ulasan pengunjung", text: "Rating dan komentar pelanggan tampil langsung di halaman." },
      { title: "Mudah ditemukan", text: "Google Maps, nomor telepon, dan jam tutup siap dibuka dari HP." },
    ],
  },
  "arah-coffee-setiabudi": {
    gallery: shots("arah-coffee", 4),
    features: [
      { title: "Menu dengan harga", text: "Menu favorit tampil dengan foto, harga, dan penjelasan singkat." },
      { title: "Pilihan layanan", text: "Makan di tempat, bawa pulang, dan pesan antar dijelaskan sejak awal." },
      { title: "Info kunjungan lengkap", text: "Alamat, jam buka, kontak, dan kisaran harga bersebelahan dengan peta." },
    ],
  },
  "wekidi": {
    gallery: shots("wekidi", 4),
    features: [
      { title: "Karakter yang mudah diingat", text: "Ilustrasi kartun berbeda menemani setiap halaman." },
      { title: "Menu bergambar", text: "Delapan menu makanan dan minuman tampil dengan foto dan harga." },
      { title: "Form daftar yang membantu", text: "Password bisa ditampilkan, dan syaratnya tertulis di bawah kolom." },
    ],
  },
  "dicostory": {
    gallery: shots("dicostory", 3),
    features: [
      { title: "Peta cerita", text: "Lokasi setiap cerita tampil di peta interaktif dengan Leaflet dan OpenStreetMap." },
      { title: "Foto langsung dari kamera", text: "Cerita baru bisa memakai foto yang diambil saat itu juga, lengkap dengan titik lokasi." },
      { title: "Bisa dipasang di HP", text: "Sebagai PWA, aplikasi ini bisa dipasang dan mendukung push notification." },
      { title: "Ramah aksesibilitas", text: "Tersedia skip link, label form, dan teks alternatif gambar." },
    ],
  },
  "elsplitstruk": {
    gallery: shots("elsplitstruk", 5),
    features: [
      { title: "Scan struk otomatis", text: "Foto struk dibaca menjadi daftar item dan harga. Input manual juga tersedia." },
      { title: "Split bill", text: "Satu struk bisa dibagi ke teman atau kelompok yang sudah disimpan." },
      { title: "Laporan pengeluaran", text: "Ringkasan harian, bulanan, dan per kategori tampil di dashboard." },
      { title: "Tanpa akun", text: "Data tersimpan di perangkat pengguna, tidak dikirim ke server." },
    ],
  },
  "elbooth-studio": {
    gallery: shots("elbooth-studio", 4),
    features: [
      { title: "17 tema frame", text: "Dari Film Analog dan Cover Majalah sampai tema lucu dan nikahan." },
      { title: "6 layout, 8 filter", text: "Strip vertikal, grid, polaroid, sampai kolase, dengan pengaturan brightness, contrast, dan saturation." },
      { title: "Editor stiker", text: "Stiker bisa digeser, diputar, dan diperbesar. Pengguna juga bisa meracik emot sendiri." },
      { title: "Hasil PNG HD", text: "Strip diunduh langsung, dan aplikasinya bisa dibuka offline." },
    ],
  },
  "tabunganku": {
    gallery: shots("tabunganku", 4),
    features: [
      { title: "Alokasi gaji otomatis", text: "Isi gaji, target, dan tenggat. Aplikasi menghitung tabungan wajib per bulan dan membagi sisanya ke tiap kategori." },
      { title: "Peringatan limit", text: "Bar kategori berubah kuning saat hampir habis dan merah saat melebihi batas." },
      { title: "Grafik 6 bulan", text: "Pemasukan, pengeluaran, dan porsi per kategori terlihat dalam satu halaman." },
      { title: "Privasi", text: "Nominal bisa disembunyikan dengan satu ketukan, dan data tetap di perangkat." },
    ],
  },
  "aetherchat": {
    gallery: shots("aetherchat", 2),
    features: [
      { title: "Pesan realtime", text: "Percakapan langsung tersinkron lewat Firestore." },
      { title: "Teman dan ruang publik", text: "Pengguna menambah teman lewat username, atau ikut di ruang Komunitas Aether." },
      { title: "Profil sendiri", text: "Pilih avatar yang tersedia atau unggah foto sendiri saat mendaftar." },
    ],
  },
  "elcode": {
    gallery: shots("elcode", 4),
    features: [
      { title: "Layanan mudah dicari", text: "Filter kategori, bahasa pemrograman, dan harga, lengkap dengan pengurutan." },
      { title: "Harga transparan", text: "Setiap layanan menampilkan kisaran harga dan lama pengerjaan." },
      { title: "Order lewat WhatsApp", text: "Form kontak menyusun detail proyek menjadi pesan WhatsApp siap kirim." },
    ],
  },
};
