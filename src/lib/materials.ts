// Tìm tài liệu cho một bài, theo thứ tự:
//   1. Thư mục "Tài liệu" trong máy (server cục bộ khi chạy start.bat)
//   2. Kho riêng trên Supabase (khi đã đăng nhập – dùng cho bản web / điện thoại)
//   3. File đã nạp vào trình duyệt (IndexedDB)
import { useEffect, useState } from "react";
import { audioKey, bookKey, fileStore } from "./files";
import { cloudAudio, cloudBook, type BookPart } from "./cloudMaterials";

export type { BookPart };
/** Một cuốn sách có thể gồm nhiều file (kho mây tách PDF > 50 MB). last = Infinity: chưa biết số trang */
export interface BookSource { parts: BookPart[] }

export interface Manifest { books: Record<string, string>; audio: Record<string, string> }
let manifestP: Promise<Manifest> | null = null;
export const loadManifest = (): Promise<Manifest> => (manifestP ??= fetch("/materials/manifest.json")
  .then(r => (r.ok && r.headers.get("content-type")?.includes("json") ? r.json() : { books: {}, audio: {} }))
  .catch(() => ({ books: {}, audio: {} })));

const single = (url: string): BookSource => ({ parts: [{ url, first: 1, last: Infinity }] });

export async function resolveBook(book: number): Promise<BookSource | null> {
  const local = (await loadManifest()).books[book];
  if (local) return single(local);
  const cloud = await cloudBook(book).catch(() => null);
  if (cloud) return { parts: cloud };
  const idb = await fileStore.url(bookKey(book));
  return idb ? single(idb) : null;
}
export async function resolveAudio(lessonId: string): Promise<string | null> {
  return (await loadManifest()).audio[lessonId]
    ?? (await cloudAudio(lessonId).catch(() => null))
    ?? (await fileStore.url(audioKey(lessonId)));
}

/** Hook: trả về kết quả (null = không có, undefined = đang tìm) */
export function useResolved<T>(fn: () => Promise<T | null>, deps: unknown[]) {
  const [val, setVal] = useState<T | null | undefined>(undefined);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let alive = true; setVal(undefined);
    fn().then(v => alive && setVal(v));
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);
  return [val, () => setTick(t => t + 1)] as const;
}
