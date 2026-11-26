import { LESSON_ROWS, WEEKS } from "./content";
import type { Lesson, LessonSkill } from "./types";

export const LESSONS: Record<string, Lesson> = Object.fromEntries(
  LESSON_ROWS.map(r => {
    const [book, test, sp] = r.id.split("-");
    return [r.id, { ...r, book: +book, test: +test, skill: sp[0] as LessonSkill, part: +sp[1] }];
  }),
);

const SKILL_NAME: Record<LessonSkill, string> = { L: "Listening Part", R: "Reading Passage", W: "Writing Task", S: "Speaking Part" };

export function lessonRef(id: string): string {
  const x = LESSONS[id];
  return x ? `Cam ${x.book} · Test ${x.test} · ${SKILL_NAME[x.skill]} ${x.part}` : id;
}
export const shortRef = (id: string) => {
  const x = LESSONS[id];
  return x ? `C${x.book}T${x.test} ${x.skill}${x.part}` : id;
};

/** Tuần mà bài được xếp vào lộ trình (null nếu không dùng) */
export function weekOfLesson(id: string): number | null {
  const W = WEEKS.find(w => [w.L, w.R, w.W, w.S].some(list => list.includes(id)));
  return W ? W.w : null;
}

/** Câu hỏi của bài: Listening part n = 10 câu, Reading 13/13/14 */
export function questionRange(x: Lesson): [number, number] {
  if (x.skill === "L") return [(x.part - 1) * 10 + 1, x.part * 10];
  return ([[1, 13], [14, 26], [27, 40]] as [number, number][])[x.part - 1];
}

export const lessonsBy = (skill: LessonSkill) => Object.values(LESSONS).filter(x => x.skill === skill);
