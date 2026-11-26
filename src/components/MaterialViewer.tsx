// Xem đề trong sách (PDF, mở đúng trang) + file nghe. Tài liệu lấy từ thư mục "Tài liệu" hoặc file đã tải lên.
import { useState } from "react";
import { Headphones, Upload } from "lucide-react";
import { PdfPage } from "./PdfPage";
import { LESSONS, lessonRef } from "../domain/lessons";
import { pagesFor } from "../domain/pages";
import { audioKey, bookKey, fileStore } from "../lib/files";
import { resolveAudio, resolveBook, useResolved } from "../lib/materials";
import { toast } from "../store/toast";

type View = "question" | "script" | "key" | "sample";
const VIEW_LABEL: Record<View, string> = { question: "Đề bài", script: "Transcript", key: "Đáp án", sample: "Bài mẫu" };

export function MaterialViewer({ lessonId, audio, views = ["question"], initial = "question", height }:
  { lessonId: string; audio?: boolean; views?: View[]; initial?: View; height?: string }) {
  const x = LESSONS[lessonId];
  const pages = pagesFor(x.book, x.test, x.skill, x.part);
  const avail = views.filter(v => pages[v]);
  const [view, setView] = useState<View>(avail.includes(initial) ? initial : avail[0] ?? "question");
  const [bookUrl, reloadBook] = useResolved(() => resolveBook(x.book), [x.book]);
  const page = pages[view] ?? 1;

  return (
    <div className="flex flex-col gap-3">
      {audio && <AudioPlayer lessonId={lessonId} />}
      {bookUrl === undefined ? <div className="muted">Đang mở sách…</div> : bookUrl ? (
        <>
          {avail.length > 1 && (
            <div className="flex flex-wrap items-center gap-2">
              {avail.map(v => (
                <button key={v} className={`btn btn-sm ${v === view ? "btn-primary" : ""}`} onClick={() => setView(v)} aria-pressed={v === view}>
                  {VIEW_LABEL[v]} · tr. {pages[v]}
                </button>
              ))}
            </div>
          )}
          <PdfPage url={bookUrl} page={page} height={height} title={`${lessonRef(lessonId)} – ${VIEW_LABEL[view]} (Cam ${x.book}, trang ${page})`} />
        </>
      ) : (
        <Missing label={`sách Cambridge ${x.book} (PDF)`} accept="application/pdf"
          onPick={async f => { await fileStore.put(bookKey(x.book), f); toast(`Đã lưu sách Cam ${x.book}`); reloadBook(); }} />
      )}
    </div>
  );
}

export function AudioPlayer({ lessonId }: { lessonId: string }) {
  const [url, reload] = useResolved(() => resolveAudio(lessonId), [lessonId]);
  const [rate, setRate] = useState(1);
  if (url === undefined) return <div className="muted">Đang tìm file nghe…</div>;
  if (!url) return <Missing label={`file nghe ${lessonRef(lessonId)}`} accept="audio/*"
    onPick={async f => { await fileStore.put(audioKey(lessonId), f); toast("Đã lưu file nghe"); reload(); }} />;
  return (
    <div className="flex flex-wrap items-center gap-3 p-3 rounded-[20px] bg-mint/80 border border-sage/50">
      <Headphones size={22} className="text-moss-deep" />
      <audio controls preload="metadata" src={url} className="flex-1 min-w-[220px] h-10"
        ref={a => { if (a) a.playbackRate = rate; }} />
      <label className="text-sm font-semibold flex items-center gap-2">Tốc độ
        <select className="field !min-h-0 !py-1" value={rate} onChange={e => setRate(+e.target.value)}>
          {[0.75, 0.9, 1, 1.1].map(r => <option key={r} value={r}>{r}×</option>)}
        </select>
      </label>
    </div>
  );
}

function Missing({ label, accept, onPick }: { label: string; accept: string; onPick: (f: File) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-3 p-4 rounded-[20px] border-2 border-dashed border-sage bg-mint/40">
      <span>Chưa tìm thấy {label} trong thư mục <b>Tài liệu</b>.</span>
      <label className="btn btn-primary btn-sm"><Upload size={15} />Chọn file
        <input type="file" accept={accept} hidden onChange={e => e.target.files?.[0] && onPick(e.target.files[0])} /></label>
    </div>
  );
}
