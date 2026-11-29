/// <reference types="node" />
import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { MAX_PART_BYTES, planRanges, splitPdf } from "./cloudUpload";

describe("tách PDF cho kho mây (giới hạn 50 MB/file)", () => {
  it("file nhỏ giữ nguyên 1 phần", () => {
    expect(planRanges(135, 36 * 1048576)).toEqual([[1, 135]]);
  });
  it("file 55 MB chia thành các khoảng liên tiếp, phủ đủ mọi trang", () => {
    const r = planRanges(147, 55 * 1048576);
    expect(r.length).toBeGreaterThan(1);
    expect(r[0][0]).toBe(1);
    expect(r.at(-1)![1]).toBe(147);
    for (let i = 1; i < r.length; i++) expect(r[i][0]).toBe(r[i - 1][1] + 1);
  });
  const real = "Tài liệu/Cambridge 18 - The IELTS Workshop/Cambridge 18.pdf";
  it.skipIf(!existsSync(real))("tách thật Cam 18: mỗi phần < 45 MB, đủ 147 trang", async () => {
    const buf = readFileSync(real);
    const parts = await splitPdf(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
    expect(parts.every(p => p.bytes.byteLength <= MAX_PART_BYTES)).toBe(true);
    expect(parts[0].first).toBe(1);
    expect(parts.at(-1)!.last).toBe(147);
    console.log(parts.map(p => `${p.first}-${p.last}: ${(p.bytes.byteLength / 1048576).toFixed(1)} MB`).join(" | "));
  }, 120_000);
});
