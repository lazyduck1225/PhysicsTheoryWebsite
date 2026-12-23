// 사이트 홈·메뉴·알리기 (R-5 FR-X-05, FR-W-07, FR-W-12)
import { describe, expect, it } from "vitest";
import { site } from "../content/site";
import { theories } from "../content/theories";
import { reportHref } from "../src/ui/report";
import reportSource from "../src/ui/report.ts?raw";

describe("홈 읽는 법 (R-5 FR-X-05 ③, R-6 C-45)", () => {
  it("세 칸이고 설명은 두 문장까지", () => {
    expect(site.home.steps).toHaveLength(3);
    for (const s of site.home.steps) expect(s.body.match(/[.?!]/g)!.length).toBeLessThanOrEqual(2);
  });

  it("예로 뽑는 절과 수식이 실제로 있다", () => {
    const [ch, sec] = site.home.example;
    expect(theories[0].chapters[ch - 1]?.sections[sec - 1]).toBeDefined();
    const f = theories[0].formulas.find((x) => x.id === site.exampleFormula);
    expect(f?.groups?.some((g) => g.part === site.exampleGroup)).toBe(true);
  });

  it("모음 설명에는 개수 자리가 있다 (숫자는 데이터에서 센다)", () => {
    for (const s of Object.values(site.home.lookup)) expect(s).toContain("{n}");
  });
});

describe("틀린 곳 알리기 (R-5 FR-W-12)", () => {
  it("페이지 이름과 주소가 그대로 적힌다", () => {
    const u = new URL(reportHref("3장 시간 지연 & γ", "https://example.org/a/ch/3-time/#s2"));
    expect(u.origin + u.pathname).toBe(site.report.href);
    expect(u.searchParams.get("title")).toBe("틀린 곳: 3장 시간 지연 & γ");
    expect(u.searchParams.get("body")).toContain("https://example.org/a/ch/3-time/#s2");
  });

  it("창구 주소는 content/site.ts에서만 정한다", () => {
    expect(reportSource).not.toContain("github.com");
  });
});

describe("읽은 장 (FR-C-06)", () => {
  it("끝까지 내려오기만 해서는 읽은 장이 아니다", async () => {
    const { isRead } = await import("../src/progress");
    expect(isRead(true, [true, false])).toBe(false);
    expect(isRead(false, [true, true])).toBe(false);
    expect(isRead(true, [true, true])).toBe(true);
  });
});
