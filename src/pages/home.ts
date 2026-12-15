// S-H 사이트 홈 (R-5 FR-X-05 0.24, R-6 DS-53·C-30·C-45·C-46, screens.md 3-1). 이론이 하나여도 바로 보내지 않는다.
// 홈은 사이트 전체의 입구다: 머리(라임, 이론 바로가기) / 물리이론(흰) / 구성 특징(블랙) / 보는 방법(회청).
// 특정 이론의 내용을 펼치지 않는다. 예로 쓰는 조각은 첫 이론에서 뽑고 이름표에 이론 이름을 단다. 숫자는 모두 콘텐츠 데이터에서 센다.
import { groups } from "../../content/groups";
import { site } from "../../content/site";
import { theories, upcoming } from "../../content/theories";
import type { Theory } from "../../content/types";
import { h, url } from "../ui/dom";
import { chapterHref } from "../ui/formula-card";
import { layout } from "../ui/layout";
import { heroClock } from "../figures/hero-clock";
import { pairCells } from "../ui/blocks";
import { bracedTex, circled, exprEl, mathEl, termLabel } from "../ui/math";
import { rich } from "../ui/terms";

/** 핵심 수식 (R-4 5절 F1~F5) */
const core = (t: Theory) => t.formulas.filter((f) => /^F\d$/.test(f.code));
/** 직관 충돌 수 (조각 + 장의 절) */
const clashCount = (t: Theory) => t.pieces.length + t.chapters.reduce((n, c) => n + c.sections.length, 0);

/** 띠 머리 (DS-53): 라임 꼬리표 + 제목 + 첫머리 */
function bandHead(tag: string, title: string, lead: string): HTMLElement {
  return h("div", { class: "band-head" }, h("div", {}, tag ? h("span", { class: "band-tag" }, tag) : null, h("h2", { class: "band-title" }, title), lead ? h("p", { class: "band-lead" }, lead) : null));
}

/** 예 칸 (C-45·C-46): 이름표에 이론 이름. 보기용이라 누를 수 없다 */
const sample = (t: Theory, ...kids: (Node | string | null)[]) => h("div", { class: "sample", inert: "" }, h("p", { class: "sample-tag" }, `${t.title} 예`), ...kids);

/** 첫 이론 뼈대 문장을 형광펜 조각으로 (보기용) */
const sentenceSample = (t: Theory) =>
  h("p", { class: "sample-sentence" }, t.pieces.map((p, k) => [h("span", { class: "piece" }, p.text.trim(), h("sup", {}, circled(k))), /\s$/.test(p.text) ? " " : ""]));

/** 구성 특징 네 칸 (FR-X-05 ③, C-45) */
function features(t: Theory): HTMLElement {
  const F = site.home.features;
  const gamma = t.formulas.find((x) => x.id === site.exampleFormula) ?? t.formulas[0];
  const pick = site.home.intuitionPicks[0];
  const sec = t.chapters[pick[0] - 1]?.sections[pick[1] - 1];
  const card = (f: (typeof F)["summary"], ex: HTMLElement, href: string) =>
    h("li", { class: "feature" }, h("span", { class: "band-tag" }, f.tag), h("h3", {}, f.title), h("p", { class: "feature-body" }, f.body), ex, h("a", { class: "feature-link", href }, `${f.link} →`));
  return h(
    "ul",
    { class: "features" },
    card(F.summary, sample(t, h("p", { class: "sentence-quote" }, `“${t.sentence}”`)), url(`${t.id}/overview/`)),
    card(F.chapters, sample(t, h("p", {}, h("b", {}, `${t.chapters.length}장`), ` · 1장의 첫 질문`), h("p", { class: "sample-q" }, t.chapters[0].sections[0]?.blocks.question ?? "")), chapterHref(t, 1)),
    card(F.formulas, sample(t, h("p", {}, h("b", {}, `핵심 수식 ${core(t).length}개`), ` · ${gamma.code} ${gamma.name}`), exprEl(gamma.expr, gamma.spoken, false)), url("formulas/")),
    card(F.intuitions, sample(t, h("p", {}, h("b", {}, `직관 ${clashCount(t)}개`), " · 예를 들면"), sec ? h("p", { class: "sample-q" }, sec.blocks.question) : null), url("intuitions/")),
  );
}

