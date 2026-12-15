// 편집 모드 문장 색인 (R-5 FR-W-11): 화면 글 → content/ 파일과 줄
import { describe, expect, it } from "vitest";
import src from "../content/special-relativity/chapters/3-time.ts?raw";
import { bestMatch, editModeFrom, editUrl, norm, parseStrings } from "../src/edit/source-index";

const file = "content/special-relativity/chapters/3-time.ts";
const index = parseStrings(file, src);
const lineOf = (needle: string) => src.split("\n").findIndex((l) => l.includes(needle)) + 1;

describe("R-5 FR-W-11 편집 모드", () => {
  it("원고에서 한글 문자열과 줄 번호를 뽑는다", () => {
    const s = index.find((x) => x.text.startsWith("달리는 기차 안의 시계는"));
    expect(s?.line).toBe(lineOf("달리는 기차 안의 시계는"));
  });

  it("주석 줄은 뽑지 않는다", () => {
    expect(index.some((x) => x.line === 1)).toBe(false);
  });

  it("강조 표시(==)와 수식·기호를 빼고 비교한다", () => {
    expect(norm("땅에서 재면 달리는 ==기차의 시계는 느리게 갑니다==.")).toBe("땅에서재면달리는기차의시계는느리게갑니다");
    const m = bestMatch("땅에서 재면 달리는 기차의 시계는 느리게 갑니다.", index);
    expect(m?.line).toBe(lineOf("땅에서 재면 달리는 ==기차의"));
  });

  it("화면 글이 원고 문자열 일부여도 찾는다", () => {
    const m = bestMatch("빛시계 하나로 따라갈 수 있고", index);
    expect(m?.line).toBe(lineOf("달리는 기차 안의 시계는"));
  });

  it("짧은 낱말은 통째로 같을 때만 잇는다", () => {
    expect(bestMatch("시간", index)).toBeNull();
  });

  it("GitHub 웹 편집기 주소", () => {
    expect(editUrl({ file, line: 12 })).toBe(`https://github.com/lazyduck1225/PhysicsTheoryWebsite/edit/main/${file}#L12`);
  });

  it("?edit=1 켬, ?edit=0 끔, 없으면 기억한 값", () => {
    expect(editModeFrom("?edit=1", null)).toBe(true);
    expect(editModeFrom("?edit=0", "1")).toBe(false);
    expect(editModeFrom("", "1")).toBe(true);
    expect(editModeFrom("", null)).toBe(false);
  });
});
