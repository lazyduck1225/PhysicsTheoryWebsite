// S-H 사이트 홈 (R-5 FR-X-05 0.33, R-6 DS-53·C-30·C-45·C-46, screens.md 3-1). 이론이 하나여도 바로 보내지 않는다.
// 홈은 사이트 전체의 입구다: 머리(라임, 이론 바로가기) / 물리이론(흰) / 읽는 법(회청).
// 특정 이론의 내용을 펼치지 않는다. 예로 쓰는 조각은 첫 이론에서 뽑고 이름표에 이론 이름을 단다. 숫자는 모두 콘텐츠 데이터에서 센다.
import { groups } from "../../content/groups";
import { site } from "../../content/site";
import { theories, upcoming } from "../../content/theories";
import type { Theory } from "../../content/types";
import { glossary } from "../glossary";
import { h, url } from "../ui/dom";
import { layout } from "../ui/layout";
import { heroClock } from "../figures/hero-clock";
import { pairCells } from "../ui/blocks";
import { bracedTex, exprEl, mathEl, termLabel } from "../ui/math";
import { rich } from "../ui/terms";
import { readChapters } from "../progress";
import { resumeSpot } from "../ui/resume";

/** 핵심 수식 (R-4 5절 F1~F5) */
const core = (t: Theory) => t.formulas.filter((f) => /^F\d$/.test(f.code));
/** 직관 충돌 수 (조각 + 장의 절) */
const clashCount = (t: Theory) => t.pieces.length + t.chapters.reduce((n, c) => n + c.sections.length, 0);

/** 띠 머리 (DS-53): 라임 꼬리표 + 제목 + 첫머리 */
function bandHead(tag: string, title: string, lead: string): HTMLElement {
  return h("div", { class: "band-head" }, h("div", {}, tag ? h("span", { class: "band-tag" }, tag) : null, h("h2", { class: "band-title" }, title), lead ? h("p", { class: "band-lead" }, lead) : null));
}

/** 읽는 법 세 칸 (FR-X-05 ③, C-45): 같은 장면 하나로 질문 → 확인 → 식. 조각은 보기용이라 누를 수 없다 */
function guideSteps(t: Theory): HTMLElement {
  const [ch, s] = site.home.example;
  const b = t.chapters[ch - 1].sections[s - 1].blocks;
  const f = t.formulas.find((x) => x.id === site.exampleFormula) ?? t.formulas[0];
  const k = f.groups ? f.groups.findIndex((g) => g.part === site.exampleGroup) : -1;
  const shots: (Node | null)[][] = [
    [h("p", { class: "sample-q" }, rich(b.experiment.prompt)), h("ul", { class: "sample-choices" }, b.experiment.choices.map((c) => h("li", {}, c.text)))],
    [h("div", { class: "clash" }, ...pairCells(rich(b.clash.intuition), rich(b.clash.theory)))],
    [
      k >= 0 ? mathEl(bracedTex(f.expr, [f.groups![k].part], 0).tex, { display: true, spoken: f.spoken }) : exprEl(f.expr, f.spoken, true),
      k >= 0 ? h("p", {}, h("b", {}, `${termLabel(0)} `), f.groups![k].plain) : null,
    ],
  ];
  return h(
    "ol",
    { class: "guide-steps" },
    site.home.steps.map((x, i) =>
      h(
        "li",
        { class: "guide-step" },
        h("div", { class: "guide-head" }, h("span", { class: "guide-n", "aria-hidden": "true" }, String(i + 1)), h("h3", {}, x.title)),
        h("p", { class: "guide-body" }, x.body),
        h("div", { class: "sample", inert: "" }, ...shots[i]),
      ),
    ),
  );
}

/** 다시 찾아볼 곳 (FR-X-05 ③, C-46): 사이트 전체 모음 셋. 개수는 데이터에서 센다 */
function lookup(): HTMLElement {
  const sum = (f: (t: Theory) => number) => theories.reduce((n, t) => n + f(t), 0);
  const row = (key: keyof typeof site.home.lookup, label: string, n: number) =>
    h("li", {}, h("a", { href: url(`${key}/`) }, label), h("p", {}, site.home.lookup[key].replace("{n}", String(n))));
  return h(
    "div",
    { class: "lookup" },
    h("h3", {}, site.home.lookupHeading),
    h("ul", {}, row("formulas", "수식집", sum((t) => core(t).length)), row("glossary", "용어집", sum((t) => glossary(t).length)), row("intuitions", "직관 모음", sum(clashCount))),
  );
}

