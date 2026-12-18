import { useEffect } from "react";
import { Link } from "react-router-dom";

export function NotFound() {
  useEffect(() => { document.title = "Halaman tidak ditemukan"; }, []);
  return (
    <main id="main" className="wrap grid min-h-[80svh] content-center gap-8 py-32">
      <h1 className="h2">Halaman ini tidak ada.</h1>
      <p className="max-w-md text-lg">Alamatnya mungkin berubah, atau project-nya sudah dihapus.</p>
      <div className="flex flex-wrap gap-3"><Link to="/" className="btn-accent">Ke beranda</Link><Link to="/#projects" className="btn-quiet">Lihat project</Link></div>
    </main>
  );
}
