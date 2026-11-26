// Tối ưu ảnh minh hoạ trong Style/ -> src/assets/art/*.webp (chạy lại khi đổi ảnh gốc: npm run images)
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
const SRC = "Style", OUT = "src/assets/art";
await mkdir(OUT, { recursive: true });
const jobs = [
  // [file gốc, tên xuất, chiều rộng, vùng cắt (tuỳ chọn)]
  ["Cáo Trắng Thư Thái Đọc Sách-1.png", "fox-reading", 960],
  ["Cáo trắng viết nhật ký bên bàn ấm áp-2.png", "fox-writing", 1100],
  ["Cáo con tưới mầm xanh dịu dàng-3.png", "fox-watering", 960],
  ["Cáo Trắng Mừng Thành Tích-4.png", "fox-celebrate", 960],
  ["Cáo trắng thư giãn trong khu vườn xanh-5.png", "fox-relax", 1100],
  ["Cáo con tưới mầm xanh dịu dàng-3.png", "fox-avatar", 192, { left: 400, top: 240, width: 440, height: 440 }],
  ["Cáo trắng thư giãn trong khu vườn xanh-5.png", "leaves-flowers", 640, { left: 0, top: 0, width: 960, height: 520 }],
  ["Cáo Trắng Thư Thái Đọc Sách-1.png", "leaves-branch", 520, { left: 0, top: 0, width: 520, height: 300 }],
  ["Cáo trắng thư giãn trong khu vườn xanh-5.png", "garden-bg", 1600],
];
for (const [file, name, width, crop] of jobs) {
  let img = sharp(`${SRC}/${file}`);
  if (crop) img = img.extract(crop);
  const info = await img.resize({ width, withoutEnlargement: true }).webp({ quality: name === "garden-bg" ? 60 : 82, effort: 6 }).toFile(`${OUT}/${name}.webp`);
  console.log(name, info.width + "x" + info.height, Math.round(info.size / 1024) + "KB");
}
