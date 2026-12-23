// S-40 용어집 (R-5 FR-T-03 0.21, R-6 C-42): 용어마다 한 줄(이름 / 일상어 설명 + 더 읽을 문장 / 처음 나온 곳 / 관련 수식). 접는 것 없이 한눈에.
// 맨 위 찾기 칸과 정렬(나온 순서 / 가나다순). 나온 순서일 때는 장마다 묶는다. 아래에 기호 줄과 "쉬운 말로 쓰는 것" 줄.
// 사이트 층(/glossary/, 이론별 묶음 + 거르개)과 이론 층(/<이론-id>/glossary/)이 같은 모양을 쓴다 (FR-X-12).
import { theories } from "../../content/theories";
import type { Still, Theory } from "../../content/types";
import { glossary, type GlossaryEntry } from "../glossary";
import { h, url } from "../ui/dom";
import { formulaHref } from "../ui/formula-card";
import { still, stillOf } from "../figures/stills";
import { basicsRail } from "../ui/rail";
import { layout, setRail } from "../ui/layout";
import { inlineMath, toTex } from "../ui/math";
import { theoryFilter } from "../ui/theory-filter";
import { pieceHref } from "../ui/pieces";

const where = (t: Theory, e: GlossaryEntry): string => {
  if (e.anchor.startsWith("piece-")) return pieceHref(t, Number(e.anchor.slice(6)));
  const [slug, sec] = e.anchor.split("#");
  return url(`${t.id}/ch/${slug}/#${sec}`);
};

/** 처음 나온 장 (0 = 이론 페이지의 한 문장) */
const chapterOf = (t: Theory, e: GlossaryEntry): number => (e.anchor.startsWith("piece-") ? 0 : t.chapters.findIndex((c) => c.slug === e.anchor.split("#")[0]) + 1);

/** 장 묶음 머리 (C-26과 같은 모양): 작은 그림(C-51) + 이름 + 개수 */
export function groupHead(pic: Still, title: string, count: number, id?: string): HTMLElement {
  return h("h3", { class: "g-head", id: id ?? null }, still(pic), h("span", {}, title), h("span", { class: "g-count" }, String(count)));
}

/** 표 모양 줄 목록 (C-42): 머리 줄 + 줄마다 칸. cols는 CSS 열 너비 이름 */
function rowTable(cls: string, head: string[], rows: HTMLElement[]): HTMLElement {
  return h("div", { class: `term-table ${cls}`, role: "table" }, h("div", { class: "tt-head", role: "row" }, head.map((c) => h("span", { role: "columnheader" }, c))), ...rows);
}

function termRow(t: Theory, e: GlossaryEntry, byId: Map<string, Theory["formulas"][number]>): HTMLElement {
  return h(
    "div",
    { class: "tt-row", role: "row", id: e.name },
    h("span", { class: "tt-name", role: "rowheader" }, e.name),
    h("span", { class: "tt-plain", role: "cell" }, e.plain, e.more ? h("span", { class: "tt-more" }, e.more) : null),
    h("span", { class: "tt-where", role: "cell" }, h("a", { href: where(t, e) }, e.firstAt)),
    h("span", { class: "tt-f", role: "cell" }, e.formulas.map((id) => h("a", { class: "tag", href: formulaHref(t.id, id) }, byId.get(id)?.code ?? id))),
  );
}

const TERM_HEAD = ["용어", "일상어 설명", "처음 나온 곳", "관련 수식"];

