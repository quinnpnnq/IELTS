// Đẩy sách + file nghe trong thư mục "Tài liệu" lên kho riêng trên Supabase (nhanh hơn làm trong trình duyệt).
//   node scripts/upload-materials.mjs
// Đăng nhập bằng tài khoản của bạn (gõ email + mật khẩu khi được hỏi). Dùng khoá công khai trong .env.local,
// quyền ghi được kiểm soát bởi RLS: chỉ ghi được vào thư mục của chính bạn.
// Định dạng kho giống hệt nút "Đẩy tài liệu" trong app (src/lib/cloudUpload.ts).
import { readFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { createClient } from "@supabase/supabase-js";
import { PDFDocument } from "pdf-lib";
import { scanMaterials } from "../server/materials.mjs";

const BUCKET = "materials", MAX = 45 * 1024 * 1024, PARALLEL = 4;
const mb = b => (b / 1048576).toFixed(1) + " MB";

// ---- cấu hình ----
const env = Object.fromEntries(readFileSync(".env.local", "utf8").split(/\r?\n/).filter(l => /^\w+=/.test(l)).map(l => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).trim()]));
if (!env.VITE_SUPABASE_URL || !env.VITE_SUPABASE_ANON_KEY) { console.error("Thiếu VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY trong .env.local"); process.exit(1); }
const sb = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY, { auth: { persistSession: false } });

// ---- hỏi email / mật khẩu (mật khẩu không hiện ra màn hình) ----
function ask(q, hidden = false) {
  return new Promise(res => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    if (hidden) rl._writeToOutput = s => rl.output.write(s.includes(q) ? s : "");
    rl.question(q, a => { rl.close(); if (hidden) process.stdout.write("\n"); res(a.trim()); });
  });
}
const email = await ask("Email tài khoản Khu Vườn IELTS: ");
const password = await ask("Mật khẩu: ", true);
const { data: auth, error: authErr } = await sb.auth.signInWithPassword({ email, password });
if (authErr) { console.error("Đăng nhập thất bại:", authErr.message); process.exit(1); }
const uid = auth.user.id;
console.log(`✓ Đã đăng nhập ${email}\n`);

// ---- chuẩn bị danh sách file ----
const { books, audio } = scanMaterials(process.cwd());
const existing = new Map();
for (const dir of ["books", "audio"]) {
  const { data, error } = await sb.storage.from(BUCKET).list(`${uid}/${dir}`, { limit: 1000 });
  if (error) { console.error(`Không đọc được kho (${error.message}). Đã chạy supabase/schema.sql chưa?`); process.exit(1); }
  for (const f of data ?? []) existing.set(`${uid}/${dir}/${f.name}`, Number(f.metadata?.size ?? -1));
}

function ranges(pages, bytes) {
  if (bytes <= MAX) return [[1, pages]];
  const parts = Math.ceil(bytes / (MAX * 0.9)), per = Math.ceil(pages / parts), out = [];
  for (let a = 1; a <= pages; a += per) out.push([a, Math.min(pages, a + per - 1)]);
  return out;
}
async function split(buf) {
  const src = await PDFDocument.load(buf, { ignoreEncryption: true }), n = src.getPageCount();
  if (buf.byteLength <= MAX) return [{ bytes: buf, first: 1, last: n }];
  const out = [];
  const make = async (a, b) => {
    const doc = await PDFDocument.create();
    (await doc.copyPages(src, Array.from({ length: b - a + 1 }, (_, i) => a - 1 + i))).forEach(p => doc.addPage(p));
    const bytes = await doc.save({ useObjectStreams: true });
    if (bytes.byteLength > MAX && b > a) { const m = Math.floor((a + b) / 2); await make(a, m); await make(m + 1, b); }
    else out.push({ bytes, first: a, last: b });
  };
  for (const [a, b] of ranges(n, buf.byteLength)) await make(a, b);
  return out;
}

const man = { version: 1, updatedAt: new Date().toISOString(), books: {}, audio: {} };
const jobs = []; // { path, bytes, type, label }
for (const [n, file] of Object.entries(books)) {
  process.stdout.write(`Đang đọc và tách sách Cam ${n}… `);
  const parts = await split(readFileSync(file));
  console.log(parts.map(p => `tr.${p.first}–${p.last} (${mb(p.bytes.byteLength)})`).join(", "));
  man.books[n] = parts.map((p, i) => {
    const path = `${uid}/books/cam${n}-p${i + 1}.pdf`;
    jobs.push({ path, bytes: p.bytes, type: "application/pdf", label: `Cam ${n} phần ${i + 1}` });
    return { path, first: p.first, last: p.last, size: p.bytes.byteLength };
  });
}
for (const [id, file] of Object.entries(audio)) {
  const bytes = readFileSync(file), path = `${uid}/audio/${id}.mp3`;
  jobs.push({ path, bytes, type: "audio/mpeg", label: id });
  man.audio[id] = { path, size: bytes.byteLength };
}

// ---- đẩy song song ----
const todo = jobs.filter(j => existing.get(j.path) !== j.bytes.byteLength);
const skip = jobs.length - todo.length, totalBytes = todo.reduce((a, j) => a + j.bytes.byteLength, 0);
console.log(`\n${jobs.length} file · ${skip} file đã có trên mây (bỏ qua) · cần đẩy ${todo.length} file, ${mb(totalBytes)}\n`);
let sent = 0, done = 0;
const t0 = Date.now();
async function upload(j) {
  for (let attempt = 1; ; attempt++) {
    const { error } = await sb.storage.from(BUCKET).upload(j.path, j.bytes, { upsert: true, contentType: j.type, cacheControl: "86400" });
    if (!error) break;
    if (attempt >= 3) throw new Error(`${j.label}: ${error.message}`);
    console.log(`  ↻ ${j.label} lỗi (${error.message}), thử lại lần ${attempt + 1}…`);
  }
  sent += j.bytes.byteLength; done++;
  const sec = (Date.now() - t0) / 1000;
  console.log(`  ✓ ${String(done).padStart(2)}/${todo.length} ${j.label.padEnd(14)} ${mb(j.bytes.byteLength).padStart(8)} · tổng ${mb(sent)}/${mb(totalBytes)} · ${(sent / 1048576 / sec).toFixed(1)} MB/s`);
}
const queue = [...todo].sort((a, b) => b.bytes.byteLength - a.bytes.byteLength); // file lớn đi trước
await Promise.all(Array.from({ length: PARALLEL }, async () => { while (queue.length) await upload(queue.shift()); }));

const { error: mErr } = await sb.storage.from(BUCKET).upload(`${uid}/manifest.json`, JSON.stringify(man, null, 1), { upsert: true, contentType: "application/json" });
if (mErr) { console.error("Không ghi được manifest:", mErr.message); process.exit(1); }
console.log(`\n✓ Xong sau ${Math.round((Date.now() - t0) / 1000)} giây. Bản web giờ mở được sách và file nghe sau khi đăng nhập.`);
await sb.auth.signOut();
process.exit(0);
