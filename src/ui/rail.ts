// 오른쪽 보조 칸 내용 (R-5 FR-W-04, R-6 C-18): 관련 수식 미니 카드(식 + 0.6c 값), 용어, 이어지는 장.
import type { Term, Theory } from "../../content/types";
import { h } from "./dom";
import { chapterHref, formulaHref } from "./formula-card";
import { exprStack } from "./math";

export interface RailFor {
  formulas?: string[];
  term?: Term;
  chapters?: number[];
  /** "이어지는 장" 대신 쓸 제목 */
  chaptersTitle?: string;
}

export function railFor(t: Theory, r: RailFor): { title: string; body: Node[] }[] {
  const byId = new Map(t.formulas.map((f) => [f.id, f]));
  const minis = (r.formulas ?? [])
    .map((id) => byId.get(id))
    .filter((f) => f !== undefined)
    .map((f) =>
      h(
        "a",
        { class: "mini", href: formulaHref(t.id, f.id) },
        h("span", { class: "mini-head" }, h("b", {}, f.code), ` ${f.name}`),
        exprStack(f.expr, f.spoken),
        f.valueAt ? h("span", { class: "mini-val" }, `0.6c에서 ${f.valueAt(0.6)}`) : null,
      ),
    );
  const term = r.term ? [h("p", { class: "rail-term" }, h("b", {}, r.term.name), h("br"), r.term.plain)] : [];
  const chapters = (r.chapters ?? []).map((n) => h("a", { class: "rail-link", href: chapterHref(t, n) }, `${n}장 ${t.chapters[n - 1].title}`));
  return [
    { title: "관련 수식", body: minis },
    { title: "새로 나온 말", body: term },
    { title: r.chaptersTitle ?? "이어지는 장", body: chapters },
  ];
}
