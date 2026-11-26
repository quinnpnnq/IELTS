import { useState } from "react";
import { NotebookPen, Save, Timer } from "lucide-react";
import { Card, CardTitle, Chip } from "../../components/ui";
import { HeroFox } from "../../components/Art";
import { MaterialViewer } from "../../components/MaterialViewer";
import { ALREADY_DONE, WRITING_CHECKLIST } from "../../domain/content";
import { LESSONS, lessonRef, lessonsBy, weekOfLesson } from "../../domain/lessons";
import { dayOfTask, getDay } from "../../domain/plan";
import { fmtTime } from "../../lib/date";
import { beep, useCountdown } from "../../lib/hooks";
import { navigate } from "../../lib/router";
import { useCurrentWeek, useStore } from "../../store/store";
import { toast } from "../../store/toast";
import type { Task } from "../../domain/types";
import { TaskBanner } from "../study/TaskBanner";

const PENDING = lessonsBy("W").filter(x => !ALREADY_DONE.includes(x.id)).sort((a, b) => (weekOfLesson(a.id) ?? 99) - (weekOfLesson(b.id) ?? 99));
const countWords = (t: string) => (t.match(/\b[\w'’-]+\b/g) ?? []).length;

export function WritingPage({ lessonId, task }: { lessonId?: string; task?: Task }) {
  const s = useStore();
  const week = useCurrentWeek();
  const lastEssay = s.essays.at(-1);
  const id = lessonId ?? (task?.mode === "rewrite" ? lastEssay?.promptId : undefined)
    ?? PENDING.filter(x => (weekOfLesson(x.id) ?? 0) <= week).at(-1)?.id ?? PENDING[0].id;
  const P = LESSONS[id], taskNo = P.part as 1 | 2, min = taskNo === 1 ? 150 : 250, secs = taskNo === 1 ? 1200 : 2400;
  const text = s.drafts[id] ?? (task?.mode === "rewrite" && lastEssay?.promptId === id ? lastEssay.text : "");
  const [checks, setChecks] = useState<Set<number>>(new Set());
  const timer = useCountdown(secs, () => { beep(); toast("Hết giờ! Dừng bút và tự chấm."); });
  const n = countWords(text);

  const saveEssay = () => {
    if (!text.trim()) return toast("Bài viết đang trống");
    s.saveEssay({ promptId: id, text, words: n, checks: checks.size });
    timer.stop();
    if (task) s.complete(task.id); else s.autoComplete(t => t.k === "W" && (!t.lesson || t.lesson === id));
    if (checks.size) { // đã tự chấm -> xong luôn ô "Tự chấm" cùng ngày
      const di = task ? dayOfTask(task.id) : null;
      if (di != null) getDay(di).tasks.filter(t => t.k === "E").forEach(t => s.complete(t.id, true));
      else s.autoComplete(t => t.k === "E");
    }
    setChecks(new Set());
    if (!task) toast("Đã lưu bài viết");
  };

  return (
    <div className="page-enter">
      {task && <TaskBanner task={task} hint="Lưu bài là tự hoàn thành" />}
      <section className="hero !min-h-[220px] mb-4">
        <div>
          <div className="script">the writing desk</div>
          <h1 className="hero-title !text-[clamp(34px,4vw,56px)]">Bàn viết của cáo</h1>
          <p className="hero-sub">{task?.mode === "rewrite" ? "Viết lại bài gần nhất, sửa hết lỗi đã ghi ♡" : "Đề trong sách bên trái, trang viết bên phải ♡"}</p>
          <select className="field mt-4 max-w-full" value={id} onChange={e => navigate(`writing/${e.target.value}`)} aria-label="Chọn đề Writing">
            {PENDING.map(x => <option key={x.id} value={x.id}>Tuần {weekOfLesson(x.id)} · {lessonRef(x.id)} · {x.qtypes}{s.essays.some(e => e.promptId === x.id) ? " ✓" : ""}</option>)}
          </select>
        </div>
        <HeroFox mood="writing" className="!aspect-[1.5]" />
      </section>

      <div className="grid xl:grid-cols-2 gap-6 items-start">
        <Card className="!p-4">
          <div className="flex flex-wrap gap-2 mb-3"><Chip>{lessonRef(id)}</Chip><Chip gold>{P.qtypes}</Chip></div>
          <p className="font-semibold mt-0">{P.topic}</p>
          <MaterialViewer lessonId={id} views={["question", "sample"]} height="64vh" />
        </Card>
        <Card stack>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle icon={<NotebookPen size={26} />}>Trang viết</CardTitle>
            <div className="flex items-center gap-2"><span className="timer !text-[26px]">{fmtTime(timer.left)}</span>
              <button className="btn btn-sm" onClick={() => (timer.running ? timer.stop() : timer.start())}><Timer size={14} />{timer.running ? "Dừng" : `${secs / 60} phút`}</button></div>
          </div>
          <textarea className="field paper-lines mt-3" placeholder="Viết bài ở đây…" value={text} onChange={e => s.setDraft(id, e.target.value)} aria-label="Bài viết" />
          <div className="flex justify-between items-center mt-2">
            <span className={n >= min ? "text-moss-deep font-bold" : "text-rose font-bold"}>{n} từ {n >= min ? "✓" : `(thiếu ${min - n})`}</span>
            <button className="btn btn-primary" onClick={saveEssay}><Save size={16} />Lưu bài</button>
          </div>
          <details className="leafy mt-4" open>
            <summary>Tự chấm (checklist Task {taskNo}) · {checks.size}/{WRITING_CHECKLIST[taskNo].length}</summary>
            {WRITING_CHECKLIST[taskNo].map((c, i) => (
              <label key={i} className="flex gap-3 py-1.5 cursor-pointer"><input type="checkbox" className="check !w-5 !h-5 mt-0.5" checked={checks.has(i)}
                onChange={e => setChecks(prev => { const x = new Set(prev); if (e.target.checked) x.add(i); else x.delete(i); return x; })} />{c}</label>
            ))}
          </details>
        </Card>
      </div>

      <Card className="mt-8">
        <CardTitle>Bài đã lưu ({s.essays.length})</CardTitle>
        <p className="muted text-sm">Đã làm trước khi dùng app: {ALREADY_DONE.map(lessonRef).join(", ")}.</p>
        {s.essays.slice().reverse().map(e => (
          <details key={e.id} className="leafy border-b border-dashed border-sage/50 py-1">
            <summary>{e.date} · {LESSONS[e.promptId] ? lessonRef(e.promptId) : "Đề cũ"} · {e.words} từ · checklist {e.checks}</summary>
            <div className="whitespace-pre-wrap my-2">{e.text}</div>
            <button className="btn btn-sm btn-danger" onClick={() => confirm("Xoá bài này?") && s.removeEssay(e.id)}>Xoá</button>
          </details>
        ))}
      </Card>
    </div>
  );
}
