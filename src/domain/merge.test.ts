import { describe, expect, it } from "vitest";
import { mergeData } from "./merge";
import type { ProgressData } from "./types";

const base = (): ProgressData => ({
  startDate: null, done: {}, activity: {}, cards: {}, custom: [], newToday: { date: "", count: 0 },
  essays: [], drafts: {}, scores: [], errors: [], lessonScores: {}, answers: {}, dictation: {}, pages: {}, deleted: [],
});

describe("gộp dữ liệu 2 thiết bị", () => {
  it("việc đã xong ở máy nào cũng giữ", () => {
    const a = { ...base(), done: { "0-0": true } }, b = { ...base(), done: { "0-1": true } };
    expect(mergeData(a, b).done).toEqual({ "0-0": true, "0-1": true });
  });
  it("thẻ từ lấy lần ôn gần nhất", () => {
    const a = { ...base(), cards: { w: { box: 2, due: "2026-12-01" } } }, b = { ...base(), cards: { w: { box: 3, due: "2026-12-05" } } };
    expect(mergeData(a, b).cards.w).toEqual({ box: 3, due: "2026-12-05" });
  });
  it("gộp bài viết theo id, không nhân đôi", () => {
    const e = (id: string) => ({ id, promptId: "17-3-W1", text: id, words: 1, date: "2026-11-26", checks: 0 });
    const r = mergeData({ ...base(), essays: [e("1"), e("2")] }, { ...base(), essays: [e("2"), e("3")] });
    expect(r.essays.map(x => x.id).sort()).toEqual(["1", "2", "3"]);
  });
  it("mục đã xoá ở 1 máy không sống lại", () => {
    const err = { id: "er-1", k: "W" as const, wrong: "a", right: "b", date: "2026-11-26" };
    const r = mergeData({ ...base(), deleted: ["er-1"] }, { ...base(), errors: [err] });
    expect(r.errors).toEqual([]);
  });
  it("ngày bắt đầu lấy ngày sớm hơn, điểm bài lấy lần làm mới hơn", () => {
    const r = mergeData(
      { ...base(), startDate: "2026-11-26", lessonScores: { x: { correct: 5, date: "2026-11-26" } } },
      { ...base(), startDate: "2026-11-25", lessonScores: { x: { correct: 8, date: "2026-11-28" } } });
    expect(r.startDate).toBe("2026-11-25");
    expect(r.lessonScores.x.correct).toBe(8);
  });
});
