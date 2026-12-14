// 개요 페이지 (R-5 FR-X-08·09, R-6 C-24). 묶음 개요(/<묶음-id>/)와 이론 개요(/<이론-id>/overview/)가 같은 틀을 쓴다.
import { groups } from "../../content/groups";
import { theories, upcoming } from "../../content/theories";
import type { Overview, Theory } from "../../content/types";
import { h, url } from "../ui/dom";
import { layout, pager, setRail } from "../ui/layout";
import { basicsRail } from "../ui/rail";
import { timeline } from "../figures";

/** 사실 칸: 이론 첫 화면 "이 이론은"도 같은 모양을 쓴다 */
export function factsEl(o: Overview, cls = "facts"): HTMLElement {
  return h("dl", { class: cls }, o.facts.map((f) => h("div", {}, h("dt", {}, f.label), h("dd", {}, f.value))));
}

function body(o: Overview, withTimeline = false): HTMLElement[] {
  return [
    h("p", { class: "opening" }, o.lead),
    factsEl(o),
    ...(withTimeline ? [timeline()] : []),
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

/** 배경 (FR-X-09 0.22 ②, PC-06 맥락 먼저): 이론 소개 페이지에서 한 문장보다 먼저 온다. 첫머리·사실 칸은 페이지 머리가 맡는다 */
export function overviewSections(t: Theory): HTMLElement[] {
  return [
    h("h2", { id: "about", class: "about-h" }, "먼저, 배경"),
    timeline(),
    ...t.overview.sections.map((s) =>
      h(
        "section",
        { class: "ov-section" },
        h("h3", { id: s.id }, s.heading),
        ...s.paras.map((p) => h("p", {}, p)),
        s.list ? h("ul", {}, s.list.map((li) => h("li", {}, li))) : null,
      ),
    ),
  ];
}

/** 옛 주소 /<이론-id>/overview/ (FR-X-09): 이론 소개 페이지 배경으로 넘긴다 */
export function overviewPage(t: Theory): void {
  location.replace(url(`${t.id}/`) + location.search + "#about");
}

export function groupPage(id: string): void {
  const g = groups.find((x) => x.id === id)!;
  const { main, rail } = layout({ group: g.name, nav: "group", here: "개요" });
  const members = theories.filter((t) => t.group === g.name);
  if (members[0]) setRail(rail, basicsRail(members[0], "overview"));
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
            h("h3", {}, h("a", { href: url(`${t.id}/`) }, t.title)),
            h("p", { class: "meta" }, t.overview.facts.find((f) => f.label === "다루는 것")?.value ?? ""),
            h("div", { class: "btn-row" }, h("a", { class: "btn primary", href: url(`${t.id}/`) }, "시작하기"), h("a", { class: "btn", href: url(`${t.id}/#about`) }, "개요 읽기")),
          ),
        ),
        upcoming
          .filter((u) => u.group === g.name)
          .map((u) => h("li", { class: "theory-card soon" }, h("h3", {}, u.title, " ", h("span", { class: "badge" }, "준비 중")), h("p", { class: "meta" }, "지금 만들고 있습니다."))),
      ),
    ),
    ...(members[0] ? [pager(undefined, { href: url(`${members[0].id}/`), label: members[0].title })] : []),
  );
}
