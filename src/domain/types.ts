export type SkillKey = "V" | "L" | "R" | "W" | "S" | "G" | "P" | "E" | "T";
export type LessonSkill = "L" | "R" | "W" | "S";

export interface Phase { id: number; name: string; weeks: [number, number]; target: string; desc: string }

export interface LessonRow { id: string; title: string; topic: string; qtypes: string; total: number }
export interface Lesson extends LessonRow { book: number; test: number; skill: LessonSkill; part: number }

export interface Week {
  w: number; theme: string; vocab: string; grammar: string; pron: string;
  L: (string | null)[]; R: string[]; W: (string | null)[]; S: string[];
  test?: { kind: "mini" | "full"; ref: string };
}

export interface VocabWord { w: string; m: string; ex: string }
export interface VocabTopic { name: string; week: number; words: VocabWord[] }

/** Một việc trong ngày. id = "<chỉ số ngày>-<thứ tự>" */
export interface Task {
  id: string; k: SkillKey; m: number; t: string;
  lesson?: string;           // bài Cambridge gắn với việc này
  ref?: string;              // bài nghe dùng cho nghe sâu / chép chính tả
  mode?: "deep" | "dictation" | "rewrite" | "review";
}
export interface Day { idx: number; week: number; d: number; W: Week; name: string; note?: string; tasks: Task[] }

export interface Card { box: number; due: string }
export interface CustomWord {
  id: string; w: string; m: string; ex: string; src: string;
  /** tuỳ chọn: phiên âm, đồng nghĩa / trái nghĩa (cách nhau dấu phẩy), cụm từ (cách nhau dấu chấm phẩy) */
  ipa?: string; syn?: string; ant?: string; col?: string;
}
export interface Essay { id: string; promptId: string; text: string; words: number; date: string; checks: number }
export interface MockScore { id: string; date: string; l: number; r: number; w: number; s: number }
export interface ErrorEntry { id: string; k: SkillKey; wrong: string; right: string; date: string }
export interface LessonScore { correct: number; date: string }
export interface AnswerSheet { a: Record<string, string>; m: Record<string, 0 | 1>; stage: "do" | "grade" }

/** Toàn bộ dữ liệu học của 1 người (lưu localStorage, đồng bộ Supabase) */
export interface ProgressData {
  startDate: string | null;
  done: Record<string, boolean>;
  activity: Record<string, boolean>;
  cards: Record<string, Card>;
  custom: CustomWord[];
  newToday: { date: string; count: number };
  essays: Essay[];
  drafts: Record<string, string>;
  scores: MockScore[];
  errors: ErrorEntry[];
  lessonScores: Record<string, LessonScore>;
  answers: Record<string, AnswerSheet>;
  dictation: Record<string, string>;
  pages: Record<string, number>;
  /** id các mục đã xoá (bài viết, từ, điểm, lỗi) để khi gộp 2 máy không bị "sống lại" */
  deleted: string[];
}
