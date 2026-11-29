// Kho tài liệu riêng tư trên Supabase Storage (bucket "materials", thư mục "<user_id>/").
// Đọc: tải manifest.json của bạn rồi ký link có hạn 1 giờ cho từng file. Ghi: xem cloudUpload.ts.
import { currentUserId, supabaseClient, whenAuthReady } from "./sync";

export const BUCKET = "materials";
/** Một phần của cuốn sách: trang first..last (đánh số theo cuốn gốc) */
export interface BookPart { url: string; first: number; last: number }
export interface CloudManifest {
  version: 1;
  updatedAt: string;
  books: Record<string, { path: string; first: number; last: number; size: number }[]>;
  audio: Record<string, { path: string; size: number }>;
}

let cache: { uid: string; p: Promise<CloudManifest | null> } | null = null;
const signedCache = new Map<string, { url: string; exp: number }>();
export function resetCloudCache() { cache = null; signedCache.clear(); }

export async function loadCloudManifest(): Promise<CloudManifest | null> {
  await whenAuthReady();
  const c = await supabaseClient(), uid = currentUserId();
  if (!c || !uid) return null;
  if (cache?.uid !== uid) cache = {
    uid,
    p: (async () => {
      const { data, error } = await c.storage.from(BUCKET).download(`${uid}/manifest.json`);
      if (error || !data) return null;
      try { return JSON.parse(await data.text()) as CloudManifest; } catch { return null; }
    })(),
  };
  return cache.p;
}

async function signed(path: string): Promise<string | null> {
  const hit = signedCache.get(path);
  if (hit && hit.exp > Date.now() + 60_000) return hit.url;
  const c = await supabaseClient(); if (!c) return null;
  const { data, error } = await c.storage.from(BUCKET).createSignedUrl(path, 3600);
  if (error || !data) return null;
  signedCache.set(path, { url: data.signedUrl, exp: Date.now() + 3600_000 });
  return data.signedUrl;
}

export async function cloudBook(book: number): Promise<BookPart[] | null> {
  const parts = (await loadCloudManifest())?.books[book];
  if (!parts?.length) return null;
  const urls = await Promise.all(parts.map(p => signed(p.path)));
  if (urls.some(u => !u)) return null;
  return parts.map((p, i) => ({ url: urls[i]!, first: p.first, last: p.last }));
}

export async function cloudAudio(lessonId: string): Promise<string | null> {
  const a = (await loadCloudManifest())?.audio[lessonId];
  return a ? signed(a.path) : null;
}
