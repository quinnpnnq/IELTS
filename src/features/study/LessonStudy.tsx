// Làm bài Listening / Reading: đề trong sách + file nghe + phiếu trả lời + chấm ✓/✗ theo đáp án cuối sách
import { useMemo, useState } from "react";
import { Check, NotebookPen, Plus, X } from "lucide-react";
import { Card, CardTitle, Chip } from "../../components/ui";
import { FoxBadge } from "../../components/Art";
import { MaterialViewer } from "../../components/MaterialViewer";
import { LESSONS, lessonRef, questionRange } from "../../domain/lessons";
import { pagesFor } from "../../domain/pages";
import { fmtTime } from "../../lib/date";
import { beep, useCountdown } from "../../lib/hooks";
import { useStore } from "../../store/store";
import { toast } from "../../store/toast";
import type { AnswerSheet, Task } from "../../domain/types";
import { TaskBanner } from "./TaskBanner";

export function LessonStudy({ lessonId, task }: { lessonId: string; task?: Task }) {
  const x = LESSONS[lessonId];
  const s = useStore();
  const [q0, q1] = questionRange(x);
  const qs = Array.from({ length: q1 - q0 + 1 }, (_, i) => q0 + i);
  const sheet: AnswerSheet = s.answers[x.id] ?? { a: {}, m: {}, stage: "do" };
  const put = (patch: Partial<AnswerSheet>) => s.setAnswers(x.id, { ...sheet, ...patch });
  const secs = x.skill === "R" ? 20 * 60 : 10 * 60;
  const timer = useCountdown(secs, () => { beep(); toast("Hết giờ! Nộp bài để chấm."); });
  const right = qs.filter(q => sheet.m[q] === 1).length, marked = qs.filter(q => sheet.m[q] != null).length;
  const [logWrong, setLogWrong] = useState(true);
  const [quick, setQuick] = useState("");
  const prev = s.lessonScores[x.id];
  const pg = pagesFor(x.book, x.test, x.skill, x.part);

  const finish = (correct: number, wrong: number[]) => {
    s.setLessonScore(x.id, correct);
    if (wrong.length && logWrong) s.addError({ k: x.skill, wrong: `${lessonRef(x.id)}: sai câu ${wrong.join(", ")}`, right: `Xem lại dạng: ${x.qtypes}` });
    if (task) s.complete(task.id); else s.autoComplete(t => t.lesson === x.id);
    if (!task) toast(`Đã lưu ${correct}/${x.total}`);
  };

  return (
    <div className="page-enter">
      {task && <TaskBanner task={task} hint="Lưu kết quả là tự hoàn thành" />}
      <Card stack className="mb-8 flex flex-wrap items-center gap-5">
        <FoxBadge mood={x.skill === "R" ? "reading" : "writing"} size={110} />
        <div className="flex-1 min-w-[240px]">
          <div className="script">{x.skill === "L" ? "listening" : "reading"} · {x.skill === "R" ? "20" : "10"} min</div>
          <h1 className="font-display italic font-semibold text-[34px] leading-tight text-title m-0">{x.title}</h1>
          <div className="flex flex-wrap gap-2 mt-2"><Chip>{lessonRef(x.id)}</Chip><Chip gold>{x.topic}</Chip></div>
          <div className="muted text-sm mt-2">Dạng câu hỏi: {x.qtypes}{prev && <> · <b className="text-ink">lần trước {prev.correct}/{x.total}</b></>}</div>
        </div>
      </Card>

      <div className="grid xl:grid-cols-[minmax(0,1.45fr)_minmax(320px,1fr)] gap-6 items-start">
        <Card className="!p-4">
          <MaterialViewer lessonId={x.id} audio={x.skill === "L"} views={["question", "script", "key"]} />
        </Card>

        <Card className="xl:sticky xl:top-6">
          {sheet.stage === "do" ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <CardTitle icon={<NotebookPen size={26} />}>Phiếu trả lời</CardTitle>
                <div className="flex items-center gap-2"><span className="timer !text-[26px]">{fmtTime(timer.left)}</span>
                  <button className="btn btn-sm" onClick={() => (timer.running ? timer.stop() : timer.start())}>{timer.running ? "Dừng" : `Bấm giờ ${secs / 60}'`}</button></div>
              </div>
              <p className="muted text-sm mt-2">{x.skill === "L" ? "Bấm play và nghe 1 lần như thi thật." : "Làm trong 20 phút, không tra từ."} Đáp án tự lưu khi gõ.</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-2 gap-2 mt-3">
                {qs.map(q => (
                  <label key={q} className="flex items-center gap-2">
                    <span className="w-8 h-8 grid place-items-center rounded-[10px_4px_10px_4px] bg-mint font-extrabold text-sm shrink-0">{q}</span>
                    <input className="field w-full !min-h-9 !py-1.5" value={sheet.a[q] ?? ""} autoComplete="off" spellCheck={false}
                      onChange={e => put({ a: { ...sheet.a, [q]: e.target.value } })} aria-label={`Câu ${q}`} />
                  </label>
                ))}
              </div>
              <button className="btn btn-primary mt-4 w-full" onClick={() => { timer.stop(); put({ stage: "grade" }); }}>Nộp bài & chấm ▶</button>
            </>
          ) : (
            <>
              <CardTitle icon={<Check size={26} />} count={`${right}/${x.total}`}>Chấm bài</CardTitle>
              <p className="muted text-sm mt-2">Bấm nút <b>Đáp án · tr. {pg.key}</b> bên trái, rồi chọn ✓ hoặc ✗ cho từng câu.</p>
              <div className="flex flex-col gap-1.5 mt-3">
                {qs.map(q => (
                  <div key={q} className={`grid grid-cols-[34px_1fr_auto_auto] gap-2 items-center px-2 py-1 rounded-xl border ${sheet.m[q] === 1 ? "bg-matcha/60 border-sage" : sheet.m[q] === 0 ? "bg-rose-soft border-[#E3B9AA]" : "border-transparent"}`}>
                    <b>{q}</b><span className="font-semibold break-words">{sheet.a[q] || "—"}</span>
                    <button className="btn btn-sm !px-3" onClick={() => put({ m: { ...sheet.m, [q]: 1 } })} aria-label={`Câu ${q} đúng`}><Check size={15} /></button>
                    <button className="btn btn-sm !px-3" onClick={() => put({ m: { ...sheet.m, [q]: 0 } })} aria-label={`Câu ${q} sai`}><X size={15} /></button>
                  </div>
                ))}
              </div>
              <label className="flex items-center gap-2 mt-3 text-sm"><input type="checkbox" className="check !w-5 !h-5" checked={logWrong} onChange={e => setLogWrong(e.target.checked)} />Ghi câu sai vào Sổ lỗi</label>
              <div className="flex gap-2 mt-3">
                <button className="btn btn-sm" onClick={() => put({ stage: "do" })}>Sửa đáp án</button>
                <button className="btn btn-primary flex-1" disabled={marked < x.total} onClick={() => finish(right, qs.filter(q => sheet.m[q] === 0))}>
                  {marked < x.total ? `Còn ${x.total - marked} câu chưa chấm` : "Lưu kết quả ✓"}</button>
              </div>
            </>
          )}
          <div className="flex flex-wrap items-center gap-2 mt-5 pt-4 border-t border-dashed border-sage text-sm">
            <span className="muted">Chấm nhanh:</span>
            <input type="number" min={0} max={x.total} className="field !min-h-9 w-20" value={quick} onChange={e => setQuick(e.target.value)} placeholder="số đúng" />
            <span className="muted">/ {x.total}</span>
            <button className="btn btn-sm" onClick={() => { const v = parseInt(quick, 10); if (v >= 0 && v <= x.total) finish(v, []); else toast(`Nhập số từ 0 đến ${x.total}`); }}>Lưu</button>
          </div>
          <AddWords lessonId={x.id} />
        </Card>
      </div>
    </div>
  );
}

