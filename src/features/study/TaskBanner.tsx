import { ArrowLeft, Play } from "lucide-react";
import { Tag } from "../../components/ui";
import { dayOfTask, getDay } from "../../domain/plan";
import { LESSONS } from "../../domain/lessons";
import { href, navigate } from "../../lib/router";
import { useStore } from "../../store/store";
import type { Task } from "../../domain/types";

/** Thanh nhiệm vụ đang làm: quay lại, trạng thái, sang việc tiếp theo */
export function TaskBanner({ task, hint }: { task: Task; hint: string }) {
  const done = useStore(s => s.done);
  const isDone = !!done[task.id];
  const next = getDay(dayOfTask(task.id)).tasks.find(t => !done[t.id] && t.id !== task.id);
  return (
    <div className="card !py-3 !px-4 mb-6 flex flex-wrap items-center gap-3 !rounded-[22px] bg-gradient-to-r from-[#EEF5E2] to-[#FBF6EA]">
      <a className="btn btn-sm" href={href(`today/${dayOfTask(task.id)}`)}><ArrowLeft size={15} />Hôm nay</a>
      <span className="flex-1 min-w-[200px] text-[15px]"><Tag k={task.k} /> <b>Nhiệm vụ:</b> {task.lesson ? LESSONS[task.lesson].title : task.t}</span>
      <span className={`chip ${isDone ? "" : "gold"}`}>{isDone ? "✓ Đã hoàn thành" : hint}</span>
      {isDone && (next
        ? <button className="btn btn-sm btn-primary" onClick={() => navigate(`task/${next.id}`)}><Play size={14} fill="currentColor" />Việc tiếp theo</button>
        : <a className="btn btn-sm btn-primary" href={href("today")}>Xong cả ngày 🌿</a>)}
    </div>
  );
}
