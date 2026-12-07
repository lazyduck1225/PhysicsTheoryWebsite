// 오른쪽 보조 칸 내용 (R-5 FR-W-04, R-6 C-18): 관련 수식 미니 카드(식 + 0.6c 값), 용어, 이어지는 장.
import type { Term, Theory } from "../../content/types";
import { h, url } from "./dom";
import { chapterHref, formulaHref } from "./formula-card";
import { exprStack } from "./math";

export interface RailFor {
  formulas?: string[];
  term?: Term;
  /** 이 부분에 나온, 앞에서 세운 용어 (해설 칸 "용어 풀이") */
  terms?: Term[];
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
        h("span", { class: "mini-mean" }, f.meaning),
        f.valueAt ? h("span", { class: "mini-val" }, `0.6c에서 ${f.valueAt(0.6)}`) : null,
      ),
    );
  const term = r.term ? [h("p", { class: "rail-term" }, h("b", {}, r.term.name), h("br"), r.term.plain)] : [];
  const others = (r.terms ?? []).filter((x) => x.name !== r.term?.name).map((x) => h("p", { class: "rail-term" }, h("b", {}, x.name), h("br"), x.plain));
  const chapters = (r.chapters ?? []).map((n) => h("a", { class: "rail-link", href: chapterHref(t, n) }, `${n}장 ${t.chapters[n - 1].title}`));
  return [
    { title: "관련 수식", body: minis },
    { title: "새로 나온 말", body: term },
    { title: "용어 풀이", body: others },
    { title: r.chaptersTitle ?? "이어지는 장", body: chapters },
  ];
}

/** 모음 페이지(용어집·수식 지도·개요) 해설 칸: 다른 모음 페이지로 가는 길 (FR-W-04) */
export function collectionRail(t: Theory, current: "glossary" | "formulas" | "intuitions"): { title: string; body: Node[] }[] {
  const all = [
    { key: "overview", href: url(`${t.id}/overview/`), label: `${t.title} 개요` },
    { key: "home", href: url(`${t.id}/`), label: "첫 화면: 한 문장으로 줄이면" },
    { key: "formulas", href: url(`${t.id}/formulas/`), label: "수식집" },
    { key: "glossary", href: url(`${t.id}/glossary/`), label: "용어집" },
    { key: "intuitions", href: url(`${t.id}/intuitions/`), label: "직관 모음" },
  ].filter((x) => x.key !== current);
  const chapters = t.chapters.map((c, i) => h("a", { class: "rail-link", href: chapterHref(t, i + 1) }, `${i + 1}장 ${c.title}`));
  return [
    { title: "다른 모음", body: all.map((x) => h("a", { class: "rail-link", href: x.href }, x.label)) },
    { title: "장으로 가기", body: chapters },
  ];
}

/** 글 안에 이름이 나온 용어들 (해설 칸 "용어 풀이"). known은 이 자리까지 세운 용어 */
export function termsIn(text: unknown, known: Term[]): Term[] {
  const s = JSON.stringify(text);
  return known.filter((k) => s.includes(k.name.replace(/\(.*\)$/, "").trim()));
}