export function AddWords({ lessonId }: { lessonId: string }) {
  const custom = useStore(s => s.custom);
  const words = useMemo(() => custom.filter(c => c.src === lessonId), [custom, lessonId]);
  const addWord = useStore(s => s.addWord);
  const [w, setW] = useState(""), [m, setM] = useState(""), [ex, setEx] = useState("");
  return (
    <details className="leafy mt-4">
      <summary><Plus size={16} />Chép từ mới từ bài này ({words.length})</summary>
      <form className="flex flex-col gap-2 mt-2" onSubmit={e => {
        e.preventDefault(); if (!w.trim() || !m.trim()) return toast("Nhập từ và nghĩa");
        addWord({ w: w.trim(), m: m.trim(), ex: ex.trim(), src: lessonId }); toast(`Đã thêm thẻ "${w.trim()}"`); setW(""); setM(""); setEx("");
      }}>
        <div className="flex gap-2"><input className="field flex-1" placeholder="Từ / cụm từ" value={w} onChange={e => setW(e.target.value)} />
          <input className="field flex-1" placeholder="Nghĩa" value={m} onChange={e => setM(e.target.value)} /></div>
        <div className="flex gap-2"><input className="field flex-1" placeholder="Câu trong bài (tuỳ chọn)" value={ex} onChange={e => setEx(e.target.value)} />
          <button className="btn btn-primary">Lưu thẻ</button></div>
      </form>
      {words.length > 0 && <div className="muted text-sm mt-2">{words.map(c => c.w).join(" · ")}</div>}
    </details>
  );
}
