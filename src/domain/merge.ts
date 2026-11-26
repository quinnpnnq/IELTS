// Gộp dữ liệu học của 2 thiết bị khi cả hai cùng thay đổi (ví dụ học offline trên điện thoại).
// Nguyên tắc: không làm mất tiến độ. Việc đã xong ở máy nào cũng tính là xong; thẻ từ lấy bản ôn gần nhất;
// danh sách gộp theo id, trừ mục đã bị xoá (deleted).
import type { Card, ProgressData } from "./types";

const unionBy = <T extends { id: string }>(a: T[], b: T[], deleted: Set<string>) => {
  const m = new Map<string, T>();
  for (const x of [...b, ...a]) if (!deleted.has(x.id)) m.set(x.id, x); // a (máy này) ghi đè b
  return [...m.values()];
};
const orMap = (a: Record<string, boolean>, b: Record<string, boolean>) => {
  const out = { ...b };
  for (const [k, v] of Object.entries(a)) out[k] = v || !!b[k];
  return out;
};
const newerCard = (a?: Card, b?: Card) => (!a ? b! : !b ? a : a.due > b.due || (a.due === b.due && a.box >= b.box) ? a : b);

/** a = dữ liệu máy này, b = dữ liệu trên mây */
export function mergeData(a: ProgressData, b: ProgressData): ProgressData {
  const deleted = new Set([...(a.deleted ?? []), ...(b.deleted ?? [])]);
  const cards: Record<string, Card> = {};
  for (const id of new Set([...Object.keys(a.cards), ...Object.keys(b.cards)])) if (!deleted.has(id)) cards[id] = newerCard(a.cards[id], b.cards[id]);
  const lessonScores = { ...b.lessonScores };
  for (const [id, s] of Object.entries(a.lessonScores)) if (!lessonScores[id] || s.date >= lessonScores[id].date) lessonScores[id] = s;
  const starts = [a.startDate, b.startDate].filter((x): x is string => !!x).sort();
  return {
    startDate: starts[0] ?? null,
    done: orMap(a.done, b.done),
    activity: orMap(a.activity, b.activity),
    cards,
    custom: unionBy(a.custom, b.custom, deleted),
    newToday: a.newToday.date > b.newToday.date ? a.newToday : b.newToday.date > a.newToday.date ? b.newToday
      : { date: a.newToday.date, count: Math.max(a.newToday.count, b.newToday.count) },
    essays: unionBy(a.essays, b.essays, deleted),
    drafts: { ...b.drafts, ...a.drafts },
    scores: unionBy(a.scores, b.scores, deleted),
    errors: unionBy(a.errors, b.errors, deleted),
    lessonScores,
    answers: { ...b.answers, ...a.answers },
    dictation: { ...b.dictation, ...a.dictation },
    pages: { ...b.pages, ...a.pages },
    deleted: [...deleted],
  };
}
