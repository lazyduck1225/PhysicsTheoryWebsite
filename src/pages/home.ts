// S-H 사이트 홈 (R-5 FR-X-05 0.21, R-6 DS-53·C-30·C-33·C-36, screens.md 3-1). 이론이 하나여도 바로 보내지 않는다.
// 홈은 사이트 전체의 입구다: 머리(라임) / 이론 지도(흰) / 첫 이론 장 지도(흰) / 수식 띠(먹) / 읽는 법(흰) / 직관 맛보기(회청).
// 특정 이론에 묶인 띠는 이름표에 이론 이름을 단다 (이론이 늘어도 구조가 그대로 간다). 숫자는 모두 콘텐츠 데이터에서 센다.
import { groups } from "../../content/groups";
import { site } from "../../content/site";
import { theories, upcoming } from "../../content/theories";
import type { Theory } from "../../content/types";
import { h, url } from "../ui/dom";
import { chapterHref, formulaHref } from "../ui/formula-card";
import { chapterMap } from "../ui/chapter-map";
import { layout } from "../ui/layout";
import { heroClock } from "../figures/hero-clock";
import { readingMinutes } from "../progress";
import { pairCells } from "../ui/blocks";
import { resumeLink } from "./theory";
import { bracedTex, exprEl, inlineMath, mathEl, termLabel, toTex } from "../ui/math";
import { rich } from "../ui/terms";

/** 핵심 수식 (R-4 5절 F1~F5) */
const core = (t: Theory) => t.formulas.filter((f) => /^F\d$/.test(f.code));
/** 직관 충돌 수 (첫 화면 조각 + 장의 절) */
const clashCount = (t: Theory) => t.pieces.length + t.chapters.reduce((n, c) => n + c.sections.length, 0);
const fill = (tpl: string, vals: Record<string, string | number>) => tpl.replace(/\{(\w+)\}/g, (_, k) => String(vals[k] ?? ""));

/** 띠 머리 (DS-53): 라임 꼬리표 + 제목 + 첫머리 + 오른쪽 전체 보기 */
function bandHead(tag: string, title: string, lead: string, more?: { href: string; label: string }): HTMLElement {
  return h(
    "div",
    { class: "band-head" },
    h("div", {}, tag ? h("span", { class: "band-tag" }, tag) : null, h("h2", { class: "band-title" }, title), lead ? h("p", { class: "band-lead" }, lead) : null),
    more ? h("a", { class: "btn", href: more.href }, more.label) : null,
  );
}

/** 수식 띠 (FR-X-05 ③, C-36): 핵심 수식마다 식·이름·0.6c 값 */
function formulaBand(t: Theory): HTMLElement {
  return h(
    "ul",
    { class: "f-strip" },
    core(t).map((f) =>
      h(
        "li",
        {},
        h(
          "a",
          { class: "f-card", href: formulaHref(t.id, f.id) },
          h("span", { class: "f-card-head" }, h("b", {}, f.code), ` ${f.name}`),
          (() => {
            const m = exprEl(f.expr, f.spoken, false);
            if (f.expr.length > 28) m.classList.add("long");
            return m;
          })(),
          f.valueAt ? h("span", { class: "f-card-val" }, h("span", {}, "0.6c에서"), f.valueAt(0.6)) : null,
        ),
      ),
    ),
  );
}

/** 읽는 법 (FR-X-05 ④, C-23): 실제 수식 하나를 기호 → 묶음 → 식 전체 세 칸으로 */
function readingSteps(t: Theory): HTMLElement {
  const f = t.formulas.find((x) => x.id === site.exampleFormula) ?? t.formulas[0];
  const parts = (f.groups ?? []).map((g) => g.part);
  const k = f.groups ? f.groups.findIndex((g) => g.part === site.exampleGroup) : -1;
  const math = k >= 0 ? mathEl(bracedTex(f.expr, parts, k).tex, { display: true, spoken: f.spoken, big: true }) : exprEl(f.expr, f.spoken, true);
  const step = (n: number, title: string, body: Node | string) => h("li", { class: "read-step" }, h("span", { class: "read-step-n" }, String(n)), h("b", {}, title), h("div", {}, body));
  return h(
    "div",
    { class: "reading" },
    h("figure", { class: "reading-math" }, h("figcaption", {}, site.exampleCaption), math, h("a", { href: formulaHref(t.id, f.id) }, `${f.code} ${f.name} 수식 카드에서 끝까지 읽기 →`)),
    h(
      "ol",
      { class: "read-steps" },
      step(1, "기호", h("span", {}, (f.symbols ?? []).map((s, i) => [i ? " · " : "", inlineMath(toTex(s.sym)), " ", s.plain]))),
      step(2, k >= 0 ? `묶음 ${termLabel(k)}` : "묶음", k >= 0 ? f.groups![k].plain : ""),
      step(3, "식 전체", h("span", {}, rich(f.meaning))),
    ),
  );
}

