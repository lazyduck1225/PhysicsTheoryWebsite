// 데이터 정합성: 조각을 이어 붙이면 뼈대 문장이 되고, 조각마다 6블록 형식(R-2 3절)을 지키고, 참조가 모두 실제로 있는지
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

  describe.each(theory.pieces.map((p, i) => [i + 1, p] as const))("조각 %i 6블록 (R-2 3절, FR-P)", (_n, piece) => {
    const b = piece.blocks;

    it("① 질문은 의문문 한 문장 (CW-20)", () => {
      expect(b.question.endsWith("?")).toBe(true);
      expect(b.question.slice(0, -1)).not.toMatch(/[.?!]/);
    });

    it("② 직관 충돌 세 칸이 다 있다 (CW-21, FR-P-02)", () => {
      for (const cell of [b.clash.intuition, b.clash.theory, b.clash.gap]) expect(cell.trim()).not.toBe("");
    });

    it("③ 선택지 2~4개, 맞는 답 하나, 흔히 틀리는 예상 하나 이상 (CW-22)", () => {
      expect(b.experiment.choices.length).toBeGreaterThanOrEqual(2);
      expect(b.experiment.choices.length).toBeLessThanOrEqual(4);
      expect(b.experiment.choices.filter((c) => c.correct).length).toBe(1);
      expect(b.experiment.choices.some((c) => c.misconception && !c.correct)).toBe(true);
      expect(b.experiment.tryThis.trim()).not.toBe("");
    });

    it("④ 무엇을 말하나 3문단 이내, 왜 그런가는 따로 (CW-03, CW-13)", () => {
      expect(b.explain.what.length).toBeGreaterThanOrEqual(1);
      expect(b.explain.what.length).toBeLessThanOrEqual(3);
      expect(b.explain.why.length).toBeGreaterThanOrEqual(1);
    });

    it("⑤ 가져갈 것 1~3개, 뒤에서 다루는 모름은 어디서인지 적는다 (CW-24, FR-P-07)", () => {
      expect(b.keep.length).toBeGreaterThanOrEqual(1);
      expect(b.keep.length).toBeLessThanOrEqual(3);
      for (const u of b.unknowns) if (u.kind === "later-chapter") expect(u.where?.trim()).toBeTruthy();
    });

    it("끝에 문장으로 돌아가는 한 줄이 있고, 이 조각의 글을 가리킨다 (CW-10)", () => {
      expect(b.back.trim()).not.toBe("");
      const quoted = b.back.match(/"([^"]+)"/)?.[1];
      expect(quoted && theory.sentence.includes(quoted)).toBe(true);
    });
  });

  it("조각이 가리키는 수식·챕터가 실제로 있다", () => {
    const formulaIds = new Set(theory.formulas.map((f) => f.id));
    for (const p of theory.pieces) {
      for (const f of p.formulas) expect(formulaIds).toContain(f);
      for (const c of p.chapters) expect(c >= 1 && c <= theory.chapters.length).toBe(true);
    }
  });
});

describe("공유 미리보기 (R-5 NFR-P-03)", () => {
  it("루트 index.html 설명은 site.headline + footerLead와 같다", async () => {
    const { site } = await import("../content/site");
    const html = (await import("../index.html?raw")).default as string;
    expect(html).toContain(`<meta name="description" content="${site.headline} ${site.footerLead}">`);
  });
  it("루트 index.html 제목·og 사이트 이름은 SITE_NAME과 같다 (R-5 FR-W-10)", async () => {
    const { SITE_NAME } = await import("../content/site");
    const html = (await import("../index.html?raw")).default as string;
    expect(SITE_NAME).toBe("PhysicaLab");
    expect(html).toContain(`<title>${SITE_NAME}</title>`);
    expect(html).toContain(`<meta property="og:site_name" content="${SITE_NAME}">`);
    expect(html).not.toContain("가제");
  });
});
