// 챕터·수식 카드·용어집 데이터 정합성 (A3-4~A3-12). 형식은 R-2 3절·CW-36, 용어는 R-3, 진술은 R-4를 따른다.
// 숫자는 tests/chapters-numbers.test.ts에서 따로 본다.
import { describe, expect, it } from "vitest";
import glossaryMd from "../docs/rules/glossary.md?raw";
import theoryMd from "../docs/rules/theory-special-relativity.md?raw";
import sourcesMd from "../sources/sources.md?raw";
import { groups } from "../content/groups";
import { specialRelativity as sr } from "../content/special-relativity";
import type { Blocks } from "../content/types";
import { glossary } from "../src/glossary";

/** 마크다운 표에서 첫 칸이 prefix로 시작하는 행 (tests/rules.test.ts와 같은 방식) */
function rows(md: string, prefix: string): string[][] {
  return md
    .split("\n")
    .filter((line) => line.startsWith("|"))
    // 칸 안의 \| (이스케이프한 세로줄)는 칸 경계가 아니다
    .map((line) => line.split(/(?<!\\)\|/).slice(1, -1).map((c) => c.replace(/\\\|/g, "|").trim()))
    .filter((cells) => !/^:?-+:?$/.test(cells[0] ?? ""))
    .filter((cells) => cells[0]?.replace(/`/g, "").startsWith(prefix));
}

/** 마크다운 문서에서 "## n." 절만 잘라 낸다 */
function section(md: string, n: number): string {
  const start = md.indexOf(`\n## ${n}.`);
  const end = md.indexOf("\n## ", start + 1);
  return md.slice(start, end < 0 ? undefined : end);
}

const terms = new Map(rows(glossaryMd, "T-").map((c) => [c[1], c[2]] as const)); // 이름 → 일상어 설명
const claimIds = new Set(rows(theoryMd, "SR-").map((c) => c[0]));
const formulaIds = new Set(sr.formulas.map((f) => f.id));

/** 6블록 형식 (조각과 같은 검사, tests/content.test.ts) */
function checkBlocks(b: Blocks): void {
  expect(b.question.endsWith("?"), "① 질문은 물음표로 끝난다 (CW-20)").toBe(true);
  expect(b.question.slice(0, -1), "① 질문은 한 문장 (CW-20)").not.toMatch(/[.?!]/);
  for (const cell of [b.clash.intuition, b.clash.theory, b.clash.gap]) expect(cell.trim()).not.toBe("");
  const ch = b.experiment.choices;
  expect(ch.length).toBeGreaterThanOrEqual(2);
  expect(ch.length).toBeLessThanOrEqual(4);
  expect(ch.filter((c) => c.correct).length, "맞는 답은 하나 (CW-22)").toBe(1);
  expect(ch.some((c) => c.misconception && !c.correct), "흔히 틀리는 예상 하나 이상 (CW-22)").toBe(true);
  expect(b.experiment.result.trim()).not.toBe("");
  expect(b.experiment.tryThis.trim()).not.toBe("");
  if (b.experiment.table) for (const r of b.experiment.table.rows) expect(r.length).toBe(b.experiment.table.head.length);
  expect(b.explain.what.length).toBeGreaterThanOrEqual(1);
  expect(b.explain.what.length, "무엇을 말하나 3문단 이내 (CW-03)").toBeLessThanOrEqual(3);
  expect(b.explain.why.length).toBeGreaterThanOrEqual(1);
  if (b.analogy) for (const cell of [b.analogy.picture, b.analogy.fits, b.analogy.breaks]) expect(cell.trim()).not.toBe("");
  expect(b.keep.length).toBeGreaterThanOrEqual(1);
  expect(b.keep.length).toBeLessThanOrEqual(3);
  for (const u of b.unknowns) if (u.kind === "later-chapter") expect(u.where?.trim()).toBeTruthy();
}

describe("챕터 7개 (R-5 FR-C)", () => {
  it("1~7장이 순서대로 있고 slug가 겹치지 않는다", () => {
    expect(sr.chapters.map((c) => c.slug)).toEqual([
      "1-light",
      "2-simultaneity",
      "3-time",
      "4-length",
      "5-spacetime",
      "6-twins",
      "7-energy",
    ]);
  });

  it("조각과 챕터가 서로 가리킨다 (조각 n의 chapters ↔ 챕터의 pieces)", () => {
    sr.pieces.forEach((p, i) => {
      for (const c of p.chapters) expect(sr.chapters[c - 1].pieces).toContain(i + 1);
    });
    sr.chapters.forEach((c, i) => {
      for (const n of c.pieces) expect(sr.pieces[n - 1].chapters).toContain(i + 1);
    });
  });

  describe.each(sr.chapters.map((c, i) => [i + 1, c] as const))("%i장", (_n, ch) => {
    it("첫머리와 끝이 펼친 조각을 가리킨다 (CW-10)", () => {
      // 제작 용어("맨 위 문장", "조각")는 화면에 내보이지 않고, 펼치는 부분을 직접 인용한다 (R-2 AVOID-06)
      expect(ch.opening).not.toMatch(/맨 위 문장|조각|뼈대/);
      const opened = [...ch.opening.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
      expect(opened.length).toBeGreaterThan(0);
      for (const q of opened) expect(sr.sentence, `뼈대 문장에 "${q}"`).toContain(q);
      const quotes = [...ch.back.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
      expect(quotes.length).toBeGreaterThan(0);
      for (const q of quotes) expect(sr.sentence, `뼈대 문장에 "${q}"`).toContain(q);
    });

    it("섹션마다 6블록 형식 (R-2 3절)", () => {
      expect(ch.sections.length).toBeGreaterThanOrEqual(2);
      for (const s of ch.sections) checkBlocks(s.blocks);
    });

    it("섹션의 새 용어는 R-3 1절의 정한 말, 일상어 설명도 같다 (CW-12, FR-T-01)", () => {
      for (const s of ch.sections) {
        if (!s.term) continue;
        expect(terms.has(s.term.name), s.term.name).toBe(true);
        expect(s.term.plain).toBe(`${terms.get(s.term.name)}.`);
      }
    });

    it("섹션 문장이 기대는 진술이 R-4 4절에 있다 (CLAUDE.md 5절)", () => {
      for (const s of ch.sections) {
        expect(s.claims.length).toBeGreaterThan(0);
        for (const id of s.claims) expect(claimIds, `${s.title}: ${id}`).toContain(id);
      }
    });

    it("가리키는 수식 카드가 있다", () => {
      for (const f of [...ch.formulas, ...ch.sections.flatMap((s) => s.formulas)]) expect(formulaIds).toContain(f);
    });

    it("끝에 자기 말로 설명해 보기와 출처가 있다 (FR-C-03, CW-52)", () => {
      expect(ch.explainBack.prompt.trim()).not.toBe("");
      expect(ch.explainBack.example.trim()).not.toBe("");
      expect(ch.simplified.length).toBeGreaterThan(0);
      expect(ch.sources.length).toBeGreaterThan(0);
    });
  });

  it("조각의 용어 설명도 R-3 1절과 같다", () => {
    for (const p of sr.pieces) expect(p.term.plain).toBe(`${terms.get(p.term.name)}.`);
  });
});

describe("수식 카드 7개 (R-4 5절, A3-12)", () => {
  // 5절 첫 표(7칸)만. 아래 "수식 사이의 관계" 표(3칸)는 뺀다
  const defs = rows(section(theoryMd, 5), "").filter((c) => c.length === 7 && c[0] !== "ID");
  const codes = defs.map((c) => c[0]);

  it("R-4 5절 수식 ID(F1~F5, F+, S)가 모두 카드로 있다", () => {
    expect(new Set(sr.formulas.map((f) => f.code))).toEqual(new Set(codes));
  });

  it("수식 문자열이 R-4 5절과 같다", () => {
    const want = new Map(defs.map((c) => [c[0], c[2]] as const));
    for (const f of sr.formulas) expect(f.expr.replace(/\s+/g, " "), f.code).toBe(want.get(f.code));
  });

  describe.each(sr.formulas.map((f) => [f.code, f] as const))("%s", (_code, f) => {
    it("CW-32 순서의 재료가 다 있다: 의미, 기호, 항, 계산, 극한, 유도, 착각", () => {
      expect(f.meaning.trim()).not.toBe("");
      expect(f.symbols?.length).toBeGreaterThan(0);
      expect(f.groups?.length).toBeGreaterThan(0);
      expect(f.calc?.length).toBeGreaterThan(0);
      expect(f.limits?.trim()).toBeTruthy();
      expect(f.steps?.length).toBeGreaterThan(0);
      expect(f.misconception?.trim()).toBeTruthy();
    });

    it("유도 단계는 세 칸을 채우고, 풀라고 하지 않는다 (CW-36)", () => {
      for (const st of f.steps ?? []) {
        for (const cell of [st.expr, st.changed, st.why, st.at06]) expect(cell.trim()).not.toBe("");
        expect(`${st.changed}${st.why}`).not.toContain("계산해 보세요");
        if (st.outOfScope) expect(st.why).toContain("범위 밖");
      }
    });

    it("연결이 가리키는 수식이 있다 (FR-F-05)", () => {
      for (const l of f.links ?? []) {
        expect(formulaIds).toContain(l.to);
        expect(l.to).not.toBe(f.id);
      }
    });

    it("나오는 챕터 = 그 수식을 쓰는 챕터", () => {
      const want = sr.chapters
        .map((c, i) => ([...c.formulas, ...c.sections.flatMap((s) => s.formulas)].includes(f.id) ? i + 1 : 0))
        .filter((n) => n > 0);
      expect(f.chapters).toEqual(want);
    });
  });
});

describe("용어집·기호 (A3-11, R-3)", () => {
  it("용어집이 R-3 1절의 용어를 모두 담는다 (FR-T-03)", () => {
    const names = glossary(sr).map((e) => e.name);
    expect(new Set(names)).toEqual(new Set(terms.keys()));
    expect(names.length).toBe(terms.size);
  });

  it("용어집 순서는 처음 나온 순서: 조각 ①~⑤ 다음 1장부터", () => {
    const g = glossary(sr);
    expect(g.slice(0, 5).map((e) => e.firstAt)).toEqual(["한 문장 ①", "한 문장 ②", "한 문장 ③", "한 문장 ④", "한 문장 ⑤"]);
    expect(g.find((e) => e.name === "속도 합성")?.firstAt).toMatch(/^1장/);
    expect(g.find((e) => e.name === "운동량")?.firstAt).toMatch(/^7장/);
  });

  it("기호 팝오버가 R-3 2절 표와 같다 (FR-T-04)", () => {
    const want = rows(section(glossaryMd, 2), "").filter((c) => c[0] !== "기호");
    expect(sr.symbols.map((s) => [s.sym, s.read, s.plain, s.unit])).toEqual(want.map((c) => c.slice(0, 4)));
  });

  it("일상어로 버티는 개념이 R-3 1절 아래 표와 같다", () => {
    const md = section(glossaryMd, 1);
    const table = md.slice(md.indexOf("### 용어로 세우지 않는 것"));
    const want = rows(table, "").filter((c) => c[0] !== "개념");
    expect(sr.plainWords.map((w) => [w.concept, w.siteWord])).toEqual(want.map((c) => [c[0], c[1]]));
  });
});

// 개요 (R-5 FR-X-08·09): 문장이 기대는 진술이 R-4에 있다
describe("개요", () => {
  const all = [{ name: sr.title, o: sr.overview }, ...groups.map((g) => ({ name: g.name, o: g.overview }))];
  it.each(all)("$name 개요의 claims가 R-4에 있다", ({ o }) => {
    for (const s of o.sections) for (const id of s.claims) expect(claimIds, `${s.heading}: ${id}`).toContain(id);
  });
  it.each(all)("$name 개요에 사실 칸과 절이 있다", ({ o }) => {
    expect(o.facts.length).toBeGreaterThanOrEqual(3);
    expect(o.sections.length).toBeGreaterThanOrEqual(3);
  });
});

describe("수식집·직관 모음 (R-5 FR-M-07, FR-T-04)", () => {
  it("수식마다 답하는 질문이 하나 있고 물음표로 끝난다", () => {
    for (const f of sr.formulas) expect(f.answers.endsWith("?"), f.id).toBe(true);
  });
  it("직관 모음 재료: 첫 화면과 모든 절에 흔한 생각·실제로는·차이 한 줄이 있다", () => {
    const all = [...sr.pieces.map((p) => p.blocks.clash), ...sr.chapters.flatMap((c) => c.sections.map((s) => s.blocks.clash))];
    expect(all.length).toBeGreaterThan(10);
    for (const c of all) expect([c.intuition, c.theory, c.gap].every((x) => x.length > 0)).toBe(true);
  });
});

describe("해설 칸 원리 카드 (R-5 FR-W-04, R-6 C-18)", () => {
  it("원리 문장의 키는 모두 R-4 ID다", () => {
    for (const id of Object.keys(sr.principles)) expect(claimIds, id).toContain(id);
  });
  it("모든 절과 첫 화면 부분의 claims에 원리 문장이 있다", () => {
    const used = [...sr.pieces.flatMap((p) => p.claims), ...sr.chapters.flatMap((c) => c.sections.flatMap((s) => s.claims))];
    for (const id of used) expect(sr.principles[id], id).toBeTruthy();
  });
  it("원리 문장은 합니다체로 끝난다", () => {
    for (const [id, s] of Object.entries(sr.principles)) expect(/(니다|\))\.$/.test(s), id).toBe(true);
  });
  it("주석은 있는 절에 붙는다", () => {
    for (const c of sr.chapters) for (const f of c.footnotes ?? []) expect(f.at >= 1 && f.at <= c.sections.length, c.slug).toBe(true);
  });
});

describe("장 맨 위 만지는 장면 (R-5 FR-C-07, R-2 CW-27)", () => {
  it("장마다 서로 다른 장면이 하나 있고 R-4 대응표의 그림이다", () => {
    const ids = rows(theoryMd, "FIG-").map((r) => r[0]);
    const scenes = sr.chapters.map((c) => c.lead.scene);
    expect(new Set(scenes).size).toBe(sr.chapters.length);
    for (const x of scenes) expect(ids).toContain(x);
  });
  it("물음으로 끝나고, 답이 되는 숫자를 쓰지 않는다", () => {
    for (const { lead } of sr.chapters) {
      expect(/(니다|세요)\.$/.test(lead.say), lead.say).toBe(true);
      expect(lead.ask.endsWith("?"), lead.ask).toBe(true);
      expect(/\d/.test(lead.say + lead.ask), lead.ask).toBe(false);
    }
  });
});

describe("설명 그림·사진·진행 (R-5 FR-P-10, FR-X-10, FR-C-05)", () => {
  const figRows = rows(theoryMd, "FIG-");
  it("그림 코드의 ID와 진술이 R-4 4-1 대응표와 같다", async () => {
    const { FIGURES } = await import("../src/figures");
    expect(Object.keys(FIGURES).sort()).toEqual(figRows.map((r) => r[0]).sort());
    for (const r of figRows) {
      const ids = r[2].split(/,\s*/);
      expect(FIGURES[r[0]].claims.sort(), r[0]).toEqual(ids.sort());
      for (const id of ids) expect(claimIds, `${r[0]}: ${id}`).toContain(id);
    }
  });
  it("원고에 붙은 그림은 모두 대응표에 있다", () => {
    const specs = [...sr.pieces.map((p) => p.blocks.figure), ...sr.chapters.flatMap((c) => c.sections.map((s) => s.blocks.figure))].filter(Boolean) as string[];
    expect(specs.length).toBeGreaterThanOrEqual(5);
    for (const sp of specs) expect(figRows.map((r) => r[0])).toContain(sp.split("@")[0]);
  });
  it("홈 배너 사진은 캡션·출처·라이선스가 있고 R-4 SR-H-15와 sources.md에 있다", async () => {
    const { site } = await import("../content/site");
    const b = site.banner;
    expect(b.caption.endsWith("니다.")).toBe(true);
    expect(b.credit.length && b.license.length && b.alt.length).toBeTruthy();
    expect(claimIds).toContain("SR-H-15");
    expect(sourcesMd).toContain(b.source);
  });
  it("장마다 읽는 시간이 1분 이상이다", async () => {
    const { readingMinutes } = await import("../src/progress");
    for (const c of sr.chapters) expect(readingMinutes(c), c.slug).toBeGreaterThanOrEqual(1);
  });
});
