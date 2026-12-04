// 페이지 위치마다 "이미 나온 용어"를 정한다 (R-5 FR-T-02). 조각 k에서는 앞 조각, 챕터 N 섹션 S에서는 조각 전부 + 앞 챕터 + 앞 섹션.
import type { Theory } from "../../content/types";
import type { GlossaryEntry } from "../glossary";
import { termCtx, type TermCtx } from "../ui/terms";

/** 용어가 세워진 자리: 조각이면 [0, 조각 번호], 챕터면 [챕터 번호, 섹션 번호] */
function placeOf(t: Theory, e: GlossaryEntry): [number, number] {
  const p = e.anchor.match(/^piece-(\d+)$/);
  if (p) return [0, Number(p[1])];
  const [slug, sec] = e.anchor.split("#s");
  return [t.chapters.findIndex((c) => c.slug === slug) + 1, Number(sec)];
}

const before = (a: [number, number], b: [number, number]) => a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]);

export const ctxAtPiece = (t: Theory, k: number): TermCtx => termCtx(t, (e) => before(placeOf(t, e), [0, k]));
export const ctxAtSection = (t: Theory, chapter: number, section: number): TermCtx => termCtx(t, (e) => before(placeOf(t, e), [chapter, section]));
/** 장 전체를 다 본 뒤 (끝부분, 수식 카드 페이지) */
export const ctxAfterChapter = (t: Theory, chapter: number): TermCtx => termCtx(t, (e) => before(placeOf(t, e), [chapter, 999]));