/** 이론 카드의 버튼 (FR-X-05 ② 0.37): 읽던 기록이 있으면 이어 읽기가 주 버튼 */
function startButtons(t: Theory): HTMLElement {
  const spot = resumeSpot(t);
  const start = (cls: string, label: string) => h("a", { class: cls, href: url(`${t.id}/`), "aria-label": `${t.title} ${label}` }, label);
  if (!spot) return h("div", { class: "btn-row" }, start("btn primary", "시작하기"));
  return h("div", { class: "btn-row" }, h("a", { class: "btn primary", href: spot.href }, `이어 읽기: ${spot.label}`), start("btn", "처음부터"));
}

/** 물리이론 (FR-X-05 0.24 ②, 옛 이론 지도): 묶음마다 이론 카드. 읽을 수 있는 이론과 준비 중인 이론을 같은 줄에 */
function theoryMap(): HTMLElement {
  const names = [...new Set([...theories.map((t) => t.group), ...upcoming.map((u) => u.group)])];
  return h(
    "div",
    { id: "theories", class: "theory-map" },
    names.map((g) => {
      const gr = groups.find((x) => x.name === g);
      return h(
        "section",
        { class: "theory-group" },
        h("div", { class: "theory-group-head" }, h("h3", {}, g), gr ? h("a", { href: url(`${gr.id}/`) }, `${g} 개요 →`) : null),
        h(
          "ul",
          { class: "theory-cards home-theories" },
          theories
            .filter((t) => t.group === g)
            .map((t) => {
              const done = readChapters(t.id).size;
              return h(
                "li",
                { class: "theory-card" },
                h("span", { class: "status on" }, "읽을 수 있음"),
                h("h4", {}, h("a", { href: url(`${t.id}/`) }, t.title)),
                h("p", { class: "sentence-quote" }, `“${t.sentence}”`),
                h("p", { class: "muted" }, `${t.chapters.length}장 · 핵심 수식 ${core(t).length}개${done ? ` · ${done}장 읽음` : ""}`),
                startButtons(t),
              );
            }),
          upcoming
            .filter((u) => u.group === g)
            .map((u) =>
              h(
                "li",
                { class: "theory-card soon" },
                h("span", { class: "status" }, "준비 중"),
                h("h4", {}, u.title),
                u.teaser ? h("p", { class: "sentence-quote" }, u.teaser) : null,
                h("p", { class: "muted" }, site.upcomingNote),
              ),
            ),
        ),
      );
    }),
  );
}

export function homePage(): void {
  const { main } = layout({ home: true });
  const first = theories[0];
  const band = (cls: string, ...kids: Parameters<typeof h>[2][]) => h("section", { class: `band ${cls}` }, h("div", { class: "band-inner" }, ...kids));
  // ① 머리 (FR-X-11, R-6 C-30): 머리 문구 + 리드 + 이론 바로가기 줄(0.24), 오른쪽 체험 무대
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
          { class: "btn-row theory-jump", "aria-label": "이론 바로가기" },
          theories.map((t) => h("a", { class: "btn primary", href: url(`${t.id}/`) }, t.title)),
          upcoming.map((u) => h("span", { class: "btn soon", "aria-disabled": "true" }, u.title, h("small", {}, " · 준비 중"))),
        ),
      ),
      heroClock(),
    ),
  );
  main.append(
    head,
    // ② 물리이론
    band("band-light", bandHead(`읽을 수 있는 이론 ${theories.length}개`, site.theoriesHeading, site.theoriesLead), theoryMap()),
    // ③ 읽는 법 (0.33, 옛 구성 특징 + 보는 방법)
    band("band-gray", bandHead(`${first.title}을 예로`, site.home.guideHeading, site.home.guideLead), guideSteps(first), lookup()),
    // 검증 띠는 S-50을 내린 동안 뺀다 (R-5 NFR-V-03 0.13 [보류]). 글은 content/site.ts verifyHeading·verifyText에 남김
  );
}
