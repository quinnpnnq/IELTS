import { CheckCircle2, Mic, Square, Volume2 } from "lucide-react";
import { Card, CardTitle, Chip } from "../../components/ui";
import { HeroFox } from "../../components/Art";
import { MaterialViewer } from "../../components/MaterialViewer";
import { SPEAKING_HINTS, SPEAKING_TIPS } from "../../domain/content";
import { LESSONS, lessonRef, lessonsBy, weekOfLesson } from "../../domain/lessons";
import { fmtTime, today } from "../../lib/date";
import { beep, say, useCountdown, useRecorder } from "../../lib/hooks";
import { navigate } from "../../lib/router";
import { useCurrentWeek, useStore } from "../../store/store";
import { toast } from "../../store/toast";
import type { Task } from "../../domain/types";
import { TaskBanner } from "../study/TaskBanner";
import { useState } from "react";

const ALL = lessonsBy("S").sort((a, b) => (weekOfLesson(a.id) ?? 99) - (weekOfLesson(b.id) ?? 99));

export function SpeakingPage({ lessonId, task }: { lessonId?: string; task?: Task }) {
  const s = useStore();
  const week = useCurrentWeek();
  const id = lessonId ?? ALL.filter(x => (weekOfLesson(x.id) ?? 0) <= week).at(-1)?.id ?? ALL[0].id;
  const x = LESSONS[id], part = x.part as 1 | 2 | 3, hints = SPEAKING_HINTS[id];
  const markDone = () => { if (task) s.complete(task.id); else s.autoComplete(t => t.k === "S" && t.lesson === id); };
  const rec = useRecorder(markDone);
  const [phase, setPhase] = useState<"idle" | "prep" | "talk">("idle");
  const per = part === 2 ? 60 : part === 1 ? 30 : 60;
  const timer = useCountdown(per, () => {
    beep();
    if (part === 2 && phase === "prep") { setPhase("talk"); timer.start(120); } else setPhase("idle");
  });

  return (
    <div className="page-enter">
      {task && <TaskBanner task={task} hint="Ghi âm xong hoặc bấm Hoàn thành là tự tích" />}
      <section className="hero !min-h-[220px] mb-4">
        <div>
          <div className="script">the speaking nook</div>
          <h1 className="hero-title !text-[clamp(34px,4vw,56px)]">Góc luyện nói</h1>
          <p className="hero-sub">{SPEAKING_TIPS[part]}</p>
          <select className="field mt-4 max-w-full" value={id} onChange={e => navigate(`speaking/${e.target.value}`)} aria-label="Chọn đề Speaking">
            {ALL.map(l => <option key={l.id} value={l.id}>Tuần {weekOfLesson(l.id)} · {lessonRef(l.id)} · {l.title.replace(/^Part \d – /, "")}</option>)}
          </select>
        </div>
        <HeroFox mood="celebrate" />
      </section>

      <div className="grid xl:grid-cols-2 gap-6 items-start">
        <Card stack>
          <CardTitle icon={<Mic size={26} />}>{x.title.replace(/^Part \d – /, "")}</CardTitle>
          <div className="flex flex-wrap gap-2 mt-2"><Chip>{lessonRef(id)}</Chip><Chip gold>{x.topic}</Chip></div>
          {hints && (
            <div className="mt-4"><b>Câu hỏi gợi ý</b> <span className="muted text-sm">(tự soạn theo chủ đề, đề gốc ở bên cạnh)</span>
              <ol className="pl-5 mt-2 space-y-2">{hints.map(q => (
                <li key={q}>{q} <button className="btn btn-sm !min-h-7 !px-2 ml-1" onClick={() => say(q)} aria-label={`Nghe câu hỏi: ${q}`}><Volume2 size={14} /></button></li>))}</ol>
            </div>
          )}
          <div className="flex flex-wrap items-center gap-3 mt-5">
            <span className="timer">{fmtTime(timer.left)}</span>
            <button className="btn btn-primary" onClick={() => { setPhase(part === 2 ? "prep" : "talk"); timer.start(per); }}>
              {part === 2 ? "1 phút chuẩn bị → 2 phút nói" : `Bấm giờ mỗi câu (${per}s)`}</button>
            {phase !== "idle" && <Chip gold>{phase === "prep" ? "Đang chuẩn bị" : "Đang nói"}</Chip>}
          </div>
          {part === 2 && <textarea className="field paper-lines !min-h-[110px] mt-4" placeholder="Ghi chú từ khoá trong 1 phút…" />}
          <div className="flex flex-wrap items-center gap-3 mt-5 pt-4 border-t border-dashed border-sage">
            <button className={`btn ${rec.recording ? "btn-danger" : "btn-primary"}`} onClick={rec.toggle}>
              {rec.recording ? <><Square size={15} />Dừng ghi</> : <><Mic size={15} />Ghi âm</>}</button>
            {rec.url && <><audio controls src={rec.url} className="h-10" /><a className="btn btn-sm" href={rec.url} download={`speaking-${id}-${today()}.webm`}>Tải về</a></>}
            <button className="btn btn-soft ml-auto" onClick={() => { markDone(); if (!task) toast("Đã ghi nhận"); }}><CheckCircle2 size={16} />Hoàn thành</button>
          </div>
          <p className="muted text-sm mt-3">Nghe lại: có ngập ngừng lâu không? lặp từ không? phát âm âm cuối chưa? Ghi lỗi vào Sổ lỗi.</p>
        </Card>
        <Card className="!p-4"><MaterialViewer lessonId={id} height="62vh" /></Card>
      </div>
    </div>
  );
}
