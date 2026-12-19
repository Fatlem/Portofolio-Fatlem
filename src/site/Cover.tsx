import { useState } from "react";
import type { Project } from "../../shared/schema";

/** Thumbnail project. Bila belum ada gambar, judulnya sendiri yang jadi sampul. */
export function Cover({ project: p, small, className = "" }: { project: Project; small?: boolean; className?: string }) {
  const [broken, setBroken] = useState("");
  if (p.thumbnail && broken !== p.thumbnail) {
    return <img src={p.thumbnail} alt={small ? "" : `Preview of ${p.title}`} loading="lazy" decoding="async" onError={() => setBroken(p.thumbnail)} className={`h-full w-full object-cover object-top ${className}`} />;
  }
  // Ukuran huruf mengikuti kata terpanjang supaya tidak pernah terpotong.
  const longest = Math.max(6, ...p.title.split(/\s+/).map((w) => w.length));
  return (
    <span aria-hidden className={`flex h-full w-full items-end overflow-hidden ${p.title.length % 2 ? "bg-accent" : "bg-beige"} text-ground ${className}`} style={{ containerType: "size" }}>
      <span className="display block p-[6cqw] uppercase" style={{ fontSize: `min(${(108 / longest).toFixed(1)}cqw, 30cqh)`, lineHeight: 0.88 }}>{p.title}</span>
    </span>
  );
}
