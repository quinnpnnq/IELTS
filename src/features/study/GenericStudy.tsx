// Các việc không gắn bài Cambridge: ngữ pháp, phát âm, sửa lỗi, nghe sâu/chép chính tả, ôn Reading, thi thử.
import { useState } from "react";
import { ExternalLink, Timer } from "lucide-react";
import { Card, CardTitle, Chip, Tag } from "../../components/ui";
import { FoxBadge, type FoxMood } from "../../components/Art";
import { MaterialViewer } from "../../components/MaterialViewer";
import { RESOURCES, SKILL } from "../../domain/skills";
import { LESSONS, lessonRef } from "../../domain/lessons";
import { dayOfTask, getDay } from "../../domain/plan";
import { overall } from "../../domain/scoring";
import { fmtTime, today } from "../../lib/date";
import { beep, useCountdown } from "../../lib/hooks";
import { useStore } from "../../store/store";
import { toast } from "../../store/toast";
import type { SkillKey, Task } from "../../domain/types";
import { TaskBanner } from "./TaskBanner";

const HELP: Partial<Record<SkillKey, { text: string; link?: number }>> = {
  G: { text: "Học lý thuyết (Grammar in Use / LearnEnglish), làm bài tập rồi tự chấm. Ghi lỗi hay sai vào Sổ lỗi.", link: 1 },
  P: { text: "Nghe 1 câu mẫu → dừng → nhại lại đúng nhịp và ngữ điệu (shadowing). Ghi âm lần cuối để so sánh.", link: 2 },
  E: { text: "Đọc lại bài vừa làm, ghi mỗi lỗi một dòng: câu sai → cách đúng. Ghi lỗi đầu tiên là nhiệm vụ tự hoàn thành." },
  T: { text: "Làm như thi thật: không dừng, không tra. Chấm bằng đáp án cuối sách, quy đổi band rồi nhập điểm bên dưới." },
};
const MOOD: Partial<Record<SkillKey, FoxMood>> = { G: "reading", P: "celebrate", E: "writing", T: "writing", R: "reading", L: "watering" };

export function GenericStudy({ task }: { task: Task }) {
  const s = useStore();
  const W = getDay(dayOfTask(task.id)).W;
  const timer = useCountdown(task.m * 60, () => { beep(); s.complete(task.id); });
  const help = task.mode === "deep" ? { text: "Mở Transcript, nghe từng câu, dừng và nhại lại. Gạch chân chỗ nghe chưa ra, nghe lại tới khi nghe rõ." }
    : task.mode === "dictation" ? { text: "Nghe 2–3 phút, mỗi câu dừng lại viết nguyên văn. Sau đó so với Transcript, gạch chỗ sai." }
    : task.mode === "review" ? { text: "Đọc lại 2 bài Reading của tuần, gạch thêm từ/cụm hay và chép vào thẻ ở trang làm bài." }
    : HELP[task.k] ?? { text: "" };
  const reviewIds = task.mode === "review" ? W.R : [];
  const [rv, setRv] = useState(reviewIds[0]);

  return (
    <div className="page-enter">
      <TaskBanner task={task} hint="Hết giờ là tự hoàn thành" />
      <Card stack className="mb-8 flex flex-wrap items-center gap-6">
        <FoxBadge mood={MOOD[task.k] ?? "reading"} size={110} />
        <div className="flex-1 min-w-[240px]">
          <div className="flex items-center gap-2"><Tag k={task.k} /><span className="script !text-[20px]">{task.m} min</span></div>
          <h1 className="font-display italic font-semibold text-[30px] leading-tight text-title mt-1 mb-2">{task.t}</h1>
          <p className="m-0">{help.text}</p>
          {"link" in help && help.link != null && <a className="btn btn-sm mt-3" href={RESOURCES[help.link].url} target="_blank" rel="noopener"><ExternalLink size={14} />{RESOURCES[help.link].name}</a>}
        </div>
        <div className="flex flex-col items-center gap-2">
          <span className="timer">{fmtTime(timer.left)}</span>
          <div className="flex gap-2">
            <button className="btn btn-primary btn-sm" onClick={() => (timer.running ? timer.stop() : timer.start())}><Timer size={15} />{timer.running ? "Tạm dừng" : `Bắt đầu ${task.m}'`}</button>
            <button className="btn btn-sm" onClick={() => { timer.stop(); s.complete(task.id); }}>{s.done[task.id] ? "✓ Đã xong" : "Xong sớm"}</button>
          </div>
        </div>
      </Card>

      {task.k === "E" && <ErrorForm onAdded={() => s.complete(task.id)} />}
      {task.k === "T" && <MockForm onSaved={() => getDay(dayOfTask(task.id)).tasks.filter(t => t.k === "T").forEach(t => s.complete(t.id, true))} />}

      {task.ref && (task.mode === "deep" || task.mode === "dictation") && (
        <div className="grid xl:grid-cols-[minmax(0,1.4fr)_minmax(300px,1fr)] gap-6 items-start">
          <Card className="!p-4"><MaterialViewer lessonId={task.ref} audio views={["script", "question"]} initial="script" /></Card>
          <Card>
            <CardTitle>{task.mode === "dictation" ? "Chép chính tả" : "Ghi chú khi nghe"}</CardTitle>
            <p className="muted text-sm">{lessonRef(task.ref)}: {LESSONS[task.ref].title}</p>
            <textarea className="field paper-lines !min-h-[300px] mt-2" placeholder="Viết lại những gì nghe được…"
              value={s.dictation[task.id] ?? ""} onChange={e => s.setDictation(task.id, e.target.value)} />
          </Card>
        </div>
      )}

      {reviewIds.length > 0 && rv && (
        <Card className="!p-4">
          <div className="flex flex-wrap gap-2 mb-3">{reviewIds.map(id => <button key={id} className={`btn btn-sm ${id === rv ? "btn-primary" : ""}`} onClick={() => setRv(id)}>{LESSONS[id].title}</button>)}</div>
          <MaterialViewer key={rv} lessonId={rv} />
        </Card>
      )}
    </div>
  );
}

