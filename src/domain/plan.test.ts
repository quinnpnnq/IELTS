import { describe, expect, it } from "vitest";
import { ALREADY_DONE, WEEKS } from "./content";
import { LESSONS } from "./lessons";
import { getDay, TOTAL_DAYS, dayProgress } from "./plan";
import { overall } from "./scoring";
import { pagesFor } from "./pages";

const scheduled = WEEKS.flatMap(w => [...w.L, ...w.R, ...w.W, ...w.S]).filter((x): x is string => !!x);

describe("lộ trình", () => {
  it("mỗi bài Cambridge chỉ dùng tối đa 1 lần", () => {
    expect(new Set(scheduled).size).toBe(scheduled.length);
  });
  it("mọi id đã xếp đều tồn tại", () => {
    expect(scheduled.filter(id => !LESSONS[id])).toEqual([]);
  });
  it("Listening chỉ dùng Cam 18 và đủ 16 part", () => {
    const L = scheduled.filter(id => LESSONS[id].skill === "L");
    expect(L.every(id => id.startsWith("18-"))).toBe(true);
    expect(L.length).toBe(16);
  });
  it("Reading, Writing, Speaking của Cam 17 & 18 đều được xếp (trừ bài đã làm)", () => {
    const need = Object.values(LESSONS).filter(x => x.skill !== "L" && !ALREADY_DONE.includes(x.id)).map(x => x.id);
    expect(need.filter(id => !scheduled.includes(id))).toEqual([]);
  });
  it("dựng được đủ 84 ngày, mỗi ngày có việc", () => {
    for (let i = 0; i < TOTAL_DAYS; i++) expect(getDay(i).tasks.length).toBeGreaterThan(0);
  });
  it("mọi bài đã xếp đều biết trang đề trong PDF", () => {
    const missing = scheduled.filter(id => { const x = LESSONS[id]; return !pagesFor(x.book, x.test, x.skill, x.part).question; });
    expect(missing).toEqual([]);
  });
});

describe("tính điểm", () => {
  it("phần trăm theo số phút", () => {
    const d = getDay(0);
    expect(dayProgress(0, { [d.tasks[0].id]: true }).ratio).toBeCloseTo(d.tasks[0].m / 60);
  });
  it("làm tròn overall band", () => {
    expect(overall(6, 6.5, 5.5, 6)).toBe(6);
    expect(overall(6.5, 6.5, 6, 6)).toBe(6.5);
    expect(overall(7, 6.5, 6.5, 6.5)).toBe(6.5);
    expect(overall(7, 7, 6.5, 6.5)).toBe(7);
  });
});
