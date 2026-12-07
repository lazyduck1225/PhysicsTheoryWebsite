// S-H 사이트 홈 (R-5 FR-X-05, R-6 C-21~C-23·DS-53, screens.md 3-1). 이론이 하나여도 바로 보내지 않는다.
import { groups } from "../../content/groups";
import { site } from "../../content/site";
import { theories, upcoming } from "../../content/theories";
import { h, url } from "../ui/dom";
import { layout, SITE_NAME } from "../ui/layout";

export function homePage(): void {
  const { main } = layout({ home: true });
  const first = theories[0];
  const band = (cls: string, ...kids: Parameters<typeof h>[2][]) => h("section", { class: `band ${cls}` }, h("div", { class: "band-inner" }, ...kids));
  main.append(
    band(
      "band-light site-hero",
      h("p", { class: "eyebrow" }, SITE_NAME),
      h("h1", { class: "site-definition" }, site.definition),
      h("p", { class: "site-lead" }, site.lead),
      h(
        "div",
        { class: "btn-row center" },
        h("a", { class: "btn primary", href: url(`${first.id}/`) }, `${first.title} 시작하기`),
        h("a", { class: "btn", href: url("about/") + "#verify" }, "검증 방식"),
      ),
    ),
    band(
      "band-gray",
      h("h2", { id: "theories", class: "band-title" }, site.theoriesHeading),
      h(
        "ul",
        { class: "theory-cards" },
        theories.map((t) =>
          h(
            "li",
            { class: "theory-card" },
            h("p", { class: "eyebrow" }, ((g) => (g ? h("a", { href: url(`${g.id}/`) }, `${t.group} 개요`) : t.group))(groups.find((x) => x.name === t.group))),
            h("h3", {}, h("a", { href: url(`${t.id}/`) }, t.title)),
            h("p", { class: "sentence-quote" }, `“${t.sentence}”`),
            h("p", { class: "meta" }, `${t.chapters.length}장 · 수식 ${t.formulas.length}개 · 시뮬레이터로 직접 돌려 보기`),
            h(
              "div",
              { class: "btn-row" },
              h("a", { class: "btn primary", href: url(`${t.id}/`), "aria-label": `${t.title} 시작하기` }, "시작하기"),
              h("a", { class: "btn", href: url(`${t.id}/overview/`) }, "개요 먼저 읽기"),
            ),
          ),
        ),
        upcoming.map((u) =>
          h(
            "li",
            { class: "theory-card soon" },
            h("p", { class: "eyebrow" }, u.group),
            h("h3", {}, u.title, " ", h("span", { class: "badge" }, "준비 중")),
            h("p", { class: "meta" }, site.upcomingNote),
          ),
        ),
      ),
    ),
    band(
      "band-light",
      h("h2", { class: "band-title" }, site.readHeading),
      h("p", { class: "band-lead" }, site.readLead),
      h(
        "ol",
        { class: "steps3" },
        site.steps.map((s, i) => h("li", {}, h("span", { class: "n", "aria-hidden": "true" }, String(i + 1)), h("b", {}, s.name), h("p", {}, s.text))),
      ),
    ),
    band(
      "band-gray",
      h("h2", { class: "band-title" }, site.verifyHeading),
      h("p", { class: "band-lead" }, site.verifyText),
      h("p", { class: "center" }, h("a", { class: "btn", href: url("about/") + "#verify" }, "검증 방식 자세히")),
    ),
  );
}
