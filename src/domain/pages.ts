// Số trang (theo trang PDF, không phải số in trên sách) của từng phần trong file PDF bạn đã nạp.
// Đo trực tiếp trên "Cambridge 17 Bản Đẹp.pdf" và "Cambridge 18.pdf". Đổi file PDF khác thì sửa ở đây.

type TestPages = {
  L?: [number, number, number, number]; R: [number, number, number]; W: [number, number]; S: number;
  script?: number; keyL?: number; keyR: number; sample?: [number?, number?];
};

export const BOOK_PAGES: Record<number, Record<number, TestPages>> = {
  17: {
    1: { L: [3, 4, 6, 8], R: [9, 13, 17], W: [21, 22], S: 23, script: 89, keyL: 112, keyR: 113, sample: [120, 121] },
    2: { L: [24, 25, 27, 29], R: [30, 34, 38], W: [43, 44], S: 45, keyL: 114, keyR: 115, sample: [123, 124] },
    3: { L: [46, 47, 49, 51], R: [52, 56, 60], W: [65, 66], S: 67, keyL: 116, keyR: 117, sample: [126] },
    4: { L: [68, 69, 71, 73], R: [74, 78, 82], W: [86, 87], S: 88, keyL: 118, keyR: 119 },
  },
  18: {
    1: { L: [12, 13, 15, 17], R: [18, 22, 27], W: [31, 32], S: 33, script: 101, keyL: 121, keyR: 122, sample: [129, 130] },
    2: { L: [34, 36, 38, 40], R: [41, 45, 50], W: [54, 55], S: 56, script: 106, keyL: 123, keyR: 124, sample: [132, 133] },
    3: { L: [57, 58, 60, 62], R: [63, 67, 72], W: [77, 78], S: 79, script: 111, keyL: 125, keyR: 126, sample: [134, 135] },
    4: { L: [80, 81, 83, 85], R: [86, 90, 94], W: [98, 99], S: 100, script: 116, keyL: 127, keyR: 128, sample: [137, 138] },
  },
};

export interface LessonPages { question?: number; key?: number; script?: number; sample?: number }

/** Trang đề, trang đáp án, transcript và bài mẫu của một bài */
export function pagesFor(book: number, test: number, skill: "L" | "R" | "W" | "S", part: number): LessonPages {
  const t = BOOK_PAGES[book]?.[test];
  if (!t) return {};
  switch (skill) {
    case "L": return { question: t.L?.[part - 1], key: t.keyL, script: t.script };
    case "R": return { question: t.R[part - 1], key: t.keyR };
    case "W": return { question: t.W[part - 1], sample: t.sample?.[part - 1] };
    case "S": return { question: t.S };
  }
}
