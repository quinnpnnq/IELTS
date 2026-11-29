// Vẽ đúng trang PDF cần xem bằng pdf.js (tải theo từng đoạn nhờ HTTP Range, không tải cả cuốn sách).
// Một cuốn có thể gồm nhiều file (kho mây tách PDF > 50 MB): số trang luôn theo cuốn gốc.
// pdf.js được nạp lười (lazy) nên không làm nặng trang chủ.
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ExternalLink, ZoomIn, ZoomOut } from "lucide-react";
import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist";
import type { BookSource } from "../lib/materials";

const docs = new Map<string, Promise<PDFDocumentProxy>>();
function loadDoc(url: string) {
  if (!docs.has(url)) docs.set(url, (async () => {
    const [pdfjs, worker] = await Promise.all([import("pdfjs-dist"), import("pdfjs-dist/build/pdf.worker.min.mjs?url")]);
    pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
    return pdfjs.getDocument({ url, disableAutoFetch: true, rangeChunkSize: 1 << 18 }).promise;
  })().catch(e => { docs.delete(url); throw e; }));
  return docs.get(url)!;
}

export function PdfPage({ source, page, title, height = "78vh" }: { source: BookSource; page: number; title: string; height?: string }) {
  const [p, setP] = useState(page);
  const [zoom, setZoom] = useState(1);
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(true);
  const box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => setP(page), [page]);

  // phần (file) chứa trang p và số trang trong file đó
  const part = source.parts.find(pt => p >= pt.first && p <= pt.last) ?? source.parts[0];
  const local = p - part.first + 1;
  const lastKnown = source.parts.at(-1)!.last;
  const total = Number.isFinite(lastKnown) ? lastKnown : doc ? part.first - 1 + doc.numPages : null;

  useEffect(() => {
    let ok = true; setDoc(null); setErr(null);
    loadDoc(part.url).then(d => ok && setDoc(d)).catch(e => ok && setErr(String(e?.message ?? e)));
    return () => { ok = false; };
  }, [part.url]);

  useEffect(() => {
    if (!doc || !canvas.current || !box.current) return;
    let task: RenderTask | null = null, alive = true;
    const draw = async () => {
      setBusy(true);
      const pg = await doc.getPage(Math.min(Math.max(1, local), doc.numPages));
      if (!alive || !canvas.current || !box.current) return;
      const base = pg.getViewport({ scale: 1 });
      const fit = (box.current.clientWidth - 2) / base.width;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const vp = pg.getViewport({ scale: fit * zoom * dpr });
      const c = canvas.current;
      c.width = Math.floor(vp.width); c.height = Math.floor(vp.height);
      c.style.width = `${Math.floor(vp.width / dpr)}px`; c.style.height = `${Math.floor(vp.height / dpr)}px`;
      task?.cancel();
      task = pg.render({ canvasContext: c.getContext("2d")!, viewport: vp, canvas: c });
      try { await task.promise; } catch { /* bị huỷ khi đổi trang */ }
      if (alive) setBusy(false);
    };
    draw();
    const ro = new ResizeObserver(() => draw());
    ro.observe(box.current);
    return () => { alive = false; task?.cancel(); ro.disconnect(); };
  }, [doc, local, zoom]);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <button className="btn btn-sm !px-3" onClick={() => setP(x => Math.max(1, x - 1))} aria-label="Trang trước"><ChevronLeft size={16} /></button>
        <span className="chip">Trang {p}{total ? ` / ${total}` : ""}</span>
        <button className="btn btn-sm !px-3" onClick={() => setP(x => (total ? Math.min(total, x + 1) : x + 1))} aria-label="Trang sau"><ChevronRight size={16} /></button>
        {p !== page && <button className="btn btn-sm btn-soft" onClick={() => setP(page)}>Về trang đề</button>}
        <span className="ml-auto flex gap-2">
          <button className="btn btn-sm !px-3" onClick={() => setZoom(z => Math.max(0.6, +(z - 0.2).toFixed(1)))} aria-label="Thu nhỏ"><ZoomOut size={16} /></button>
          <button className="btn btn-sm !px-3" onClick={() => setZoom(z => Math.min(2.4, +(z + 0.2).toFixed(1)))} aria-label="Phóng to"><ZoomIn size={16} /></button>
          <a className="btn btn-sm" href={`${part.url}#page=${local}`} target="_blank" rel="noopener"><ExternalLink size={15} />Tab mới</a>
        </span>
      </div>
      <div ref={box} className="relative overflow-auto rounded-[18px] border border-sage/70 bg-white" style={{ height }} aria-label={title} role="img">
        {err ? <div className="p-6 text-rose">Không mở được PDF: {err}</div> : <canvas ref={canvas} className="block mx-auto" />}
        {busy && !err && <div className="absolute inset-0 grid place-items-center bg-paper/60 text-ink-soft font-semibold">Đang mở trang {p}…</div>}
      </div>
    </div>
  );
}
