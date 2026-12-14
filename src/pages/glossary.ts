// S-40 용어집 (R-5 FR-T-03 0.21, R-6 C-42): 용어마다 카드(이름, 일상어 설명 한 줄, 더 읽기 접힘, 꼬리표: 처음 나온 곳 · 관련 수식).
// 맨 위 찾기 칸과 정렬(나온 순서 / 가나다순). 나온 순서일 때는 장마다 묶는다. 아래에 기호 카드와 "쉬운 말로 쓰는 것" 카드.
// 사이트 층(/glossary/, 이론별 묶음 + 거르개)과 이론 층(/<이론-id>/glossary/)이 같은 모양을 쓴다 (FR-X-12).
import { theories } from "../../content/theories";
import type { Theory } from "../../content/types";
import { glossary, type GlossaryEntry } from "../glossary";
import { h, url } from "../ui/dom";
import { formulaHref } from "../ui/formula-card";
import { chapterIcon } from "../ui/icons";
import { basicsRail } from "../ui/rail";
import { layout, setRail } from "../ui/layout";
import { inlineMath, toTex } from "../ui/math";
import { theoryFilter } from "../ui/theory-filter";

const where = (t: Theory, e: GlossaryEntry): string => {
  if (e.anchor.startsWith("piece-")) return url(`${t.id}/#${e.anchor}`);
  const [slug, sec] = e.anchor.split("#");
  return url(`${t.id}/ch/${slug}/#${sec}`);
};

/** 처음 나온 장 (0 = 이론 페이지의 한 문장) */
const chapterOf = (t: Theory, e: GlossaryEntry): number => (e.anchor.startsWith("piece-") ? 0 : t.chapters.findIndex((c) => c.slug === e.anchor.split("#")[0]) + 1);

/** 장 묶음 머리 (C-26과 같은 모양): 아이콘 + 이름 + 개수 */
export function groupHead(icon: string | undefined, title: string, count: number, id?: string): HTMLElement {
  return h("h3", { class: "g-head", id: id ?? null }, chapterIcon(icon ?? "sentence", 32), h("span", {}, title), h("span", { class: "g-count" }, String(count)));
}

function termCard(t: Theory, e: GlossaryEntry, byId: Map<string, Theory["formulas"][number]>): HTMLElement {
  return h(
    "article",
    { class: "term-card", id: e.name, "data-search": `${e.name} ${e.plain} ${e.more ?? ""}`.toLowerCase() },
    h("h4", {}, e.name),
    h("p", { class: "tc-plain" }, e.plain),
    e.more ? h("details", { class: "tc-more" }, h("summary", {}, "더 읽기"), h("p", {}, e.more)) : null,
    h(
      "p",
      { class: "tags" },
      h("a", { class: "tag", href: where(t, e) }, `처음: ${e.firstAt}`),
      e.formulas.map((id) => h("a", { class: "tag", href: formulaHref(t.id, id) }, byId.get(id)?.code ?? id)),
    ),
  );
}

