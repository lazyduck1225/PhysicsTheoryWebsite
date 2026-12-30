// S-H 사이트 홈 (R-5 FR-X-05 0.44, R-6 DS-53·C-30·C-33·C-46, screens.md 3-1).
// 머리 배너(라임) → 장 목록(흰) → 다시 찾아볼 곳(회청). 숫자는 모두 콘텐츠 데이터에서 센다.
import { site } from "../../content/site";
import { theories, upcoming } from "../../content/theories";
import type { Theory } from "../../content/types";
import { glossary } from "../glossary";
import { h, url } from "../ui/dom";
import { layout } from "../ui/layout";
import { heroClock } from "../figures/hero-clock";
import { chapterMap } from "../ui/chapter-map";
import { readChapters, readCountText } from "../progress";
import { chapterHref } from "../ui/hrefs";
import { resumeSpot } from "../ui/resume";

/** 핵심 수식 (R-4 5절 F1~F5) */
const core = (t: Theory) => t.formulas.filter((f) => /^F\d$/.test(f.code));
/** 직관 충돌 수 (조각 + 장의 절) */
const clashCount = (t: Theory) => t.pieces.length + t.chapters.reduce((n, c) => n + c.sections.length, 0);

/** 띠 머리 (DS-53): 제목 + 한 줄 소개 */
const bandHead = (title: string, ...lead: (Node | string)[]): HTMLElement => h("div", { class: "band-head" }, h("h2", {}, title), lead.length ? h("p", { class: "band-lead" }, ...lead) : null);

/** 다시 찾아볼 곳 (FR-X-05 ③, C-46): 사이트 전체 모음 셋. 개수는 데이터에서 센다 */
function lookup(): HTMLElement {
  const sum = (f: (t: Theory) => number) => theories.reduce((n, t) => n + f(t), 0);
  const row = (key: keyof typeof site.home.lookup, label: string, n: number) =>
    h("li", {}, h("a", { href: url(`${key}/`) }, label), h("p", {}, site.home.lookup[key].replace("{n}", String(n))));
  return h(
    "div",
    { class: "lookup" },
    h("ul", {}, row("formulas", "수식집", sum((t) => core(t).length)), row("glossary", "용어집", sum((t) => glossary(t).length)), row("intuitions", "직관 모음", sum(clashCount))),
  );
}

/** 장 목록 (FR-X-05 ② 0.44, C-33): 읽을 수 있는 이론마다. 준비 중 이론은 맨 아래 한 줄로 한 번만 */
function chapterLists(): Node[] {
  return [
    ...theories.map((t) => {
      const done = readChapters(t.id).size;
      return h(
        "section",
        { class: "home-theory" },
        bandHead(t.title, t.sentence),
        h("p", { class: "home-count" }, done ? readCountText(t.chapters.length, done) : `${t.chapters.length}개 장`, " · ", h("a", { href: url(`${t.id}/overview/`) }, "이 문장을 부분마다 풀어 보기")),
        chapterMap(t),
      );
    }),
    ...upcoming.map((u) => h("p", { class: "home-soon" }, h("span", { class: "badge" }, "준비 중"), h("b", {}, u.title), u.teaser ? ` ${u.teaser}` : "")),
  ];
}

export function homePage(): void {
  const { main } = layout({ home: true });
  const first = theories[0];
  const spot = resumeSpot(first);
  const band = (cls: string, ...kids: Parameters<typeof h>[2][]) => h("section", { class: `band ${cls}` }, h("div", { class: "band-inner" }, ...kids));
  // ① 머리 (FR-X-11, R-6 C-30): 머리 문구 + 리드 + 시작 버튼 둘(0.41), 오른쪽 체험 무대
  const head = h(
    "section",
    { class: "home-head" },
    h(
      "div",
      { class: "home-head-inner" },
      h(
        "div",
        { class: "home-head-text" },
        // 정의 문장은 쉼표에서 줄을 바꾼다 (의미 단위 줄바꿈, R-6 3절)
        h("h1", { class: "site-definition" }, site.headline.split(/(?<=[.,])\s/).map((part) => h("span", { class: "line" }, part))),
        h("p", { class: "site-lead" }, site.lead),
        h(
          "nav",
          { class: "btn-row theory-jump", "aria-label": `${first.title} 시작` },
          h("a", { class: "btn primary", href: spot?.href ?? chapterHref(first, 1) }, spot?.short ?? site.home.start),
          h("a", { class: "btn ghost", href: url(`${first.id}/`) }, site.home.background),
        ),
      ),
      heroClock(),
    ),
  );
  main.append(
    head,
    // ② 장 목록
    band("band-light", ...chapterLists()),
    // ③ 다시 찾아볼 곳
    band("band-gray", bandHead(site.home.lookupHeading), lookup()),
    // 검증 띠는 S-50을 내린 동안 뺀다 (R-5 NFR-V-03 0.13 [보류]). 글은 content/site.ts verifyHeading·verifyText에 남김
  );
}
