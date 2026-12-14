// 장 지도 (R-5 FR-X-05 ③·FR-X-09 ③, R-6 C-33): 장마다 카드 하나. 홈과 이론 페이지가 같이 쓴다.
import { site } from "../../content/site";
import type { Theory } from "../../content/types";
import { readChapters, readingMinutes } from "../progress";
import { h, url } from "./dom";
import { chapterHref } from "./formula-card";
import { chapterIcon } from "./icons";

/** first: 맨 앞에 이론 소개 카드를 둘지 (PC-06 맥락 먼저). 이론 소개 페이지 안에서는 두지 않는다 */
export function chapterMap(t: Theory, first = true): HTMLElement {
  const done = readChapters(t.id);
  const head = first
    ? h(
        "li",
        {},
        h(
          "a",
          { class: "ch-card first", href: url(`${t.id}/`) },
          h("span", { class: "ch-card-top" }, chapterIcon("sentence", 40), h("span", { class: "ch-num" }, "출발")),
          h("span", { class: "ch-card-title" }, `${t.title} 소개`),
          h("span", { class: "ch-card-q" }, site.home.firstCard),
        ),
      )
    : null;
  const cards = t.chapters.map((c, i) =>
    h(
      "li",
      {},
      h(
        "a",
        { class: "ch-card", href: chapterHref(t, i + 1) },
        h("span", { class: "ch-card-top" }, chapterIcon(c.icon, 40), h("span", { class: "ch-num" }, `${i + 1}장`)),
        h("span", { class: "ch-card-title" }, c.title),
        h("span", { class: "ch-card-q" }, c.sections[0]?.blocks.question ?? ""),
        h("span", { class: "ch-card-foot" }, `약 ${readingMinutes(c)}분`, done.has(i + 1) ? h("span", { class: "ch-read" }, "✓ 읽음") : null),
      ),
    ),
  );
  return h("ol", { class: "ch-map" }, head, cards);
}