function theorySection(t: Theory, state: { order: "appear" | "abc"; q: string }, siteLevel: boolean): HTMLElement {
  const entries = glossary(t);
  const byId = new Map(t.formulas.map((f) => [f.id, f]));
  const terms = h("div", { class: "term-groups" });
  const fill = () => {
    const q = state.q.trim().toLowerCase();
    const hit = (e: GlossaryEntry) => !q || `${e.name} ${e.plain} ${e.more ?? ""}`.toLowerCase().includes(q);
    const list = entries.filter(hit);
    if (!list.length) {
      terms.replaceChildren(h("p", { class: "muted" }, "찾는 말이 없습니다."));
      return;
    }
    if (state.order === "abc") {
      terms.replaceChildren(h("div", { class: "term-grid" }, [...list].sort((a, b) => a.name.localeCompare(b.name, "ko")).map((e) => termCard(t, e, byId))));
      return;
    }
    const groups = new Map<number, GlossaryEntry[]>();
    for (const e of list) groups.set(chapterOf(t, e), [...(groups.get(chapterOf(t, e)) ?? []), e]);
    terms.replaceChildren(
      ...[...groups.keys()]
        .sort((a, b) => a - b)
        .flatMap((n) => [
          n === 0 ? groupHead("sentence", "한 문장", groups.get(n)!.length) : groupHead(t.chapters[n - 1].icon, `${n}장 ${t.chapters[n - 1].title}`, groups.get(n)!.length),
          h("div", { class: "term-grid" }, groups.get(n)!.map((e) => termCard(t, e, byId))),
        ]),
    );
  };
  fill();
  const sec = h(
    "section",
    { class: "collection-theory", "aria-label": t.title },
    siteLevel ? h("div", { class: "collection-head" }, h("h2", {}, t.title), h("a", { class: "btn", href: url(`${t.id}/glossary/`) }, "이 이론 용어집만")) : null,
    terms,
    h("h3", { class: "sub-h" }, "기호"),
    h(
      "div",
      { class: "sym-grid" },
      t.symbols.map((y) => h("article", { class: "sym-card" }, h("span", { class: "sym-chip" }, inlineMath(toTex(y.sym))), h("div", {}, h("b", {}, y.read), h("p", {}, y.plain), y.unit ? h("p", { class: "muted" }, `단위: ${y.unit}`) : null))),
    ),
    h("h3", { class: "sub-h" }, "이름 대신 쉬운 말로 쓰는 것"),
    h("p", { class: "muted" }, "아래 개념은 따로 이름을 세우지 않고, 사이트 안에서 쉬운 말로 풀어 씁니다."),
    h("div", { class: "term-grid" }, t.plainWords.map((w) => h("article", { class: "term-card plain" }, h("h4", {}, w.concept), h("p", { class: "tc-plain" }, `이 사이트에서는 "${w.siteWord}"`), h("p", { class: "muted" }, w.why)))),
  );
  (sec as HTMLElement & { refill?: () => void }).refill = fill;
  return sec;
}

/** t가 있으면 이론 층, 없으면 사이트 층 */
export function glossaryPage(t?: Theory): void {
  const { main, rail } = t ? layout({ theory: t, nav: "glossary", wide: true, here: "용어집" }) : layout({ site: true, nav: "glossary", wide: true, here: "용어집" });
  if (t) setRail(rail, basicsRail(t, "glossary"));
  const state = { order: "appear" as "appear" | "abc", q: "" };
  const list = t ? [t] : theories;
  const sections = new Map(list.map((x) => [x.id, theorySection(x, state, !t)]));
  const refill = () => sections.forEach((s) => (s as HTMLElement & { refill?: () => void }).refill?.());
  const search = h("input", { type: "search", class: "g-search", placeholder: "용어 찾기", "aria-label": "용어 찾기" });
  search.addEventListener("input", () => {
    state.q = search.value;
    refill();
  });
  const sortBtns = (["appear", "abc"] as const).map((key) => {
    const b = h("button", { type: "button", class: "tf-chip", "aria-pressed": String(state.order === key) }, key === "appear" ? "나온 순서" : "가나다순");
    b.addEventListener("click", () => {
      state.order = key;
      sortBtns.forEach((x, k) => x.setAttribute("aria-pressed", String((k === 0 ? "appear" : "abc") === key)));
      refill();
    });
    return b;
  });
  main.append(
    h("h1", {}, t ? `용어집: ${t.title}` : "용어집"),
    h("p", { class: "opening" }, t ? "이 이론에서 이름을 붙여 쓰는 말입니다. 꼬리표를 누르면 처음 나온 자리나 수식으로 갑니다." : "사이트의 모든 이론에서 이름을 붙여 쓰는 말을 모았습니다. 이론을 고르면 그 이론의 말만 보입니다."),
    ...(t ? [] : [theoryFilter(sections)]),
    h("div", { class: "g-tools" }, search, h("div", { class: "g-sort", role: "group", "aria-label": "정렬" }, sortBtns)),
    ...sections.values(),
  );
  if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
}
