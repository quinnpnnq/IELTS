// Server chạy app đã build (dist/) + tài liệu trong máy. Không cần thư viện ngoài.
//   node server.mjs            -> http://localhost:8765
import { createServer } from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { materialsHandler } from "./server/materials.mjs";

const ROOT = fileURLToPath(new URL(".", import.meta.url));
const DIST = join(ROOT, "dist");
const PORT = Number(process.env.PORT ?? 8765);
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml",
  ".webp": "image/webp", ".png": "image/png", ".woff2": "font/woff2", ".json": "application/json", ".ico": "image/x-icon" };

if (!existsSync(join(DIST, "index.html"))) { console.error("Chưa build. Chạy: npm run build"); process.exit(1); }
const materials = materialsHandler(ROOT);

createServer((req, res) => materials(req, res, () => {
  const path = decodeURIComponent((req.url ?? "/").split("?")[0]);
  let file = resolve(DIST, "." + normalize(path));
  // chặn thoát ra ngoài dist/, đường dẫn lạ thì trả về index.html
  if (!file.startsWith(DIST) || !existsSync(file) || statSync(file).isDirectory()) file = join(DIST, "index.html");
  const hashed = file.includes(`${join(DIST, "assets")}`);
  res.writeHead(200, { "Content-Type": TYPES[extname(file)] ?? "application/octet-stream", "Cache-Control": hashed ? "public, max-age=31536000, immutable" : "no-cache" });
  createReadStream(file).pipe(res);
})).on("error", e => {
  if (e.code === "EADDRINUSE") { console.log(`App đã đang chạy sẵn ở http://localhost:${PORT} – mở trình duyệt vào địa chỉ đó là dùng được.`); process.exit(0); }
  throw e;
}).listen(PORT, "127.0.0.1", () => console.log(`Khu vườn IELTS đang chạy: http://localhost:${PORT}  (Ctrl+C để tắt)`));
