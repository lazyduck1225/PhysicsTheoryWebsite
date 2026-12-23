// 페이지마다 원고에서 뽑은 설명과 본문 글 (R-5 NFR-P-03·NFR-P-04). vite.config.ts가 빌드 때만 쓴다.
// 화면 코드(DOM)를 부르지 않는 순수 함수만 둔다.
import { groups } from "../../content/groups";
import { site } from "../../content/site";
import { theories, upcoming } from "../../content/theories";
import type { Blocks, Overview, Theory } from "../../content/types";
import { glossary } from "../glossary";
import { formulaSlug } from "../ui/hrefs";

export type PageData = Record<string, string>;
export interface PageText {
  /** 검색 결과와 링크 미리보기의 설명 */
  description: string;
  /** <main> 안의 HTML */
  body: string;
}

export const esc = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/** 강조 표기(==형광펜==, **굵게**)를 뺀 글 */
export const plainText = (s: string): string => s.replace(/==([^=]+)==/g, "$1").replace(/\*\*([^*]+)\*\*/g, "$1");

const DESC_MAX = 160;
/** 설명은 문장 끝에서 자른다 */
export function clip(text: string, max = DESC_MAX): string {
  if (text.length <= max) return text;
  const head = text.slice(0, max);
  const ends = [...head.matchAll(/[.?!]["”']?(?=\s)/g)];
  const last = ends.at(-1);
  const end = last ? last.index + last[0].length : 0;
  return end > max / 2 ? head.slice(0, end) : `${head.slice(0, max - 1)}…`;
}

const t = (s: string) => esc(plainText(s));
const p = (s: string) => `<p>${t(s)}</p>`;
const h = (n: number, s: string) => `<h${n}>${t(s)}</h${n}>`;
const ul = (items: string[]) => `<ul>${items.map((x) => `<li>${x}</li>`).join("")}</ul>`;
const dl = (items: [string, string][]) => `<dl>${items.map(([k, v]) => `<dt>${t(k)}</dt><dd>${t(v)}</dd>`).join("")}</dl>`;

const blocks = (b: Blocks) =>
  [
    p(b.question),
    dl([
      ["흔한 생각", b.clash.intuition],
      ["실제로는", b.clash.theory],
    ]),
    p(b.experiment.prompt),
    p(b.experiment.result),
    ...b.explain.what.map(p),
    ...b.explain.why.map(p),
    ul(b.keep.map(t)),
  ].join("");

const overview = (o: Overview) =>
  [p(o.lead), ...o.sections.map((s) => h(2, s.heading) + s.paras.map(p).join("") + (s.list ? ul(s.list.map(t)) : ""))].join("");

/** 페이지 하나의 글. base는 "/PhysicsTheoryWebsite/" */
export function pageText(data: PageData, base: string): PageText {
  const link = (path: string, label: string) => `<a href="${base}${path}">${t(label)}</a>`;
  const chapterList = (th: Theory) => ul(th.chapters.map((c, i) => link(`${th.id}/ch/${c.slug}/`, `${i + 1}장 ${c.title}`)));
  const th = theories.find((x) => x.id === data.theory);
  const of = th ? [th] : theories;
  const lookup = (key: keyof typeof site.home.lookup, n: number) => site.home.lookup[key].replace("{n}", String(n));
  const sum = (f: (x: Theory) => number) => of.reduce((a, x) => a + f(x), 0);

  switch (data.page) {
    case "home":
      return {
        description: `${site.headline} ${site.footerLead}`,
        body: [h(1, site.headline), p(site.lead), ...theories.map((x) => h(2, x.title) + p(x.sentence) + link(`${x.id}/`, `${x.title} 배경`) + chapterList(x)), ...upcoming.map((u) => h(2, u.title) + p(`${u.teaser ?? ""} ${site.upcomingNote}`))].join(""),
      };
    case "group": {
      const g = groups.find((x) => x.id === data.group)!;
      return { description: clip(g.overview.lead), body: h(1, g.name) + overview(g.overview) + ul(theories.filter((x) => x.group === g.name).map((x) => link(`${x.id}/`, x.title))) };
    }
    case "theory":
      return { description: clip(plainText(th!.overview.lead)), body: h(1, th!.title) + overview(th!.overview) + chapterList(th!) };
    case "overview":
      return {
        description: clip(plainText(`${th!.title}을 한 문장으로 줄이면: ${th!.sentence}`)),
        body: h(1, `${th!.title} 개요`) + p(th!.sentence) + th!.pieces.map((x) => h(2, x.topic) + p(x.gist) + blocks(x.blocks)).join("") + chapterList(th!),
      };
    case "chapter": {
      const n = th!.chapters.findIndex((c) => c.slug === data.slug);
      const c = th!.chapters[n];
      const next = th!.chapters[n + 1];
      return {
        description: clip(plainText(`${c.sections[0].blocks.question} ${c.opening}`)),
        body: [
          h(1, `${n + 1}장 ${c.title}`),
          p(c.opening),
          ...c.sections.map((s, i) => h(2, `${i + 1}. ${s.title}`) + blocks(s.blocks)),
          p(c.back),
          next ? `<p>${link(`${th!.id}/ch/${next.slug}/`, `${n + 2}장 ${next.title}`)}</p>` : "",
        ].join(""),
      };
    }
    case "formula": {
      const f = th!.formulas.find((x) => formulaSlug(x.id) === data.slug)!;
      return {
        description: clip(plainText(`${f.answers} ${f.meaning}`)),
        body: [h(1, f.name), `<p><code>${t(f.expr)}</code></p>`, p(f.spoken), p(f.meaning), f.symbols ? dl(f.symbols.map((s) => [s.sym, s.plain])) : "", f.groups ? dl(f.groups.map((g) => [g.part, g.plain])) : "", f.limits ? p(f.limits) : ""].join(""),
      };
    }
    case "formulas":
    case "site-formulas":
      return {
        description: lookup("formulas", sum((x) => x.formulas.filter((f) => /^F\d$/.test(f.code)).length)),
        body: h(1, "수식집") + of.map((x) => h(2, x.title) + ul(x.formulas.map((f) => `${link(`${x.id}/formulas/${formulaSlug(f.id)}/`, f.name)} ${t(f.meaning)}`))).join(""),
      };
    case "glossary":
    case "site-glossary":
      return {
        description: lookup("glossary", sum((x) => terms(x).length)),
        body: h(1, "용어집") + of.map((x) => h(2, x.title) + dl(terms(x))).join(""),
      };
    case "intuitions":
    case "site-intuitions":
      return {
        description: lookup("intuitions", sum((x) => clashes(x).length)),
        body: h(1, "직관 모음") + of.map((x) => h(2, x.title) + dl(clashes(x))).join(""),
      };
    case "notfound":
      return { description: site.notFound.body, body: h(1, site.notFound.title) + p(site.notFound.body) + link("", site.notFound.home) };
    default:
      return { description: `${site.headline} ${site.footerLead}`, body: "" };
  }
}

const terms = (th: Theory): [string, string][] => glossary(th).map((e) => [e.name, e.plain]);

const clashes = (th: Theory): [string, string][] =>
  [...th.pieces.map((x) => x.blocks.clash), ...th.chapters.flatMap((c) => c.sections.map((s) => s.blocks.clash))].map((c) => [c.intuition, c.theory]);
