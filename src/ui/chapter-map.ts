// 장 지도 (R-5 FR-X-09 ②, R-6 C-33): 장마다 카드 하나. 이론 개요 끝에 둔다.
import type { Theory } from "../../content/types";
import { readChapters, readingMinutes } from "../progress";
import { h } from "./dom";
import { chapterHref } from "./formula-card";
import { chapterIcon } from "./icons";

/** 장 지도는 이론 개요 끝에만 둔다 (FR-X-09 ②, R-6 C-33 0.23: 출발 카드 없앰) */
export function chapterMap(t: Theory): HTMLElement {
  const done = readChapters(t.id);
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
  return h("ol", { class: "ch-map" }, cards);
}
