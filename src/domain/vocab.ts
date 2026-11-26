// Thẻ từ: hộp Leitner. Thuần logic.
import { VOCAB_TOPICS } from "./content";
import { lessonRef, LESSONS } from "./lessons";
import type { Card, CustomWord } from "./types";
import { addDays } from "../lib/date";
import { WORD_EXTRA, parseCollocations, type WordExtra } from "./vocabExtra";

export const NEW_WORDS_PER_DAY = 12;
export const BOX_INTERVALS = [0, 1, 2, 4, 8, 16];

export interface WordItem { id: string; w: string; m: string; ex: string; topic: string; week: number; src?: string; extra?: WordExtra }

const split = (s: string | undefined, sep: string) => (s ? s.split(sep).map(x => x.trim()).filter(Boolean) : []);
function customExtra(c: CustomWord): WordExtra | undefined {
  const e = { ipa: c.ipa?.trim() ?? "", syn: split(c.syn, ","), ant: split(c.ant, ","), col: parseCollocations(c.col) };
  return e.ipa || e.syn.length || e.ant.length || e.col.length ? e : undefined;
}

export function allWords(custom: CustomWord[]): WordItem[] {
  const out: WordItem[] = [];
  for (const [key, tp] of Object.entries(VOCAB_TOPICS))
    tp.words.forEach((x, i) => out.push({ id: `${key}-${i}`, ...x, topic: `Tuần ${tp.week} · ${tp.name}`, week: tp.week, extra: WORD_EXTRA[x.w] }));
  for (const c of custom)
    out.push({ id: c.id, w: c.w, m: c.m, ex: c.ex, src: c.src, topic: c.src && LESSONS[c.src] ? `Từ trong bài · ${lessonRef(c.src)}` : "Từ của tôi", week: 0, extra: customExtra(c) });
  return out;
}

export function sessionQueue(words: WordItem[], cards: Record<string, Card>, week: number, today: string, newUsedToday: number) {
  const open = words.filter(x => x.week <= week);
  const due = open.filter(x => cards[x.id] && cards[x.id].due <= today);
  // ưu tiên từ bạn chép từ bài Cambridge, rồi tới từ chủ đề
  const fresh = open.filter(x => !cards[x.id]).sort((a, b) => Number(b.week === 0) - Number(a.week === 0))
    .slice(0, Math.max(0, NEW_WORDS_PER_DAY - newUsedToday));
  return { due, fresh };
}

export function review(card: Card | undefined, remembered: boolean, today: string): Card {
  const box = remembered ? Math.min((card?.box ?? 0) + 1, BOX_INTERVALS.length - 1) : 1;
  return { box, due: addDays(today, remembered ? BOX_INTERVALS[box] : 0) };
}
