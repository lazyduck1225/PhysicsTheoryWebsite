// 수식 문자열(R-3 4절 유니코드) → 화면용 TeX 변환 (R-6 DS-31). 항 브래킷이 식 안에서 제자리를 찾는지 (C-14).
import { describe, expect, it } from "vitest";
import katex from "katex";
import { specialRelativity as sr } from "../content/special-relativity";
import { bracedTex, colorSyms, rawTex, toTex } from "../src/ui/math";

describe("toTex", () => {
  it.each([
    ["γ = 1/√(1 − v²/c²)", "\\gamma=\\frac{1}{\\sqrt{1-\\frac{v^{2}}{c^{2}}}}"],
    ["Δt = γ·Δt₀", "\\Delta t=\\gamma\\cdot \\Delta t_{0}"],
    ["L = L₀/γ", "L=\\frac{L_{0}}{\\gamma}"],
    ["t′ = γ(t − vx/c²),  x′ = γ(x − vt)", "t'=\\gamma\\left(t-\\frac{vx}{c^{2}}\\right),\\,\\quad x'=\\gamma\\left(x-vt\\right)"],
    ["E² = (pc)² + (mc²)²", "E^{2}=\\left(pc\\right)^{2}+\\left(mc^{2}\\right)^{2}"],
    ["w = (u + v)/(1 + uv/c²)", "w=\\frac{u+v}{1+\\frac{uv}{c^{2}}}"],
    ["s² = (cΔt)² − (Δx)²", "s^{2}=\\left(c\\Delta t\\right)^{2}-\\left(\\Delta x\\right)^{2}"],
  ])("%s", (expr, tex) => {
    expect(rawTex(expr)).toBe(tex);
  });
  it("기호 색은 v·c·γ에만, 명령과 \\text 안은 그대로 (R-6 DS-38)", () => {
    expect(colorSyms("\\text{vc}\\cdot \\gamma v c")).toBe("\\text{vc}\\cdot {\\color{#00796b}\\gamma} {\\color{#b34700}v} {\\color{#6b4fbb}c}");
    expect(toTex("v = 0.6c")).toContain("\\color{#6b4fbb}c");
  });

  it("한글이 섞인 유도 단계 식도 KaTeX가 오류 없이 그린다", () => {
    const exprs = sr.formulas.flatMap((f) => [f.expr, ...(f.steps ?? []).map((s) => s.expr), ...(f.groups ?? []).map((g) => g.part)]);
    for (const e of exprs) expect(() => katex.renderToString(toTex(e), { throwOnError: true, strict: "ignore" }), e).not.toThrow();
  });
});

describe("항 브래킷", () => {
  it("감마의 큰 묶음 넷은 식 안에서 찾는다 (v/c는 식에 그대로 없어서 목록에만)", () => {
    const g = sr.formulas.find((f) => f.id === "gamma")!;
    const { found } = bracedTex(g.expr, g.groups!.map((x) => x.part));
    expect(found).toEqual([false, true, true, true, true]);
  });
  it("브래킷을 단 식도 KaTeX가 오류 없이 그린다 (E² 앞의 E처럼 위첨자가 붙는 묶음 포함)", () => {
    for (const f of sr.formulas) {
      const { tex } = bracedTex(f.expr, (f.groups ?? []).map((x) => x.part));
      expect(() => katex.renderToString(tex, { throwOnError: true, strict: "ignore" }), f.id).not.toThrow();
    }
  });
  it("묶음 하나만 골라 그린 식도 KaTeX가 오류 없이 그린다 (C-14 하나씩 보기)", () => {
    for (const f of sr.formulas) {
      const parts = (f.groups ?? []).map((x) => x.part);
      parts.forEach((_, k) => expect(() => katex.renderToString(bracedTex(f.expr, parts, k).tex, { throwOnError: true, strict: "ignore" }), `${f.id} ${k}`).not.toThrow());
    }
  });
  it("로렌츠 변환 묶음 다섯 개를 모두 찾는다", () => {
    const f = sr.formulas.find((x) => x.id === "lorentz")!;
    expect(bracedTex(f.expr, f.groups!.map((x) => x.part)).found.every(Boolean)).toBe(true);
  });
});