function theorySection(t: Theory, state: { order: "appear" | "abc"; q: string; reset: () => void }, siteLevel: boolean): HTMLElement {
  const entries = glossary(t);
  const byId = new Map(t.formulas.map((f) => [f.id, f]));
  const terms = h("div", { class: "term-groups" });
  const fill = () => {
    const q = state.q.trim().toLowerCase();
    const hit = (e: GlossaryEntry) => !q || `${e.name} ${e.plain} ${e.more ?? ""}`.toLowerCase().includes(q);
    const list = entries.filter(hit);
    if (!list.length) {
      // 찾은 말이 없을 때 (FR-T-03 0.33): 되짚어 주고, 쉬운 말로 쓰는 것이면 그 말을 알려 준다
      const plain = t.plainWords.filter((w) => w.concept.toLowerCase().includes(q));
      const reset = h("button", { type: "button", class: "btn" }, "전체 다시 보기");
      reset.addEventListener("click", () => state.reset());
      terms.replaceChildren(
        h(
          "div",
          { class: "g-empty" },
          h("p", { class: "g-empty-q" }, `“${state.q.trim()}” 검색 결과가 없습니다.`),
          plain.length
            ? plain.map((w) => h("p", {}, h("b", {}, w.concept), `: 이 사이트에서는 쉬운 말로 풀어 씁니다. “${w.siteWord}”`))
            : h("p", {}, "더 짧은 낱말로 찾거나, 아래 “이름 대신 쉬운 말로 쓰는 것”을 보세요."),
          reset,
        ),
      );
      return;
    }
    if (state.order === "abc") {
      terms.replaceChildren(rowTable("terms", TERM_HEAD, [...list].sort((a, b) => a.name.localeCompare(b.name, "ko")).map((e) => termRow(t, e, byId))));
      return;
    }
    const groups = new Map<number, GlossaryEntry[]>();
    for (const e of list) groups.set(chapterOf(t, e), [...(groups.get(chapterOf(t, e)) ?? []), e]);
    terms.replaceChildren(
      ...[...groups.keys()]
        .sort((a, b) => a - b)
        .flatMap((n) => [
          n === 0 ? groupHead("gamma", "한 문장", groups.get(n)!.length) : groupHead(stillOf(t.chapters[n - 1].lead.scene), `${n}장 ${t.chapters[n - 1].title}`, groups.get(n)!.length),
          rowTable("terms", TERM_HEAD, groups.get(n)!.map((e) => termRow(t, e, byId))),
        ]),
    );
  };
  fill();
  const sec = h(
    "section",
    { class: "collection-theory", "aria-label": t.title },
    siteLevel ? h("div", { class: "collection-head" }, h("h2", {}, t.title), h("a", { class: "btn", href: url(`${t.id}/glossary/`) }, "이 이론의 용어만 보기")) : null,
    terms,
    h("h3", { class: "sub-h" }, "기호"),
    rowTable(
      "syms",
      ["기호", "읽는 법", "뜻", "단위"],
      t.symbols.map((y) =>
        h("div", { class: "tt-row", role: "row" }, h("span", { class: "tt-name", role: "rowheader" }, inlineMath(toTex(y.sym))), h("span", { role: "cell" }, y.read), h("span", { class: "tt-plain", role: "cell" }, y.plain), h("span", { class: "tt-unit", role: "cell" }, y.unit || "—")),
      ),
    ),
    h("h3", { class: "sub-h" }, "이름 대신 쉬운 말로 쓰는 것"),
    h("p", { class: "muted" }, "아래 개념은 따로 이름을 세우지 않고, 사이트 안에서 쉬운 말로 풀어 씁니다."),
    rowTable(
      "plain",
      ["개념", "사이트에서 쓰는 말", "왜"],
      t.plainWords.map((w) => h("div", { class: "tt-row", role: "row" }, h("span", { class: "tt-name", role: "rowheader" }, w.concept), h("span", { role: "cell" }, w.siteWord), h("span", { class: "tt-plain", role: "cell" }, w.why))),
    ),
  );
  (sec as HTMLElement & { refill?: () => void }).refill = fill;
  return sec;
}

/** t가 있으면 이론 층, 없으면 사이트 층 */
export function glossaryPage(t?: Theory): void {
  const { main, rail } = t ? layout({ theory: t, nav: "glossary", wide: true, here: "용어집" }) : layout({ site: true, nav: "glossary", wide: true, here: "용어집" });
  if (t) setRail(rail, basicsRail(t, "glossary"));
  const state = { order: "appear" as "appear" | "abc", q: "", reset: () => {} };
  const list = t ? [t] : theories;
  const sections = new Map(list.map((x) => [x.id, theorySection(x, state, !t)]));
  const refill = () => sections.forEach((s) => (s as HTMLElement & { refill?: () => void }).refill?.());
  const search = h("input", { type: "search", class: "g-search", placeholder: "용어 찾기", "aria-label": "용어 찾기" });
  search.addEventListener("input", () => {
    state.q = search.value;
    refill();
  });
  state.reset = () => {
    search.value = state.q = "";
    refill();
    search.focus();
  };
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
    h("p", { class: "opening" }, t ? "이 이론에서 이름을 붙여 쓰는 말입니다. 처음 나온 곳이나 수식을 누르면 그 자리로 갑니다." : "사이트의 모든 이론에서 이름을 붙여 쓰는 말을 모았습니다. 이론을 고르면 그 이론의 말만 보입니다."),
    ...(t ? [] : [theoryFilter(sections)]),
    h("div", { class: "g-tools" }, search, h("div", { class: "g-sort", role: "group", "aria-label": "정렬" }, sortBtns)),
    ...sections.values(),
  );
  if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
}
