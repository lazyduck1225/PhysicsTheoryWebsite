// 공통 틀 (R-5 FR-W-04 ①, FR-W-14)
import { describe, expect, it } from "vitest";
import { theories } from "../content/theories";
import { findHits, searchIndex } from "../src/ui/search";
import { activeIndex } from "../src/ui/spy";

const index = searchIndex(theories);

describe("검색 (R-5 FR-W-14)", () => {
  it("장 제목, 수식, 용어가 모두 색인에 있다", () => {
    for (const t of theories) {
      for (const c of t.chapters) expect(findHits(index, c.title).some((x) => x.kind === "장" && x.title.includes(c.title)), c.title).toBe(true);
      for (const f of t.formulas) expect(findHits(index, f.name).some((x) => x.kind === "수식"), f.name).toBe(true);
    }
    expect(index.some((x) => x.kind === "용어")).toBe(true);
  });
  it("띄어쓰기와 상관없이 찾고, 이름이 맞는 것이 먼저다", () => {
    const hits = findHits(index, "시간지연");
    expect(hits[0].title).toContain("시간 지연");
  });
  it("빈 말은 결과가 없고, 없는 말도 결과가 없다", () => {
    expect(findHits(index, "  ")).toEqual([]);
    expect(findHits(index, "없는낱말입니다")).toEqual([]);
  });
});

describe("지금 절 (R-5 FR-W-04 ①)", () => {
  it("여러 절을 건너뛰어도 기준선을 지난 마지막 절이다", () => {
    expect(activeIndex([-5000, -3000, -100, 2000], 300)).toBe(2);
    expect(activeIndex([500, 900], 300)).toBe(0);
  });
});
