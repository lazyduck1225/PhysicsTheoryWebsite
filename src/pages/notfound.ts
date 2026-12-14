// S-404 찾을 수 없음 (R-5 FR-W-08): 사이트 틀 + 한 줄 안내 + 홈·처음부터 읽기·수식집 + 첫 이론 장 목록.
import { site } from "../../content/site";
import { theories } from "../../content/theories";
import { h, url } from "../ui/dom";
import { chapterIcon } from "../ui/icons";
import { layout } from "../ui/layout";
import { character } from "../ui/characters";

export function notFoundPage(): void {
  const { main } = layout({ home: true });
  const t = theories[0];
  const nf = site.notFound;
  main.append(
    h(
      "section",
      { class: "band band-light notfound" },
      h(
        "div",
        { class: "band-inner" },
        h("div", { class: "nf-chr" }, character("ground", "think", 56), character("train", "wow", 56)),
        h("p", { class: "band-tag" }, "404"),
        h("h1", { class: "band-title" }, nf.title),
        h("p", { class: "band-lead" }, nf.body),
        h(
          "p",
          { class: "notfound-actions" },
          h("a", { class: "btn primary", href: url("") }, nf.home),
          h("a", { class: "btn", href: url(`${t.id}/`) }, nf.start),
          h("a", { class: "btn", href: url(`${t.id}/formulas/`) }, nf.formulas),
        ),
        h("h2", { class: "notfound-h" }, `${t.title} ${nf.chapters}`),
        h(
          "ol",
          { class: "notfound-list" },
          t.chapters.map((c, k) => h("li", {}, h("a", { href: url(`${t.id}/ch/${c.slug}/`) }, chapterIcon(c.icon ?? "sentence", 20), ` ${k + 1}장 ${c.title}`))),
        ),
      ),
    ),
  );
}
