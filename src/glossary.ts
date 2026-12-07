// 용어집 페이지 데이터 (R-5 FR-T-03). 용어는 따로 적지 않고 조각·챕터 섹션의 term에서 모은다.
// 그래서 원고에서 용어를 세우면 용어집에 저절로 들어가고, 처음 나온 자리(firstAt)도 원고 순서를 따른다.
import type { Term, Theory } from "../content/types";

export interface GlossaryEntry extends Term {
  /** 처음 세운 자리. 예: "조각 ①", "3장 빛시계로 재 보기" */
  firstAt: string;
  /** 처음 세운 자리로 가는 주소 조각. 예: "piece-1", "3-time#s1" */
  anchor: string;
  /** 처음 세운 자리에 붙은 수식 id */
  formulas: string[];
}

const CIRCLED = ["①", "②", "③", "④", "⑤", "⑥", "⑦", "⑧", "⑨"];

/** 조각 → 챕터 1장부터 섹션 순서로 훑으며, 처음 나온 용어만 모은다 */
export function glossary(theory: Theory): GlossaryEntry[] {
  const seen = new Set<string>();
  const out: GlossaryEntry[] = [];
  theory.pieces.forEach((p, i) => {
    if (seen.has(p.term.name)) return;
    seen.add(p.term.name);
    out.push({ ...p.term, firstAt: `첫 화면 ${CIRCLED[i]}`, anchor: `piece-${i + 1}`, formulas: p.formulas });
  });
  theory.chapters.forEach((c, ci) => {
    c.sections.forEach((s, si) => {
      if (!s.term || seen.has(s.term.name)) return;
      seen.add(s.term.name);
      out.push({ ...s.term, firstAt: `${ci + 1}장 ${s.title}`, anchor: `${c.slug}#s${si + 1}`, formulas: s.formulas });
    });
  });
  return out;
}
