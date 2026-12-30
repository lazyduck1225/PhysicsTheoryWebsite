// 글자 크기 일곱 개, 간격 여덟 개만 쓰는지 검사한다 (R-6 3절 0.42).
// 예외: 홈 머리 배너, 수식 안(KaTeX), SVG 라벨, 편집 모드.
import { describe, expect, it } from "vitest";
import source from "../src/style.css?raw";

const css = source.replace(/\/\*[\s\S]*?\*\//g, "");
const EXEMPT = /home-head|hero-|\.stamp|site-definition|site-lead|theory-jump|\.edit-|editing|svg|\.cg-|katex|slider-thumb|:root/;
const SPACES = [0, 4, 8, 12, 16, 24, 32, 48, 64];

const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
  .map((m) => ({ sel: m[1].trim(), body: m[2] }))
  .filter((r) => !EXEMPT.test(r.sel));
const decls = rules.flatMap((r) =>
  r.body
    .split(";")
    .filter((d) => d.includes(":"))
    .map((d) => ({ sel: r.sel, prop: d.slice(0, d.indexOf(":")).trim(), value: d.slice(d.indexOf(":") + 1).trim() })),
);

describe("크기와 간격 (R-6 3절)", () => {
  it("글자 크기는 --fs-* 토큰으로만 적는다", () => {
    const bad = decls.filter((d) => d.prop === "font-size" && !/^(var\(--fs-(title|section|sub|body|ui|small|caption)\)|inherit)( !important)?$/.test(d.value));
    expect(bad).toEqual([]);
  });

  it("여백과 사이는 4·8·12·16·24·32·48·64px만 쓴다", () => {
    const bad = decls
      .filter((d) => /^(margin|padding)(-|$)|^(row-|column-)?gap$/.test(d.prop) && !d.value.includes("calc("))
      .filter((d) => [...d.value.matchAll(/(\d*\.?\d+)(rem|px)\b/g)].some((m) => !SPACES.includes(Number(m[1]) * (m[2] === "rem" ? 16 : 1))));
    expect(bad).toEqual([]);
  });
});