/** 직관 맛보기 (FR-X-05 ⑤): 고른 자리의 직관 충돌 셋 */
function intuitionTeaser(t: Theory): HTMLElement {
  const picks = site.home.intuitionPicks
    .map(([c, s]) => ({ c, s, sec: t.chapters[c - 1]?.sections[s - 1] }))
    .filter((p) => p.sec);
  return h(
    "ul",
    { class: "i-teaser" },
    picks.map((p) =>
      h(
        "li",
        { class: "icard" },
        h("p", { class: "q" }, p.sec!.blocks.question),
        h("div", { class: "clash stacked" }, ...pairCells(rich(p.sec!.blocks.clash.intuition), rich(p.sec!.blocks.clash.theory))),
        h("a", { href: `${chapterHref(t, p.c)}#s${p.s}` }, `${p.c}장 ${t.chapters[p.c - 1].title}에서 읽기 →`),
      ),
    ),
  );
}

/** 이론 지도 (FR-X-05 0.21 ②): 묶음마다 이론 카드. 읽을 수 있는 이론과 준비 중인 이론을 같은 줄에 */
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
  const nums = {
    theories: theories.length,
    chapters: theories.reduce((n, t) => n + t.chapters.length, 0),
    formulas: theories.reduce((n, t) => n + core(t).length, 0),
    minutes: theories.reduce((n, t) => n + t.chapters.reduce((m, c) => m + readingMinutes(c), 0), 0),
  };
  const firstNums = { chapters: first.chapters.length, formulas: core(first).length, intuitions: clashCount(first), theory: first.title };
  const band = (cls: string, ...kids: Parameters<typeof h>[2][]) => h("section", { class: `band ${cls}` }, h("div", { class: "band-inner" }, ...kids));
  // ① 머리 (FR-X-11, R-6 C-30): 머리 문구(상현 0.21 유지) + 숫자 줄(사이트 전체), 오른쪽 체험 무대는 첫 이론 맛보기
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
          "div",
          { class: "btn-row" },
          h("a", { class: "btn primary", href: url(`${first.id}/`) }, `${first.title} 시작하기`),
          h("a", { class: "btn", href: "#theories" }, "이론 지도 보기"),
          resumeLink(first)?.querySelector("a")?.cloneNode(true) as HTMLElement | undefined,
        ),
        h("p", { class: "home-counts" }, fill(site.home.counts, nums)),
      ),
      heroClock(),
    ),
  );
  main.append(
    head,
    // ② 이론 지도: 사이트 전체의 입구
    band("band-light", bandHead(`읽을 수 있는 이론 ${theories.length}개`, site.theoriesHeading, site.theoriesLead), theoryMap()),
    // ③ 첫 이론 장 지도
    band(
      "band-light band-map",
      h("div", { id: "map" }),
      bandHead(`${first.title} · ${firstNums.chapters}장`, fill(site.home.mapHeading, firstNums), site.home.mapLead, { href: url(`${first.id}/`), label: `${first.title} 페이지` }),
      chapterMap(first),
    ),
    // ④ 수식 띠 (먹)
    band(
      "band-ink",
      bandHead(`${first.title} · 수식 ${firstNums.formulas}개`, site.home.formulasHeading, site.home.formulasLead, { href: url("formulas/"), label: "수식집" }),
      formulaBand(first),
    ),
    // ⑤ 읽는 법
    band("band-light", bandHead("세 단계", site.home.readingHeading, site.home.readingLead), readingSteps(first)),
    // ⑥ 직관 맛보기 (회청)
    band(
      "band-gray",
      bandHead(`${first.title} · 직관 ${firstNums.intuitions}개`, site.home.intuitionsHeading, site.home.intuitionsLead, { href: url("intuitions/"), label: `직관 모음 ${site.home.seeAll}` }),
      intuitionTeaser(first),
    ),
    // 검증 띠는 S-50을 내린 동안 뺀다 (R-5 NFR-V-03 0.13 [보류]). 글은 content/site.ts verifyHeading·verifyText에 남김
  );
}
