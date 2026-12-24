// S-41 직관 모음집 (R-5 FR-T-04 0.21, R-6 C-26): 이론 페이지와 각 장의 직관 충돌 블록을 원고 데이터에서 그대로 모은다.
// 따로 쓰는 문장은 없다. 원고를 고치면 여기도 저절로 바뀐다. 사이트 층(/intuitions/)은 이론별로 묶고 거르개를 단다 (FR-X-12).
import { theories } from "../../content/theories";
import type { Blocks, Still, Theory } from "../../content/types";
import { stillOf } from "../figures/stills";
import { pairCells } from "../ui/blocks";
import { h, url } from "../ui/dom";
import { chapterHref } from "../ui/formula-card";
import { layout, setRail } from "../ui/layout";
import { circled } from "../ui/math";
import { basicsRail } from "../ui/rail";
import { rich } from "../ui/terms";
import { theoryFilter } from "../ui/theory-filter";
import { groupHead } from "./glossary";
import { pieceHref } from "../ui/pieces";

interface Card {
  question: string;
  clash: Blocks["clash"];
  where: string;
  href: string;
}

function groupsOf(t: Theory): { id: string; pic: Still; title: string; cards: Card[] }[] {
  return [
    {
      id: `${t.id}-first`,
      pic: "gamma" as const,
      title: "한 문장",
      cards: t.pieces.map((p, k) => ({ question: p.blocks.question, clash: p.blocks.clash, where: `한 문장 ${circled(k)} ${p.topic}`, href: pieceHref(t, k + 1) })),
    },
    ...t.chapters.map((c, i) => ({
      id: `${t.id}-${c.slug}`,
      pic: stillOf(c.lead.scene),
      title: `${i + 1}장 ${c.title}`,
      cards: c.sections.map((s, j) => ({ question: s.blocks.question, clash: s.blocks.clash, where: `${i + 1}장 ${j + 1}절 ${s.title}`, href: `${chapterHref(t, i + 1)}#s${j + 1}` })),
    })),
  ];
}

function theorySection(t: Theory, siteLevel: boolean): HTMLElement {
  const groups = groupsOf(t);
  return h(
    "section",
    { class: "collection-theory", "aria-label": t.title },
    siteLevel ? h("div", { class: "collection-head" }, h("h2", {}, t.title), h("a", { class: "btn", href: url(`${t.id}/intuitions/`) }, "이 이론의 직관만 보기")) : null,
    // 장별 바로가기 (FR-T-04 0.20): 알약 칩 줄
    h("nav", { class: "jump-row", "aria-label": `${t.title} 장별 바로가기` }, h("ul", {}, groups.map((g) => h("li", {}, h("a", { href: `#g-${g.id}` }, g.title, h("span", { class: "g-count" }, String(g.cards.length))))))),
    ...groups.flatMap((g) => [
      groupHead(g.pic, g.title, g.cards.length, `g-${g.id}`),
      ...g.cards.map((c) =>
        h(
          "article",
          { class: "icard" },
          h("p", { class: "q" }, c.question),
          h("div", { class: "clash" }, ...pairCells(rich(c.clash.intuition), rich(c.clash.theory))),
          h("p", { class: "gap" }, c.clash.gap),
          h("a", { href: c.href }, `${c.where}에서 보기 →`),
        ),
      ),
    ]),
  );
}

/** t가 있으면 이론 층, 없으면 사이트 층 */
export function intuitionsPage(t?: Theory): void {
  const { main, rail } = t ? layout({ theory: t, nav: "intuitions", here: "직관 모음" }) : layout({ site: true, nav: "intuitions", here: "직관 모음" });
  if (t) setRail(rail, basicsRail(t, "intuitions"));
  const list = t ? [t] : theories;
  const count = list.reduce((n, x) => n + groupsOf(x).reduce((m, g) => m + g.cards.length, 0), 0);
  const sections = new Map(list.map((x) => [x.id, theorySection(x, !t)]));
  main.append(
    h("h1", {}, "직관 모음"),
    h(
      "p",
      { class: "opening" },
      `${t ? "이 이론" : "사이트의 이론들"}에서 상식과 부딪히는 곳 ${count}군데를 한곳에 모았습니다. 왼쪽은 흔히 하는 생각, 오른쪽은 실제로 재면 나오는 것, 아래 한 줄은 둘이 어디서 갈리는지입니다.`,
    ),
    ...(t ? [] : [theoryFilter(sections)]),
    ...sections.values(),
  );
}