function ErrorForm({ onAdded }: { onAdded: () => void }) {
  const s = useStore();
  const [k, setK] = useState<SkillKey>("W"), [wrong, setWrong] = useState(""), [right, setRight] = useState("");
  const todays = s.errors.filter(e => e.date === today() || e.id === s.errors.at(-1)?.id).slice(-8);
  return (
    <Card className="mb-6">
      <CardTitle>Ghi lỗi</CardTitle>
      <form className="flex flex-wrap gap-2 mt-3" onSubmit={e => {
        e.preventDefault(); if (!wrong.trim() || !right.trim()) return toast("Nhập cả lỗi sai và cách đúng");
        s.addError({ k, wrong: wrong.trim(), right: right.trim() }); setWrong(""); setRight(""); onAdded();
      }}>
        <select className="field" value={k} onChange={e => setK(e.target.value as SkillKey)}>{(["W", "S", "G", "L", "R", "V", "P"] as SkillKey[]).map(x => <option key={x} value={x}>{SKILL[x].label}</option>)}</select>
        <input className="field flex-1 min-w-[160px]" placeholder="Câu/từ sai" value={wrong} onChange={e => setWrong(e.target.value)} />
        <input className="field flex-1 min-w-[160px]" placeholder="Cách đúng" value={right} onChange={e => setRight(e.target.value)} />
        <button className="btn btn-primary">Ghi lỗi</button>
      </form>
      <ul className="mt-3">{todays.map(e => <li key={e.id} className="py-1.5"><Tag k={e.k} /> <s className="text-rose">{e.wrong}</s> → <b className="text-moss-deep">{e.right}</b></li>)}</ul>
    </Card>
  );
}

function MockForm({ onSaved }: { onSaved: () => void }) {
  const addScore = useStore(s => s.addScore);
  const [v, setV] = useState({ l: 4.5, r: 4.5, w: 4.5, s: 4.5 });
  const bands = Array.from({ length: 17 }, (_, i) => 1 + i * 0.5);
  return (
    <Card className="mb-6">
      <CardTitle>Nhập điểm thi thử</CardTitle>
      <div className="flex flex-wrap items-center gap-3 mt-3">
        {(["l", "r", "w", "s"] as const).map(k => (
          <label key={k} className="font-semibold">{k.toUpperCase()} <select className="field ml-1" value={v[k]} onChange={e => setV({ ...v, [k]: +e.target.value })}>
            {bands.map(b => <option key={b} value={b}>{b.toFixed(1)}</option>)}</select></label>
        ))}
        <Chip gold>Overall {overall(v.l, v.r, v.w, v.s)}</Chip>
        <button className="btn btn-primary" onClick={() => { addScore({ date: today(), ...v }); onSaved(); toast(`Đã lưu điểm – Overall ${overall(v.l, v.r, v.w, v.s)}`); }}>Lưu điểm & hoàn thành</button>
      </div>
      <p className="muted text-sm mt-2">Sách thi thử (Cam 16/19) chưa có trong thư mục Tài liệu. Có thể thêm ở trang Thư viện.</p>
    </Card>
  );
}
