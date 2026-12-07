// 개요 페이지 (R-5 FR-X-08·09, R-6 C-24). 묶음 개요(/<묶음-id>/)와 이론 개요(/<이론-id>/overview/)가 같은 틀을 쓴다.
import { groups } from "../../content/groups";
import { theories, upcoming } from "../../content/theories";
import type { Overview, Theory } from "../../content/types";
import { h, url } from "../ui/dom";
import { layout, pager, setRail } from "../ui/layout";

/** 사실 칸: 이론 첫 화면 "이 이론은"도 같은 모양을 쓴다 */
export function factsEl(o: Overview, cls = "facts"): HTMLElement {
  return h("dl", { class: cls }, o.facts.map((f) => h("div", {}, h("dt", {}, f.label), h("dd", {}, f.value))));
}

/** 해설 칸: 차례(DS-55 ⑤, 본문에서 뺌)와 관련 페이지 (FR-W-04) */
function overviewRail(rail: HTMLElement, o: Overview, related: { href: string; label: string }[]): void {
  setRail(rail, [
    { title: "이 페이지 차례", body: [h("ol", { class: "rail-toc" }, o.sections.map((s) => h("li", {}, h("a", { href: `#${s.id}` }, s.heading))))] },
    { title: "이어서 볼 곳", body: related.map((r) => h("a", { class: "rail-link", href: r.href }, r.label)) },
  ]);
}

function body(o: Overview): HTMLElement[] {
  return [
    h("p", { class: "opening" }, o.lead),
    factsEl(o),
    ...o.sections.map((s) =>
      h(
        "section",
        { class: "ov-section" },
        h("h2", { id: s.id }, s.heading),
        ...s.paras.map((p) => h("p", {}, p)),
        s.list ? h("ul", {}, s.list.map((li) => h("li", {}, li))) : null,
      ),
    ),
  ];
}

export function overviewPage(t: Theory): void {
  const { main, rail } = layout({ theory: t, nav: "overview", here: "개요" });
  overviewRail(rail, t.overview, [
    { href: url(`${t.id}/`), label: "첫 화면: 한 문장으로 줄이면" },
    { href: url(`${t.id}/formulas/`), label: "수식집" },
    { href: url(`${t.id}/glossary/`), label: "용어집" },
    { href: url(`${t.id}/intuitions/`), label: "직관 모음" },
  ]);
  main.append(
    h("header", { class: "page-head" }, h("h1", {}, `${t.title} 개요`)),
    ...body(t.overview),
    pager(undefined, { href: url(`${t.id}/`), label: "첫 화면: 한 문장으로 줄이면" }),
  );
}

export function groupPage(id: string): void {
  const g = groups.find((x) => x.id === id)!;
  const { main, rail } = layout({ group: g.name, nav: "group", here: "개요" });
  const members = theories.filter((t) => t.group === g.name);
  overviewRail(rail, g.overview, members.map((t) => ({ href: url(`${t.id}/overview/`), label: `${t.title} 개요` })));
  main.append(
    h("header", { class: "page-head" }, h("h1", {}, `${g.name} 개요`)),
    ...body(g.overview),
    h(
      "section",
      { class: "ov-section" },
      h("h2", { id: "theories" }, `${g.name}에 든 이론`),
      h(
        "ul",
        { class: "theory-cards" },
        members.map((t) =>
          h(
            "li",
            { class: "theory-card" },
            h("h3", {}, h("a", { href: url(`${t.id}/overview/`) }, t.title)),
            h("p", { class: "meta" }, t.overview.facts.find((f) => f.label === "다루는 것")?.value ?? ""),
            h("div", { class: "btn-row" }, h("a", { class: "btn primary", href: url(`${t.id}/overview/`) }, "개요 읽기"), h("a", { class: "btn", href: url(`${t.id}/`) }, "첫 화면")),
          ),
        ),
        upcoming
          .filter((u) => u.group === g.name)
          .map((u) => h("li", { class: "theory-card soon" }, h("h3", {}, u.title, " ", h("span", { class: "badge" }, "준비 중")), h("p", { class: "meta" }, "지금 만들고 있습니다."))),
      ),
    ),
    ...(members[0] ? [pager(undefined, { href: url(`${members[0].id}/overview/`), label: `${members[0].title} 개요` })] : []),
  );
}
