// 규칙 문서 자동 검사. 규칙 문서(docs/rules/)의 표를 직접 읽어서 제작물을 검사한다.
// 규칙을 바꾸려면 문서 표를 고친다. 이 파일은 고치지 않는다 (CLAUDE.md 4절).
import { describe, expect, it } from "vitest";
import contentWriting from "../docs/rules/content-writing.md?raw";
import glossary from "../docs/rules/glossary.md?raw";
import designSystem from "../docs/rules/design-system.md?raw";
import styleCss from "../src/style.css?raw";
import { theories } from "../content/theories";
import { SYM_COLORS } from "../src/ui/math";

const contentFiles = import.meta.glob("../content/**/*.ts", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

/** 마크다운 표에서 첫 칸이 prefix로 시작하는 행을 칸 배열로 돌려준다 */
function rows(md: string, prefix: string): string[][] {
  return md
    .split("\n")
    .filter((line) => line.startsWith("|"))
    .map((line) => line.split("|").slice(1, -1).map((c) => c.trim()))
    .filter((cells) => !/^:?-+:?$/.test(cells[0] ?? "")) // 표 구분선(---) 제외
    .filter((cells) => cells[0]?.replace(/`/g, "").startsWith(prefix));
}

/** 칸 안의 백틱 문구들 (앞뒤 공백 보존) */
function ticks(cell: string): string[] {
  return [...cell.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
}

function findIn(files: Record<string, string>, phrase: string): string[] {
  return Object.entries(files)
    .filter(([, text]) => text.includes(phrase))
    .map(([path]) => path);
}

describe("R-2 콘텐츠 작성 규칙 5-1 금지 표현", () => {
  const banned = rows(contentWriting, "BAN-").flatMap((c) => ticks(c[1]).map((p) => [c[0], p] as const));

  it("표를 읽었다", () => expect(banned.length).toBeGreaterThan(0));

  it.each(banned)("%s `%s`가 content/에 없다", (_id, phrase) => {
    expect(findIn(contentFiles, phrase)).toEqual([]);
  });
});

describe("R-3 용어·기호집 1절 쓰지 않는 말", () => {
  const avoided = rows(glossary, "T-").flatMap((c) => ticks(c[3] ?? "").map((p) => [c[0], c[1], p] as const));

  it("표를 읽었다", () => expect(rows(glossary, "T-").length).toBeGreaterThan(0));

  it.each(avoided)("%s %s: `%s`를 쓰지 않는다", (_id, _term, phrase) => {
    expect(findIn(contentFiles, phrase)).toEqual([]);
  });

  it("조각의 용어 이름은 모두 R-3 1절의 정한 말이다", () => {
    const defined = new Set(rows(glossary, "T-").map((c) => c[1]));
    for (const t of theories) for (const p of t.pieces) expect(defined).toContain(p.term.name);
  });
});

describe("R-3 용어·기호집 4절 수식 표기 글자", () => {
  const chars = rows(glossary, "CH-").flatMap((c) => ticks(c[2]).map((p) => [c[0], p] as const));
  const exprs = theories.flatMap((t) => t.formulas.map((f) => [t.id, f.id, f.expr] as const));

  it("표를 읽었다", () => expect(chars.length).toBeGreaterThan(0));

  it.each(chars)("%s 수식 문자열에 `%s`가 없다", (_id, bad) => {
    const hits = exprs.filter(([, , expr]) => expr.includes(bad)).map(([t, f]) => `${t}/${f}`);
    expect(hits).toEqual([]);
  });
});

describe("R-6 디자인 시스템 2-1 적용 중 토큰 = src/style.css", () => {
  const root = styleCss.match(/:root\s*\{([^}]*)\}/)?.[1] ?? "";
  const css = new Map([...root.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1], m[2].trim().toLowerCase()]));
  // 2-1 절의 표만 읽는다 (2-2 후보 표 제외)
  const section = designSystem.slice(designSystem.indexOf("### 2-1"), designSystem.indexOf("### 2-2"));
  const tokens = rows(section, "--").map((c) => [c[0].replace(/`/g, ""), c[1].replace(/`/g, "").toLowerCase()] as const);

  it("표를 읽었다", () => expect(tokens.length).toBeGreaterThan(0));

  it.each(tokens)("%s = %s", (name, value) => {
    expect(css.get(name)).toBe(value);
  });

  it("수식 기호 색(KaTeX)은 토큰과 같은 값 (DS-38)", () => {
    const t = new Map(tokens);
    expect([SYM_COLORS.v, SYM_COLORS.c, SYM_COLORS.gamma]).toEqual([t.get("--sym-v"), t.get("--sym-c"), t.get("--sym-gamma")]);
  });
});
