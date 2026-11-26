// Phục vụ tài liệu Cambridge trong máy (PDF, mp3) cho app, có hỗ trợ tua (HTTP Range).
// Dùng chung cho dev server (Vite) và server chạy thật (server.mjs).
import { createReadStream, existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { basename, join, extname } from "node:path";

const TYPES = { ".pdf": "application/pdf", ".mp3": "audio/mpeg", ".m4a": "audio/mp4", ".wav": "audio/wav", ".ogg": "audio/ogg" };

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
}

/** Quét cấu hình -> { books: {n: path}, audio: {lessonId: path} } */
export function scanMaterials(root) {
  const cfgPath = join(root, "materials.config.json");
  const cfg = existsSync(cfgPath) ? JSON.parse(readFileSync(cfgPath, "utf8")) : { books: {}, audio: [] };
  const books = {}, audio = {};
  for (const [n, rel] of Object.entries(cfg.books ?? {})) { const p = join(root, rel); if (existsSync(p)) books[n] = p; }
  for (const a of cfg.audio ?? []) {
    const dir = join(root, a.dir); if (!existsSync(dir)) continue;
    const re = new RegExp(a.pattern, "i");
    for (const f of walk(dir)) {
      const m = basename(f).match(re);
      if (m && TYPES[extname(f).toLowerCase()]) audio[`${a.book}-${m[1]}-L${m[2]}`] = f;
    }
  }
  return { books, audio };
}

function sendFile(req, res, file) {
  const size = statSync(file).size, type = TYPES[extname(file).toLowerCase()] ?? "application/octet-stream";
  const range = /bytes=(\d*)-(\d*)/.exec(req.headers.range ?? "");
  const headers = { "Content-Type": type, "Accept-Ranges": "bytes", "Cache-Control": "private, max-age=3600" };
  if (range) {
    const start = range[1] ? +range[1] : 0, end = range[2] ? Math.min(+range[2], size - 1) : size - 1;
    res.writeHead(206, { ...headers, "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": end - start + 1 });
    createReadStream(file, { start, end }).pipe(res);
  } else {
    res.writeHead(200, { ...headers, "Content-Length": size });
    createReadStream(file).pipe(res);
  }
}

/** Middleware (req, res, next) cho các đường dẫn /materials/* */
export function materialsHandler(root) {
  let cache = null, at = 0;
  const get = () => (Date.now() - at > 10_000 ? ((at = Date.now()), (cache = scanMaterials(root))) : cache);
  return (req, res, next) => {
    const url = decodeURIComponent((req.url ?? "").split("?")[0]);
    if (!url.startsWith("/materials/")) return next();
    const m = get();
    if (url === "/materials/manifest.json") {
      const body = JSON.stringify({
        books: Object.fromEntries(Object.keys(m.books).map(n => [n, `/materials/book/${n}.pdf`])),
        audio: Object.fromEntries(Object.keys(m.audio).map(id => [id, `/materials/audio/${id}${extname(m.audio[id])}`])),
      });
      res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      return res.end(body);
    }
    let hit = /^\/materials\/book\/(\d+)\.pdf$/.exec(url);
    if (hit && m.books[hit[1]]) return sendFile(req, res, m.books[hit[1]]);
    hit = /^\/materials\/audio\/([\w-]+)\.\w+$/.exec(url);
    if (hit && m.audio[hit[1]]) return sendFile(req, res, m.audio[hit[1]]);
    res.writeHead(404); res.end("Not found");
  };
}
