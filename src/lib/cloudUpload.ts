// Đẩy sách + file nghe đang có trong máy (thư mục "Tài liệu", qua server cục bộ) lên kho riêng trên Supabase.
// Gói Free giới hạn 50 MB/file nên PDF lớn được tách thành nhiều phần (giữ nguyên số trang gốc trong manifest).
import { BUCKET, resetCloudCache, type CloudManifest } from "./cloudMaterials";
import { loadManifest } from "./materials";
import { currentUserId, supabaseClient } from "./sync";

export const MAX_PART_BYTES = 45 * 1024 * 1024; // chừa khoảng an toàn dưới 50 MB

/** Chia n trang thành các khoảng sao cho mỗi phần ước chừng ≤ maxBytes (giả định dung lượng đều theo trang) */
export function planRanges(pages: number, bytes: number, maxBytes = MAX_PART_BYTES): [number, number][] {
  if (bytes <= maxBytes) return [[1, pages]];
  const parts = Math.ceil(bytes / (maxBytes * 0.9)), per = Math.ceil(pages / parts), out: [number, number][] = [];
  for (let a = 1; a <= pages; a += per) out.push([a, Math.min(pages, a + per - 1)]);
  return out;
}

export async function splitPdf(buf: ArrayBuffer): Promise<{ bytes: Uint8Array; first: number; last: number }[]> {
  const { PDFDocument } = await import("pdf-lib");
  const src = await PDFDocument.load(buf, { ignoreEncryption: true });
  const n = src.getPageCount();
  if (buf.byteLength <= MAX_PART_BYTES) return [{ bytes: new Uint8Array(buf), first: 1, last: n }];
  const out: { bytes: Uint8Array; first: number; last: number }[] = [];
  const make = async (a: number, b: number): Promise<void> => {
    const doc = await PDFDocument.create();
    const pages = await doc.copyPages(src, Array.from({ length: b - a + 1 }, (_, i) => a - 1 + i));
    pages.forEach(p => doc.addPage(p));
    const bytes = await doc.save({ useObjectStreams: true });
    if (bytes.byteLength > MAX_PART_BYTES && b > a) { const mid = Math.floor((a + b) / 2); await make(a, mid); await make(mid + 1, b); }
    else out.push({ bytes, first: a, last: b });
  };
  for (const [a, b] of planRanges(n, buf.byteLength)) await make(a, b);
  return out;
}

export interface UploadProgress { done: number; total: number; label: string }

export async function uploadLocalMaterials(onProgress: (p: UploadProgress) => void): Promise<CloudManifest> {
  const c = await supabaseClient(), uid = currentUserId();
  if (!c || !uid) throw new Error("Cần đăng nhập (Cài đặt → Đồng bộ) trước khi đẩy tài liệu lên.");
  const local = await loadManifest();
  const books = Object.entries(local.books), audio = Object.entries(local.audio);
  if (!books.length && !audio.length) throw new Error("Không thấy tài liệu trong máy. Hãy làm việc này ở bản chạy bằng start.bat trên máy tính có thư mục Tài liệu.");

  // file đã có trên mây (để bỏ qua khi đẩy lại)
  const existing = new Map<string, number>();
  for (const dir of ["books", "audio"]) {
    const { data } = await c.storage.from(BUCKET).list(`${uid}/${dir}`, { limit: 1000 });
    for (const f of data ?? []) existing.set(`${uid}/${dir}/${f.name}`, Number((f.metadata as { size?: number } | null)?.size ?? -1));
  }
  /** Đẩy 1 file; lỗi tạm thời của máy chủ (vd HTTP 520/502/503, mất mạng) tự thử lại tối đa 4 lần */
  const put = async (path: string, body: Blob | Uint8Array, type: string) => {
    const size = body instanceof Blob ? body.size : body.byteLength;
    if (existing.get(path) === size) return size;
    const blob = body instanceof Blob ? body : new Blob([body as BlobPart], { type });
    for (let attempt = 1; ; attempt++) {
      const { error } = await c.storage.from(BUCKET).upload(path, blob, { upsert: true, contentType: type, cacheControl: "86400" });
      if (!error) return size;
      if (attempt >= 4) throw new Error(`${path.split("/").pop()}: ${error.message}`);
      await new Promise(r => setTimeout(r, 1500 * attempt));
    }
  };

  const man: CloudManifest = { version: 1, updatedAt: new Date().toISOString(), books: {}, audio: {} };
  const failed: string[] = [];
  const total = books.length + audio.length + 1;
  let done = 0;
  for (const [n, url] of books) {
    onProgress({ done, total, label: `Sách Cam ${n}: đang đọc và tách file…` });
    const parts = await splitPdf(await (await fetch(url)).arrayBuffer());
    const entries: CloudManifest["books"][string] = [];
    try {
      // các phần của 1 cuốn đẩy song song
      await Promise.all(parts.map(async (p, i) => {
        const path = `${uid}/books/cam${n}-p${i + 1}.pdf`;
        entries[i] = { path, first: p.first, last: p.last, size: await put(path, p.bytes, "application/pdf") };
      }));
      man.books[n] = entries;
    } catch (e) { failed.push(`Sách Cam ${n} (${(e as Error).message})`); }
    onProgress({ done: ++done, total, label: `Xong sách Cam ${n}` });
  }
  // file nghe: 3 file cùng lúc; 1 file lỗi không làm dừng cả lượt
  const queue = [...audio];
  await Promise.all(Array.from({ length: 3 }, async () => {
    for (let job = queue.shift(); job; job = queue.shift()) {
      const [id, url] = job, path = `${uid}/audio/${id}.mp3`;
      onProgress({ done, total, label: `Đang đẩy file nghe ${id}…` });
      try { man.audio[id] = { path, size: await put(path, await (await fetch(url)).blob(), "audio/mpeg") }; }
      catch (e) { failed.push((e as Error).message); }
      onProgress({ done: ++done, total, label: `Xong ${id}` });
    }
  }));
  // ghi danh mục những gì đã lên mây (kể cả khi vài file lỗi, để app dùng được ngay phần đã có)
  const json = new Blob([JSON.stringify(man, null, 1)], { type: "application/json" });
  existing.delete(`${uid}/manifest.json`);
  await put(`${uid}/manifest.json`, json, "application/json");
  resetCloudCache();
  if (failed.length) throw new Error(`Đã đẩy xong phần còn lại, nhưng ${failed.length} file lỗi: ${failed.join("; ")}. Bấm "Đẩy lại / bổ sung" để đẩy nốt (file đã có sẽ được bỏ qua).`);
  onProgress({ done: total, total, label: "Hoàn tất" });
  return man;
}

/** Xoá toàn bộ tài liệu của bạn trên mây */
export async function deleteCloudMaterials(): Promise<number> {
  const c = await supabaseClient(), uid = currentUserId();
  if (!c || !uid) throw new Error("Cần đăng nhập.");
  const paths: string[] = [`${uid}/manifest.json`];
  for (const dir of ["books", "audio"]) {
    const { data } = await c.storage.from(BUCKET).list(`${uid}/${dir}`, { limit: 1000 });
    for (const f of data ?? []) paths.push(`${uid}/${dir}/${f.name}`);
  }
  const { error } = await c.storage.from(BUCKET).remove(paths);
  if (error) throw error;
  resetCloudCache();
  return paths.length - 1;
}
