import { describe, expect, it } from "vitest";
import { allWords } from "./vocab";
import { WORD_EXTRA } from "./vocabExtra";

describe("từ vựng", () => {
  const words = allWords([]);
  it("đủ 144 từ chủ đề, từ nào cũng có phiên âm dạng /…/", () => {
    expect(words.length).toBe(144);
    expect(words.filter(w => !w.extra || !/^\/.+\//.test(w.extra.ipa)).map(w => w.w)).toEqual([]);
  });
  it("không có mục phiên âm thừa (sai chính tả tên từ)", () => {
    const names = new Set(words.map(w => w.w));
    expect(Object.keys(WORD_EXTRA).filter(k => !names.has(k))).toEqual([]);
  });
  it("cụm từ đi kèm của mọi từ chủ đề đều có nghĩa tiếng Việt", () => {
    const missing = words.flatMap(w => (w.extra?.col ?? []).filter(c => !c.vi).map(c => `${w.w}: ${c.en}`));
    expect(missing).toEqual([]);
  });
  it("từ tự thêm: tách đồng nghĩa theo dấu phẩy, cụm từ theo dấu chấm phẩy, nghĩa sau dấu =", () => {
    const [w] = allWords([{ id: "c1", w: "able", m: "có thể", ex: "", src: "", ipa: "/ˈeɪbl/", syn: "capable, skilled", ant: "unable", col: "be able to = có thể; able-bodied" }]).slice(-1);
    expect(w.extra).toEqual({ ipa: "/ˈeɪbl/", syn: ["capable", "skilled"], ant: ["unable"],
      col: [{ en: "be able to", vi: "có thể" }, { en: "able-bodied", vi: "" }] });
  });
});
