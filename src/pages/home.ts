// S-H 사이트 홈 (R-5 FR-X-05, R-6 C-21~C-23·DS-53, screens.md 3-1). 이론이 하나여도 바로 보내지 않는다.
// 가운데 정렬 대칭 띠와 번호 세 칸은 템플릿처럼 보여서, 왼쪽 정렬 + 실제 수식 하나를 읽어 보이는 예로 바꿨다 (R-2 AVOID-07).
import { groups } from "../../content/groups";
import { site } from "../../content/site";
import { theories, upcoming } from "../../content/theories";
import { h, url } from "../ui/dom";
import { chapterHref, formulaHref } from "../ui/formula-card";
import { layout } from "../ui/layout";
import { resumeLink } from "./theory";
import { bracedTex, exprEl, inlineMath, mathEl, termLabel, toTex } from "../ui/math";

/** 머리 오른쪽: 실제 수식 하나를 기호 → 묶음 → 식 전체로 읽는 예 (C-23). 문장은 수식 데이터에서 그대로 가져온다 */
function readingExample(): HTMLElement {
  const t = theories[0];
  const f = t.formulas.find((x) => x.id === site.exampleFormula) ?? t.formulas[0];
  const parts = (f.groups ?? []).map((g) => g.part);
  const k = f.groups ? f.groups.findIndex((g) => g.part === site.exampleGroup) : -1;
  const math = k >= 0 ? mathEl(bracedTex(f.expr, parts, k).tex, { display: true, spoken: f.spoken, big: true }) : exprEl(f.expr, f.spoken, true);
  const rows: [string, Node | string][] = [
    ["기호", h("span", {}, (f.symbols ?? []).map((s, i) => [i ? " · " : "", inlineMath(toTex(s.sym)), " ", s.plain]))],
    k >= 0 ? [`묶음 ${termLabel(k)}`, h("span", {}, f.groups![k].plain)] : ["묶음", ""],
    ["식 전체", f.meaning],
  ];
  return h(
    "figure",
    { class: "reading-example" },
    h("figcaption", {}, site.exampleCaption),
    math,
    h("dl", {}, rows.map(([dt, dd]) => [h("dt", {}, dt), h("dd", {}, dd)])),
    h("a", { href: formulaHref(t.id, f.id) }, `${f.code} ${f.name} 수식 카드에서 끝까지 읽기 →`),
  );
}

export function homePage(): void {
  const { main } = layout({ home: true });
  const first = theories[0];
  const band = (cls: string, ...kids: Parameters<typeof h>[2][]) => h("section", { class: `band ${cls}` }, h("div", { class: "band-inner" }, ...kids));
  // 홈 대배너 (FR-X-10, C-30): 실제 사진 + 어두운 띠 + 캡션·출처. 사진이 없으면 짙은 단색 띠
  const b = site.banner;
  const img = h("img", { class: "banner-img", src: url(b.image), alt: b.alt, decoding: "async", fetchpriority: "high" });
  const banner = h(
    "section",
    { class: "home-banner" },
    img,
    h(
      "div",
      { class: "banner-inner" },
      h("h1", { class: "site-definition" }, site.definition),
      h("p", { class: "site-lead" }, site.lead),
      h(
        "div",
        { class: "btn-row" },
        h("a", { class: "btn primary", href: url(`${first.id}/`) }, `${first.title} 시작하기`),
        h("a", { class: "btn on-dark", href: url(`${first.id}/overview/`) }, "개요부터 읽기"),
        resumeLink(first)?.querySelector("a")?.cloneNode(true) as HTMLElement | undefined,
      ),
    ),
    h(
      "p",
      { class: "banner-caption" },
      b.caption,
      " ",
      h("span", { class: "credit" }, "사진: ", h("a", { href: b.source }, b.credit), ` · ${b.license}`),
    ),
  );
  img.addEventListener("error", () => banner.classList.add("no-photo"));
  main.append(
    banner,
    band("band-light site-hero", h("div", { class: "hero-text" }, h("h2", { class: "band-title" }, "수식을 읽는다는 것"), h("p", { class: "site-lead" }, "기호 하나하나가 무엇인지, 몇 글자씩 묶으면 무슨 뜻인지, 식 전체가 무엇을 말하는지 차례로 읽습니다.")), readingExample()),
    band(
      "band-gray",
      h("h2", { id: "theories", class: "band-title" }, site.theoriesHeading),
      h(
        "ul",
        { class: "theory-list" },
        theories.map((t) => {
          const g = groups.find((x) => x.name === t.group);
          return h(
            "li",
            {},
            h("p", { class: "eyebrow" }, g ? h("a", { href: url(`${g.id}/`) }, t.group) : t.group),
            h("h3", {}, h("a", { href: url(`${t.id}/`) }, t.title)),
            h("p", { class: "sentence-quote" }, `“${t.sentence}”`),
            h("ol", { class: "chapter-list" }, t.chapters.map((c, i) => h("li", {}, h("a", { href: chapterHref(t, i + 1) }, `${i + 1}장 ${c.title}`)))),
            h(
              "div",
              { class: "btn-row" },
              h("a", { class: "btn primary", href: url(`${t.id}/`), "aria-label": `${t.title} 시작하기` }, "시작하기"),
              h("a", { class: "btn", href: url(`${t.id}/overview/`) }, "개요"),
              h("a", { class: "btn", href: url(`${t.id}/formulas/`) }, `수식집 (${t.formulas.length}개)`),
              h("a", { class: "btn", href: url(`${t.id}/intuitions/`) }, "직관 모음"),
            ),
          );
        }),
      ),
      upcoming.length ? h("p", { class: "soon-line" }, upcoming.map((u, i) => [i ? ", " : "", h("b", {}, u.title)]), ` ${site.upcomingNote}`) : null,
    ),
    band(
      "band-light",
      h("h2", { class: "band-title" }, site.verifyHeading),
      h("p", { class: "band-lead" }, site.verifyText),
      h("p", {}, h("a", { href: url("about/") + "#verify" }, "검증 방식 자세히 →")),
    ),
  );
}
