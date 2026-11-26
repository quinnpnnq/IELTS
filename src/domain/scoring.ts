import { PROFILE } from "./content";

/** Overall band theo quy tắc làm tròn IELTS (.25 lên .5, .75 lên 1) */
export function overall(l: number, r: number, w: number, s: number): number {
  const avg = (l + r + w + s) / 4, f = avg - Math.floor(avg);
  return Math.floor(avg) + (f < 0.25 ? 0 : f < 0.75 ? 0.5 : 1);
}

/** Mốc band kỳ vọng tuyến tính theo số ngày đã học */
export function expectedBand(daysIn: number, totalDays: number): number {
  const d = Math.max(0, Math.min(totalDays, daysIn));
  return PROFILE.startBand + (PROFILE.targetBand - PROFILE.startBand) * d / totalDays;
}

export const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);
