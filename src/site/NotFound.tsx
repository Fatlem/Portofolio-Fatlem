import { useEffect } from "react";
import { Link } from "react-router-dom";

export function NotFound() {
  useEffect(() => { document.title = "Page not found"; }, []);
  return (
    <main id="main" className="wrap grid min-h-[80svh] content-center gap-8 py-32">
      <h1 className="h2">Page not found</h1>
      <p className="max-w-md text-lg">This page may have moved or the project may have been removed.</p>
      <div className="flex flex-wrap gap-3"><Link to="/" className="btn-accent">Go home</Link><Link to="/#projects" className="btn-quiet">View projects</Link></div>
    </main>
  );
}
