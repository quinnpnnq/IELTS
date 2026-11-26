// Dev helper: render PDF pages to labelled contact sheets (to locate sections in scanned books)
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { createCanvas } from "@napi-rs/canvas";
import { readFile, mkdir } from "node:fs/promises";
import sharp from "sharp";
const [file, outDir, from = 1, to = 9999, cols = 6, w = 300] = process.argv.slice(2);
await mkdir(outDir, { recursive: true });
const doc = await getDocument({ data: new Uint8Array(await readFile(file)), verbosity: 0 }).promise;
const last = Math.min(+to, doc.numPages), per = cols * 3;
for (let start = +from; start <= last; start += per) {
  const tiles = [];
  for (let p = start; p < Math.min(start + per, last + 1); p++) {
    const page = await doc.getPage(p), vp0 = page.getViewport({ scale: 1 });
    const vp = page.getViewport({ scale: +w / vp0.width });
    const c = createCanvas(Math.round(vp.width), Math.round(vp.height));
    await page.render({ canvasContext: c.getContext("2d"), viewport: vp, canvas: c }).promise;
    const ctx = c.getContext("2d"); ctx.fillStyle = "#e00"; ctx.font = "bold 28px sans-serif"; ctx.fillText(String(p), 6, 30);
    tiles.push({ buf: await c.encode("png"), h: Math.round(vp.height) });
  }
  const H = Math.max(...tiles.map(t => t.h));
  const sheet = sharp({ create: { width: cols * +w, height: Math.ceil(tiles.length / cols) * H, channels: 3, background: "#fff" } })
    .composite(tiles.map((t, i) => ({ input: t.buf, left: (i % cols) * +w, top: Math.floor(i / cols) * H })));
  const name = `${outDir}/p${String(start).padStart(3, "0")}.jpg`;
  await sheet.jpeg({ quality: 70 }).toFile(name); console.log(name);
}
