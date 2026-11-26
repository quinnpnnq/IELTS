// Tìm tài liệu cho một bài: ưu tiên file trong thư mục "Tài liệu" (server cục bộ phục vụ), sau đó tới file đã tải lên trình duyệt.
import { useEffect, useState } from "react";
import { audioKey, bookKey, fileStore } from "./files";

export interface Manifest { books: Record<string, string>; audio: Record<string, string> }
let manifestP: Promise<Manifest> | null = null;
export const loadManifest = () => (manifestP ??= fetch("/materials/manifest.json")
  .then(r => (r.ok ? r.json() : { books: {}, audio: {} }))
  .catch(() => ({ books: {}, audio: {} })));

export async function resolveBook(book: number): Promise<string | null> {
  return (await loadManifest()).books[book] ?? (await fileStore.url(bookKey(book)));
}
export async function resolveAudio(lessonId: string): Promise<string | null> {
  return (await loadManifest()).audio[lessonId] ?? (await fileStore.url(audioKey(lessonId)));
}

/** Hook: trả về url (null = chưa có, undefined = đang tìm) */
export function useResolved(fn: () => Promise<string | null>, deps: unknown[]) {
  const [url, setUrl] = useState<string | null | undefined>(undefined);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let alive = true; setUrl(undefined);
    fn().then(u => alive && setUrl(u));
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);
  return [url, () => setTick(t => t + 1)] as const;
}
