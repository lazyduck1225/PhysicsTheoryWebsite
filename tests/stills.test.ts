// 모음 페이지의 작은 그림 (R-4 FIG-14, R-5 FR-X-12): 수식과 장마다 그림이 있고, 식은 src/physics에서 나온다
import { describe, expect, it } from "vitest";
import { specialRelativity as sr } from "../content/special-relativity";
import { STILLS, stillOf } from "../src/figures/stills";

describe("모음 페이지 작은 그림 (R-4 FIG-14)", () => {
  it("수식마다 서로 다른 그림이 하나씩 있다", () => {
    const pics = sr.formulas.map((f) => f.still);
    for (const p of pics) expect(Object.keys(STILLS)).toContain(p);
    expect(new Set(pics).size).toBe(sr.formulas.length);
  });
  it("장마다 서로 다른 그림이 하나씩 있다", () => {
    const pics = sr.chapters.map((c) => stillOf(c.lead.scene));
    for (const p of pics) expect(Object.keys(STILLS)).toContain(p);
    expect(new Set(pics).size).toBe(sr.chapters.length);
  });
});
