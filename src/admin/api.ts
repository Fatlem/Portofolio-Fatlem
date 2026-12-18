export class ApiError extends Error {
  constructor(message: string, public status: number, public fields: Record<string, string> = {}) { super(message); }
}

/** Semua permintaan CMS lewat sini. 401 memicu event supaya dashboard kembali ke halaman login. */
export async function api<T = unknown>(path: string, method = "GET", body?: unknown): Promise<T> {
  const raw = body instanceof Blob;
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": raw ? body.type || "application/octet-stream" : "application/json" },
      body: body === undefined ? undefined : raw ? body : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("Tidak bisa menghubungi server. Periksa koneksi internet.", 0);
  }
  const data = await res.json().catch(() => null);
  if (!res.ok || data === null) {
    if (res.status === 401 && !path.startsWith("/auth/")) dispatchEvent(new Event("cms:logout"));
    throw new ApiError(data?.error ?? "Server tidak merespons dengan benar.", res.status, data?.fields);
  }
  return data as T;
}

const MAX = 4 * 1024 * 1024;

/** Kecilkan gambar di browser dulu (maks. 2000px, WebP) supaya upload cepat dan website tetap ringan. */
export async function upload(file: File): Promise<string> {
  let blob: Blob = file;
  if (/^image\/(png|jpeg|webp)$/.test(file.type) && file.size > 120_000) {
    const bmp = await createImageBitmap(file).catch(() => null);
    if (!bmp) throw new ApiError("Gambar ini rusak atau tidak bisa dibaca.", 415);
    const k = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * k);
    c.height = Math.round(bmp.height * k);
    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
    const out = await new Promise<Blob | null>((r) => c.toBlob(r, "image/webp", 0.86));
    // Browser tanpa encoder WebP mengembalikan PNG; pakai hanya bila memang lebih kecil.
    if (out && out.size < file.size) blob = out;
  }
  if (blob.size > MAX) throw new ApiError("File maksimal 4 MB.", 413);
  const { url } = await api<{ url: string }>(`/admin/media?name=${encodeURIComponent(file.name)}`, "POST", blob);
  return url;
}
