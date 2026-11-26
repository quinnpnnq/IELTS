// Dựng nhiệm vụ từng ngày từ WEEKS. Thuần logic, không phụ thuộc giao diện.
import { PROFILE, VOCAB_TOPICS, WEEKS } from "./content";
import { LESSONS, lessonRef } from "./lessons";
import type { Day, Task, Week } from "./types";

export const TOTAL_DAYS = PROFILE.weeks * 7;

function lessonTask(id: string, m: number): Omit<Task, "id"> {
  const x = LESSONS[id];
  return { k: x.skill, m, lesson: id, t: `${x.title} — ${x.topic}` };
}

/** Bài nghe đại diện của tuần (để nghe sâu / chép chính tả) */
export function weekListening(W: Week): string | undefined {
  return W.L.find((x): x is string => !!x) ?? WEEKS.slice(0, W.w - 1).reverse().flatMap(w => w.L).find((x): x is string => !!x);
}

function listenTask(W: Week, i: number, m: number): Omit<Task, "id"> {
  const id = W.L[i];
  if (id) return lessonTask(id, m);
  const ref = weekListening(W);
  const deep = i === 1;
  return {
    k: "L", m, ref, mode: deep ? "deep" : "dictation",
    t: deep ? `Nghe sâu: nghe lại ${ref ? lessonRef(ref) : "bài tuần này"} từng câu với transcript, nhại theo`
            : `Chép chính tả 2–3 phút từ ${ref ? lessonRef(ref) : "bài nghe đã làm"}`,
  };
}
function writeTask(W: Week, i: number, m: number): Omit<Task, "id"> {
  const id = W.W[i];
  return id ? lessonTask(id, m) : { k: "W", m, mode: "rewrite", t: "Viết lại bài Writing gần nhất, sửa hết lỗi đã ghi trong Sổ lỗi" };
}

export function getDay(idx: number): Day {
  const week = Math.floor(idx / 7) + 1, d = idx % 7, W = WEEKS[week - 1];
  const topic = VOCAB_TOPICS[W.vocab].name;
  let name: string, note: string | undefined, tasks: Omit<Task, "id">[];
  switch (d) {
    case 0: name = "Ngày 1 · Listening"; tasks = [
      { k: "V", m: 10, t: `Ôn thẻ từ + học từ chủ đề "${topic}"` },
      listenTask(W, 0, 20), listenTask(W, 1, 20),
      { k: "G", m: 10, t: `Ngữ pháp (lý thuyết): ${W.grammar}` }]; break;
    case 1: name = "Ngày 2 · Reading"; tasks = [
      { k: "V", m: 10, t: "Ôn thẻ từ (gồm từ chép từ bài nghe hôm qua)" },
      lessonTask(W.R[0], 35),
      { k: "G", m: 15, t: `Ngữ pháp (bài tập): ${W.grammar}` }]; break;
    case 2: name = "Ngày 3 · Writing"; tasks = [
      { k: "V", m: 10, t: "Ôn thẻ từ, chọn 5 từ của tuần để dùng trong bài viết" },
      writeTask(W, 0, 40),
      { k: "E", m: 10, t: "Tự chấm bằng checklist, ghi lỗi vào Sổ lỗi" }]; break;
    case 3: name = "Ngày 4 · Speaking"; tasks = [
      { k: "V", m: 10, t: "Ôn thẻ từ" },
      lessonTask(W.S[0], 35),
      { k: "P", m: 15, t: `Phát âm: ${W.pron} (shadowing)` }]; break;
    case 4: name = "Ngày 5 · Listening + Reading"; tasks = [
      { k: "V", m: 10, t: "Ôn thẻ từ" }, listenTask(W, 2, 20), lessonTask(W.R[1], 30)]; break;
    case 5: name = "Ngày 6 · Writing + Speaking"; tasks = [writeTask(W, 1, 30), lessonTask(W.S[1], 30)]; break;
    default:
      if (W.test?.kind === "mini") {
        name = "Ngày 7 · Mini test"; tasks = [
          { k: "T", m: 30, t: `Mini test Listening: ${W.test.ref} – cả 4 part, không dừng băng` },
          { k: "T", m: 30, t: `Mini test Reading: ${W.test.ref} – Passage 1 (20 phút) + chấm` }];
      } else if (W.test) {
        name = "Ngày 7 · Thi thử full"; note = "Ngày thi thử cần ~3 giờ. Có thể làm L+R hôm nay, W+S hôm sau.";
        tasks = [
          { k: "T", m: 30, t: `THI THỬ Listening – ${W.test.ref}` },
          { k: "T", m: 60, t: `THI THỬ Reading – ${W.test.ref} (60 phút, 3 passage)` },
          { k: "T", m: 60, t: `THI THỬ Writing – ${W.test.ref} (Task 1: 20', Task 2: 40')` },
          { k: "T", m: 15, t: `THI THỬ Speaking – ${W.test.ref}, ghi âm` }];
      } else {
        name = "Ngày 7 · Ôn tập tuần"; tasks = [
          { k: "V", m: 20, t: `Ôn toàn bộ thẻ đến hạn + tự kiểm tra từ chủ đề "${topic}"` },
          { k: "E", m: 15, t: "Đọc lại Sổ lỗi tuần này, viết 5 câu đúng thay cho 5 lỗi" },
          { k: "R", m: 25, mode: "review", t: "Đọc lại 2 bài Reading của tuần, gạch thêm từ/cụm hay" }];
      }
  }
  return { idx, week, d, W, name, note, tasks: tasks.map((t, i) => ({ ...t, id: `${idx}-${i}` })) };
}

export function findTask(id: string): Task | null {
  const idx = Number(id.split("-")[0]);
  if (!Number.isInteger(idx) || idx < 0 || idx >= TOTAL_DAYS) return null;
  return getDay(idx).tasks.find(t => t.id === id) ?? null;
}
export const dayOfTask = (id: string) => Number(id.split("-")[0]);

export interface DayProgress { n: number; total: number; mDone: number; mTotal: number; ratio: number }
export function dayProgress(idx: number, done: Record<string, boolean>): DayProgress {
  const tasks = getDay(idx).tasks, fin = tasks.filter(t => done[t.id]);
  const mTotal = tasks.reduce((a, t) => a + t.m, 0), mDone = fin.reduce((a, t) => a + t.m, 0);
  return { n: fin.length, total: tasks.length, mDone, mTotal, ratio: mTotal ? mDone / mTotal : 0 };
}