/** 보는 방법 단계 넷 (FR-X-05 ④, C-46): 본문이 어떻게 생겼고 어떻게 읽어 나가는지. 단계마다 실제 화면 조각을 작게 */
function guideSteps(t: Theory): HTMLElement {
  const pick = site.home.intuitionPicks[0];
  const sec = t.chapters[pick[0] - 1]?.sections[pick[1] - 1];
  const f = t.formulas.find((x) => x.id === site.exampleFormula) ?? t.formulas[0];
  const k = f.groups ? f.groups.findIndex((g) => g.part === site.exampleGroup) : -1;
  const piece = t.pieces[2] ?? t.pieces[0];
  const exPiece = t.pieces[1] ?? t.pieces[0];
  const shots: HTMLElement[] = [
    // ① 한 문장: 문장 + 한 조각의 풀이
    sample(t, sentenceSample(t), h("div", { class: "sample-card" }, h("b", {}, `${circled(t.pieces.indexOf(piece))} ${piece.topic}`), h("p", {}, piece.gist))),
    // ② 직관 비교: 흔한 생각 / 실제로는
    sample(t, sec ? h("p", { class: "sample-q" }, sec.blocks.question) : null, sec ? h("div", { class: "clash" }, ...pairCells(rich(sec.blocks.clash.intuition), rich(sec.blocks.clash.theory))) : null),
    // ③ 오른쪽 수식: 본문 줄 + 해설 칸
    sample(
      t,
      h(
        "div",
        { class: "sample-split" },
        h("div", { class: "sample-text" }, h("p", {}, piece.blocks.explain.what[1] ?? piece.gist)),
        h(
          "aside",
          { class: "sample-rail" },
          h("p", { class: "sample-rail-title" }, "해설 · 이 부분의 수식"),
          k >= 0 ? mathEl(bracedTex(f.expr, f.groups!.map((g) => g.part), k).tex, { display: true, spoken: f.spoken }) : exprEl(f.expr, f.spoken, true),
          k >= 0 ? h("p", {}, h("b", {}, `${termLabel(k)} `), f.groups![k].plain) : null,
        ),
      ),
    ),
    // ④ 예측 → 시뮬레이터
    sample(
      t,
      h("p", { class: "sample-q" }, exPiece.blocks.experiment.prompt),
      h("ul", { class: "sample-choices" }, exPiece.blocks.experiment.choices.map((c) => h("li", {}, c.text))),
      h("p", { class: "sample-note" }, "고른 다음 시뮬레이터로 확인합니다"),
    ),
  ];
  return h(
    "ol",
    { class: "guide-steps" },
    site.home.steps.map((s, i) =>
      h(
        "li",
        { class: "guide-step" },
        h("div", { class: "guide-text" }, h("span", { class: "guide-n" }, String(i + 1)), h("h3", {}, s.title), h("p", {}, s.body)),
        shots[i] ?? null,
      ),
    ),
  );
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
            .map((t) =>
              h(
                "li",
                { class: "theory-card" },
                h("span", { class: "status on" }, "읽을 수 있음"),
                h("h4", {}, h("a", { href: url(`${t.id}/`) }, t.title)),
                h("p", { class: "sentence-quote" }, `“${t.sentence}”`),
                h("p", { class: "muted" }, `${t.chapters.length}장 · 핵심 수식 ${core(t).length}개`),
                h("div", { class: "btn-row" }, h("a", { class: "btn primary", href: url(`${t.id}/`), "aria-label": `${t.title} 시작하기` }, "시작하기")),
              ),
            ),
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
    // ③ 구성 특징 (블랙, R-6 DS-53 0.24)
    band("band-dark", bandHead("네 갈래", site.home.featuresHeading, site.home.featuresLead), features(first)),
    // ④ 보는 방법
    band("band-gray", bandHead("네 단계", site.home.guideHeading, site.home.guideLead), guideSteps(first)),
    // 검증 띠는 S-50을 내린 동안 뺀다 (R-5 NFR-V-03 0.13 [보류]). 글은 content/site.ts verifyHeading·verifyText에 남김
  );
}
