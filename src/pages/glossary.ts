// S-40 용어집 (R-5 FR-T-03, screens.md 9절): 용어 / 일상어 설명 / 처음 나온 곳 / 관련 수식. 가나다순·등장순 토글.
// 아래에 기호 표(R-3 2절)와 "이 사이트에서 쓰는 말"(용어로 세우지 않은 개념).
import type { Theory } from "../../content/types";
import { glossary, type GlossaryEntry } from "../glossary";
import { h, url } from "../ui/dom";
import { formulaHref } from "../ui/formula-card";
import { collectionRail } from "../ui/rail";
import { layout, setRail } from "../ui/layout";
import { inlineMath, toTex } from "../ui/math";

const where = (t: Theory, e: GlossaryEntry): string => {
  if (e.anchor.startsWith("piece-")) return url(`${t.id}/#${e.anchor}`);
  const [slug, sec] = e.anchor.split("#");
  return url(`${t.id}/ch/${slug}/#${sec}`);
};

export function glossaryPage(t: Theory): void {
  const { main, rail } = layout({ theory: t, nav: "glossary", wide: true, here: "용어집" });
  setRail(rail, collectionRail(t, "glossary"));
  const entries = glossary(t);
  const byId = new Map(t.formulas.map((f) => [f.id, f]));
  const body = h("tbody", {});
  let order: "appear" | "abc" = "appear";
  const fill = () => {
    const list = order === "abc" ? [...entries].sort((a, b) => a.name.localeCompare(b.name, "ko")) : entries;
    body.replaceChildren(
      ...list.map((e) =>
        h(
          "tr",
          { id: e.name },
          h("th", { scope: "row" }, e.name),
          h("td", {}, e.plain, e.more ? h("div", { class: "muted" }, e.more) : null),
          h("td", {}, h("a", { href: where(t, e) }, e.firstAt)),
          h("td", {}, e.formulas.map((id, k) => [k ? ", " : "", h("a", { href: formulaHref(t.id, id) }, byId.get(id)?.code ?? id)])),
        ),
      ),
    );
  };
  const sortBtns = (["appear", "abc"] as const).map((key) => {
    const b = h("button", { type: "button", class: "btn", "aria-pressed": String(order === key) }, key === "appear" ? "나온 순서" : "가나다순");
    b.addEventListener("click", () => {
      order = key;
      sortBtns.forEach((x, k) => x.setAttribute("aria-pressed", String((k === 0 ? "appear" : "abc") === key)));
      fill();
    });
    return b;
  });
  fill();

  main.append(
    h("h1", {}, `용어집: ${t.title}`),
    h("p", {}, "이 사이트에서 이름을 붙여 쓰는 말입니다. 처음 나온 곳을 누르면 그 자리로 갑니다."),
    h("div", { class: "btn-row", role: "group", "aria-label": "정렬" }, sortBtns),
    h(
      "div",
      { class: "table-wrap" },
      h(
        "table",
        { class: "glossary" },
        h("thead", {}, h("tr", {}, ["용어", "일상어 설명", "처음 나온 곳", "관련 수식"].map((c) => h("th", { scope: "col" }, c)))),
        body,
      ),
    ),
    h("h2", {}, "기호"),
    h(
      "div",
      { class: "table-wrap" },
      h(
        "table",
        { class: "glossary" },
        h("thead", {}, h("tr", {}, ["기호", "읽는 법", "뜻", "단위"].map((c) => h("th", { scope: "col" }, c)))),
        h("tbody", {}, t.symbols.map((s) => h("tr", {}, h("th", { scope: "row" }, inlineMath(toTex(s.sym))), h("td", {}, s.read), h("td", {}, s.plain), h("td", {}, s.unit)))),
      ),
    ),
    h("h2", {}, "이름 대신 쉬운 말로 쓰는 것"),
    h("p", {}, "아래 개념은 따로 이름을 세우지 않고, 사이트 안에서 쉬운 말로 풀어 씁니다."),
    h(
      "div",
      { class: "table-wrap" },
      h(
        "table",
        { class: "glossary" },
        h("thead", {}, h("tr", {}, ["개념", "사이트에서 쓰는 말", "왜"].map((c) => h("th", { scope: "col" }, c)))),
        h("tbody", {}, t.plainWords.map((w) => h("tr", {}, h("th", { scope: "row" }, w.concept), h("td", {}, w.siteWord), h("td", {}, w.why)))),
      ),
    ),
  );
  if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
}
