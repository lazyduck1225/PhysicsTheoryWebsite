// S-41 직관 모음집 (R-5 FR-T-04, R-6 C-26): 첫 화면과 각 장의 직관 충돌 블록을 원고 데이터에서 그대로 모은다.
// 따로 쓰는 문장은 없다. 원고를 고치면 여기도 저절로 바뀐다.
import type { Blocks, Theory } from "../../content/types";
import { pairCells } from "../ui/blocks";
import { h, url } from "../ui/dom";
import { chapterHref } from "../ui/formula-card";
import { layout, setRail } from "../ui/layout";
import { circled } from "../ui/math";
import { basicsRail } from "../ui/rail";

interface Card {
  question: string;
  clash: Blocks["clash"];
  where: string;
  href: string;
}

export function intuitionsPage(t: Theory): void {
  const { main, rail } = layout({ theory: t, nav: "intuitions", here: "직관 모음" });
  setRail(rail, basicsRail(t, "intuitions"));
  const groups: { id: string; title: string; cards: Card[] }[] = [
    {
      id: "first",
      title: "첫 화면",
      cards: t.pieces.map((p, k) => ({ question: p.blocks.question, clash: p.blocks.clash, where: `첫 화면 ${circled(k)} ${p.topic}`, href: url(`${t.id}/#piece-${k + 1}`) })),
    },
    ...t.chapters.map((c, i) => ({
      id: c.slug,
      title: `${i + 1}장 ${c.title}`,
      cards: c.sections.map((s, j) => ({ question: s.blocks.question, clash: s.blocks.clash, where: `${i + 1}장 ${j + 1}절 ${s.title}`, href: `${chapterHref(t, i + 1)}#s${j + 1}` })),
    })),
  ];
  const count = groups.reduce((n, g) => n + g.cards.length, 0);
  main.append(
    h("h1", {}, "직관 모음"),
    h(
      "p",
      { class: "opening" },
      `이 이론에서 상식과 부딪히는 곳 ${count}군데를 한곳에 모았습니다. 왼쪽은 흔히 하는 생각, 오른쪽은 실제로 재면 나오는 것, 아래 한 줄은 둘이 어디서 갈리는지입니다. 카드 아래 링크를 누르면 그 내용이 나온 자리로 갑니다.`,
    ),
    // 장별 바로가기 (FR-T-04 0.20): 긴 목록에서 원하는 장으로 바로 간다
    h("nav", { class: "jump-row", "aria-label": "장별 바로가기" }, h("ul", {}, groups.map((g) => h("li", {}, h("a", { href: `#g-${g.id}` }, `${g.title} ${g.cards.length}`))))),
    ...groups.flatMap((g) => [
      h("h2", { id: `g-${g.id}` }, g.title),
      ...g.cards.map((c) =>
        h(
          "article",
          { class: "icard" },
          h("p", { class: "q" }, c.question),
          h("div", { class: "clash" }, ...pairCells(c.clash.intuition, c.clash.theory)),
          h("p", { class: "gap" }, c.clash.gap),
          h("a", { href: c.href }, `${c.where}에서 보기 →`),
        ),
      ),
    ]),
  );
}
