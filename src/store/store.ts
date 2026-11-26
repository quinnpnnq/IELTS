// Trạng thái học tập (Zustand + lưu localStorage). Giữ khoá "ielts_app_v1" để không mất tiến độ bản cũ.
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { AnswerSheet, CustomWord, ErrorEntry, Essay, MockScore, ProgressData, SkillKey, Task } from "../domain/types";
import { TOTAL_DAYS, dayOfTask, dayProgress, findTask, getDay } from "../domain/plan";
import { review } from "../domain/vocab";
import { SKILL } from "../domain/skills";
import { addDays, diffDays, today, uid } from "../lib/date";
import { toast } from "./toast";

export type Data = ProgressData;
export const EMPTY: Data = {
  startDate: null, done: {}, activity: {}, cards: {}, custom: [], newToday: { date: "", count: 0 },
  essays: [], drafts: {}, scores: [], errors: [], lessonScores: {}, answers: {}, dictation: {}, pages: {}, deleted: [],
};
/** Lấy riêng phần dữ liệu (bỏ các hàm) để lưu / đồng bộ */
export const snapshot = (s: Data): Data => Object.fromEntries(Object.keys(EMPTY).map(k => [k, s[k as keyof Data]])) as unknown as Data;

interface Actions {
  start(date: string): void;
  setDone(id: string, v: boolean): void;
  /** Đánh dấu xong 1 nhiệm vụ (có thông báo) */
  complete(id: string, quiet?: boolean): void;
  /** Xong nhiệm vụ đang mở nếu khớp, nếu không thì các nhiệm vụ hôm nay khớp điều kiện */
  autoComplete(pred: (t: Task) => boolean, activeTaskId?: string | null): void;
  answerCard(cardId: string, remembered: boolean): void;
  addWord(w: Omit<CustomWord, "id">): void;
  removeWord(id: string): void;
  saveEssay(e: Omit<Essay, "id" | "date">): void;
  removeEssay(id: string): void;
  setDraft(promptId: string, text: string | null): void;
  setLessonScore(id: string, correct: number): void;
  setAnswers(id: string, sheet: AnswerSheet): void;
  setDictation(taskId: string, text: string): void;
  addError(e: Omit<ErrorEntry, "id" | "date">): void;
  removeError(id: string): void;
  addScore(s: Omit<MockScore, "id">): void;
  removeScore(id: string): void;
  replaceAll(d: Partial<Data>): void;
  reset(): void;
}
export type Store = Data & Actions;

// Bản cũ lưu object trần; bản mới lưu {state, version}. Đọc được cả hai.
const storage = createJSONStorage<Data>(() => ({
  getItem: k => {
    const raw = localStorage.getItem(k);
    if (!raw) return null;
    try { const v = JSON.parse(raw); return v && "state" in v ? raw : JSON.stringify({ state: v, version: 0 }); }
    catch { return null; }
  },
  setItem: (k, v) => localStorage.setItem(k, v),
  removeItem: k => localStorage.removeItem(k),
}));

export function planIndexToday(startDate: string | null) {
  return startDate ? Math.max(0, Math.min(TOTAL_DAYS - 1, diffDays(startDate, today()))) : 0;
}

export const useStore = create<Store>()(persist((set, get) => ({
  ...EMPTY,
  start: date => set({ startDate: date }),
  setDone: (id, v) => set(s => ({ done: { ...s.done, [id]: v }, activity: v ? { ...s.activity, [today()]: true } : s.activity })),
  complete: (id, quiet) => {
    const t = findTask(id); if (!t) return;
    const was = get().done[id];
    set(s => ({ done: { ...s.done, [id]: true }, activity: { ...s.activity, [today()]: true } }));
    if (!was && !quiet) {
      const di = dayOfTask(id), p = dayProgress(di, get().done);
      const label = di === planIndexToday(get().startDate) ? "hôm nay" : `ngày ${di + 1}`;
      toast(`Hoàn thành ${SKILL[t.k].label} ✓ · ${label} ${Math.round(p.ratio * 100)}%`);
    }
  },
  autoComplete: (pred, activeTaskId) => {
    const s = get(), act = activeTaskId ? findTask(activeTaskId) : null;
    if (act && pred(act)) return s.complete(act.id);
    if (!s.startDate) return;
    getDay(planIndexToday(s.startDate)).tasks.filter(t => !s.done[t.id] && pred(t)).forEach(t => s.complete(t.id));
  },
  answerCard: (cardId, remembered) => set(s => {
    const isNew = !s.cards[cardId], t = today();
    const nt = s.newToday.date === t ? s.newToday : { date: t, count: 0 };
    return {
      cards: { ...s.cards, [cardId]: review(s.cards[cardId], remembered, t) },
      newToday: isNew ? { date: t, count: nt.count + 1 } : nt,
      activity: { ...s.activity, [t]: true },
    };
  }),
  addWord: w => set(s => ({ custom: [...s.custom, { ...w, id: uid("c") }] })),
  removeWord: id => set(s => { const cards = { ...s.cards }; delete cards[id]; return { custom: s.custom.filter(c => c.id !== id), cards, deleted: [...s.deleted, id] }; }),
  saveEssay: e => set(s => {
    const drafts = { ...s.drafts }; delete drafts[e.promptId];
    return { essays: [...s.essays, { ...e, id: uid("e"), date: today() }], drafts, activity: { ...s.activity, [today()]: true } };
  }),
  removeEssay: id => set(s => ({ essays: s.essays.filter(e => e.id !== id), deleted: [...s.deleted, id] })),
  setDraft: (pid, text) => set(s => { const drafts = { ...s.drafts }; if (text == null) delete drafts[pid]; else drafts[pid] = text; return { drafts }; }),
  setLessonScore: (id, correct) => set(s => ({ lessonScores: { ...s.lessonScores, [id]: { correct, date: today() } } })),
  setAnswers: (id, sheet) => set(s => ({ answers: { ...s.answers, [id]: sheet } })),
  setDictation: (tid, text) => set(s => ({ dictation: { ...s.dictation, [tid]: text } })),
  addError: e => set(s => ({ errors: [...s.errors, { ...e, id: uid("er"), date: today() }] })),
  removeError: id => set(s => ({ errors: s.errors.filter(e => e.id !== id), deleted: [...s.deleted, id] })),
  addScore: sc => set(s => ({ scores: [...s.scores, { ...sc, id: uid("s") }] })),
  removeScore: id => set(s => ({ scores: s.scores.filter(e => e.id !== id), deleted: [...s.deleted, id] })),
  replaceAll: d => set({ ...EMPTY, ...d }),
  reset: () => set({ ...EMPTY }),
}), {
  name: "ielts_app_v1",
  version: 2,
  storage,
  partialize: s => snapshot(s),
  migrate: (old, version) => {
    const o = { ...EMPTY, ...(old as Record<string, unknown>) } as Data & Record<string, unknown>;
    if (version < 2) { // bản cũ lưu nháp dạng "draft-<id>" ngay trên gốc
      o.drafts = { ...o.drafts };
      for (const k of Object.keys(o)) if (k.startsWith("draft-")) { o.drafts[k.slice(6)] = String(o[k]); delete o[k]; }
      delete o.viewDay;
    }
    return o;
  },
}));

export const useCurrentWeek = () => useStore(s => Math.floor(planIndexToday(s.startDate) / 7) + 1);

export function streak(activity: Record<string, boolean>): number {
  let n = 0, d = today();
  if (!activity[d]) d = addDays(d, -1);
  while (activity[d]) { n++; d = addDays(d, -1); }
  return n;
}

export type { SkillKey };
