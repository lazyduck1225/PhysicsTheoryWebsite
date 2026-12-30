// 장 목록 (R-5 FR-X-05 ②·FR-X-09 ②, R-6 C-33 0.43): 장마다 한 줄. 사이트 홈과 이론 개요 끝이 같이 쓴다.
import type { Theory } from "../../content/types";
import { readChapters, readingMinutes } from "../progress";
import { h } from "./dom";
import { chapterHref } from "./hrefs";
import { chapterIcon } from "./icons";

export function chapterMap(t: Theory): HTMLElement {
  const done = readChapters(t.id);
  return h(
    "ol",
    { class: "ch-list" },
    t.chapters.map((c, i) =>
      h(
        "li",
        {},
        h(
          "a",
          { class: "ch-row", href: chapterHref(t, i + 1) },
          h("span", { class: "ch-row-n" }, `${i + 1}장`),
          chapterIcon(c.icon, 40),
          h("span", { class: "ch-row-text" }, h("span", { class: "ch-row-title" }, c.title), h("span", { class: "ch-row-q" }, c.sections[0]?.blocks.question ?? "")),
          h("span", { class: "ch-row-meta" }, h("span", {}, `약 ${readingMinutes(c)}분`), h("span", { class: done.has(i + 1) ? "ch-read" : "" }, done.has(i + 1) ? "✓ 읽음" : "아직 안 읽음")),
        ),
      ),
    ),
  );
}
