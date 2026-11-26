import type { SkillKey } from "./types";

export const SKILL: Record<SkillKey, { label: string }> = {
  V: { label: "Từ vựng" }, L: { label: "Listening" }, R: { label: "Reading" }, W: { label: "Writing" },
  S: { label: "Speaking" }, G: { label: "Ngữ pháp" }, P: { label: "Phát âm" }, E: { label: "Sửa lỗi" }, T: { label: "Thi thử" },
};

export const QUOTES: [string, string][] = [
  ["Bloom at your own pace.", "Hãy nở hoa theo nhịp độ của riêng mình."],
  ["Small steps, every day.", "Mỗi ngày một bước nhỏ, đều đặn là đủ."],
  ["Mistakes are seeds of learning.", "Mỗi lỗi sai là một hạt giống của tiến bộ."],
  ["Slow growth is still growth.", "Lớn chậm vẫn là đang lớn."],
  ["Water your words daily.", "Tưới từ vựng mỗi ngày, vốn từ sẽ xanh tốt."],
  ["You are closer than yesterday.", "Hôm nay bạn đã gần 6.5 hơn hôm qua."],
  ["Quiet effort, loud results.", "Nỗ lực lặng lẽ, kết quả vang dội."],
];

export const RESOURCES = [
  { name: "IELTS.org – band descriptors", url: "https://ielts.org/take-a-test/preparation-resources", for: "Tự chấm Writing & Speaking" },
  { name: "British Council LearnEnglish – Grammar", url: "https://learnenglish.britishcouncil.org/grammar", for: "Bài tập ngữ pháp theo tuần" },
  { name: "BBC Learning English – Pronunciation", url: "https://www.bbc.co.uk/learningenglish/features/pronunciation", for: "Phát âm, shadowing" },
];
