// Kho file trong trình duyệt (IndexedDB) cho tài liệu bạn tải thêm (vd Cam 16, 19).
// Dùng chung DB "ielts_files" với bản cũ nên file đã nạp trước đây vẫn còn.
export interface StoredFile { blob: Blob; name: string; size: number; type: string; at: number }

let dbp: Promise<IDBDatabase> | null = null;
const open = () => (dbp ??= new Promise((res, rej) => {
  const r = indexedDB.open("ielts_files", 1);
  r.onupgradeneeded = () => r.result.createObjectStore("files");
  r.onsuccess = () => res(r.result);
  r.onerror = () => rej(r.error);
}));

async function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise((res, rej) => {
    const req = fn(db.transaction("files", mode).objectStore("files"));
    req.onsuccess = () => res(req.result);
    req.onerror = () => rej(req.error);
  });
}

const urls = new Map<string, string>();
export const fileStore = {
  put: (key: string, f: File) => { urls.delete(key); return run("readwrite", s => s.put({ blob: f, name: f.name, size: f.size, type: f.type, at: Date.now() } satisfies StoredFile, key)); },
  get: (key: string) => run<StoredFile | undefined>("readonly", s => s.get(key)),
  del: (key: string) => { const u = urls.get(key); if (u) URL.revokeObjectURL(u); urls.delete(key); return run("readwrite", s => s.delete(key)); },
  keys: () => run<IDBValidKey[]>("readonly", s => s.getAllKeys()).then(k => k.map(String)),
  async url(key: string) {
    if (urls.has(key)) return urls.get(key)!;
    const rec = await this.get(key);
    if (!rec) return null;
    const u = URL.createObjectURL(rec.blob); urls.set(key, u); return u;
  },
};
export const bookKey = (n: number) => `book-${n}`;
export const audioKey = (id: string) => `audio-${id}`;
