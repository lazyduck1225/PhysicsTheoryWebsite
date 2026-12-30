// 개요 틀 (R-5 FR-X-08·09, R-6 C-24). 묶음 개요(/<묶음-id>/)와 이론 배경(/<이론-id>/)이 같은 사실 칸·절 모양을 쓴다.
import { groups } from "../../content/groups";
import { theories, upcoming } from "../../content/theories";
import type { Overview, Theory } from "../../content/types";
import { h, url } from "../ui/dom";
import { inlineRail, layout, pager, tocFromHeads } from "../ui/layout";
import { basicsRail } from "../ui/rail";
import { figure, timeline } from "../figures";
import { createSim } from "../sims";

/** 사실 칸: 이론 첫 화면 "이 이론은"도 같은 모양을 쓴다 */
export function factsEl(o: Overview, cls = "facts"): HTMLElement {
  const withPhoto = o.facts.some((f) => f.photo);
  return h(
    "dl",
    { class: withPhoto ? `${cls} has-photo` : cls },
    o.facts.map((f) =>
      h(
        "div",
        f.photo ? { class: "fact-photo" } : {},
        h("dt", {}, f.label),
        h("dd", {}, f.value),
        f.detail ? h("dd", { class: "fact-detail" }, f.detail) : null,
        // 사진 사실 칸 (R-6 C-49, R-2 CW-65 0.12): 캡션만
        f.photo
          ? h(
              "figure",
              {},
              h("img", { src: url(f.photo.image), alt: f.photo.alt, width: "640", height: "800", loading: "lazy", decoding: "async" }),
              h("figcaption", {}, f.photo.caption),
            )
          : null,
      ),
    ),
  );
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

/** 배경 절 (FR-X-09 0.24 ①): 이론 배경 페이지 본문. 첫머리·사실 칸은 페이지 머리가 맡는다 */
export function overviewSections(t: Theory): HTMLElement[] {
  return [
    timeline(),
    ...t.overview.sections.map((s) =>
      h(
        "section",
        { class: "ov-section" },
        h("h2", { id: s.id }, s.heading),
        ...s.paras.map((p) => h("p", {}, p)),
        s.list ? h("ul", {}, s.list.map((li) => h("li", {}, li))) : null,
        s.sim ? createSim(s.sim) : null,
      ),
    ),
  ];
}

export function groupPage(id: string): void {
  const g = groups.find((x) => x.id === id)!;
  const frame = layout({ group: g.name, nav: "group", here: "개요" });
  const { main } = frame;
  const members = theories.filter((t) => t.group === g.name);
  main.append(
    h("header", { class: "page-head" }, h("h1", {}, `${g.name} 개요`)),
    // 머리 그림 (FR-X-08 0.25, R-6 C-29 ②): 제목 바로 아래
    ...(g.figure ? [figure(g.figure)].filter((x): x is HTMLElement => x !== null) : []),
    ...(members[0] ? [inlineRail(`${members[0].title}의 출발점`, () => basicsRail(members[0], "overview"))] : []),
    ...body(g.overview),
    h(
      "section",
      { class: "ov-section" },
      h("h2", { id: "theories" }, `${g.name}에 속한 이론`),
      h(
        "ul",
        { class: "theory-cards" },
        members.map((t) =>
          h(
            "li",
            { class: "theory-card" },
            h("h3", {}, h("a", { href: url(`${t.id}/`) }, t.title)),
            h("p", { class: "meta" }, t.overview.facts.find((f) => f.label === "다루는 것")?.value ?? ""),
            h("div", { class: "btn-row" }, h("a", { class: "btn primary", href: url(`${t.id}/`) }, "배경부터 읽기"), h("a", { class: "btn", href: url(`${t.id}/overview/`) }, "개요 보기")),
          ),
        ),
        upcoming
          .filter((u) => u.group === g.name)
          .map((u) => h("li", { class: "theory-card soon" }, h("h3", {}, u.title, " ", h("span", { class: "badge" }, "준비 중")), h("p", { class: "meta" }, "지금 만들고 있습니다."))),
      ),
    ),
    ...(members[0] ? [pager(undefined, { href: url(`${members[0].id}/`), label: members[0].title })] : []),
  );
  tocFromHeads(frame, main.querySelector(".page-head")!);
}
