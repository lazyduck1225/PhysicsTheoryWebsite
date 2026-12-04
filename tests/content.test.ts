// 데이터 정합성: 조각을 이어 붙이면 뼈대 문장이 되고, 참조가 모두 실제로 있는지
import { describe, expect, it } from "vitest";
import { theories } from "../content/theories";

describe.each(theories.map((t) => [t.id, t] as const))("%s 데이터", (_id, theory) => {
  it("조각을 이어 붙이면 뼈대 문장이 글자 그대로 나온다 (FR-H-01)", () => {
    expect(theory.pieces.map((p) => p.text).join("")).toBe(theory.sentence);
  });

  it("조각마다 새 용어는 하나 (FR-P-08), 이름은 서로 겹치지 않는다", () => {
    const names = theory.pieces.map((p) => p.term.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it("조각이 가리키는 수식·챕터가 실제로 있다", () => {
    const formulaIds = new Set(theory.formulas.map((f) => f.id));
    for (const p of theory.pieces) {
      for (const f of p.formulas) expect(formulaIds).toContain(f);
      for (const c of p.chapters) expect(c >= 1 && c <= theory.chapters.length).toBe(true);
    }
  });
});
