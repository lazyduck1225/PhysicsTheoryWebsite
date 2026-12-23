// 그림체 "연속 사진" (R-6 DS-46): 기차 윤곽의 두 끝은 물리에서 온 자리와 같아야 한다
import { describe, expect, it } from "vitest";
import { trainPath } from "../src/sims/strobe";

/** 경로 글자에서 x 좌표를 모두 뽑는다 */
function xs(d: string): number[] {
  const out: number[] = [];
  for (const m of d.matchAll(/([MHQ])([^MHQVZ]*)/g)) {
    const n = m[2].trim().split(/[\s,]+/).map(Number);
    if (m[1] === "H") out.push(...n);
    else n.forEach((v, k) => k % 2 === 0 && out.push(v));
  }
  return out;
}

describe("기차 윤곽 (R-6 DS-46)", () => {
  it.each([
    [0, 100, 0, 34],
    [12.5, 26.6, 170, 276],
    [40, 550, 78, 149],
  ])("뒤끝 %d, 앞코 끝 %d을 벗어나지 않고 꼭 닿는다", (x1, x2, y1, y2) => {
    const x = xs(trainPath(x1, x2, y1, y2));
    expect(Math.min(...x)).toBeCloseTo(x1, 9);
    expect(Math.max(...x)).toBeCloseTo(x2, 9);
  });
});
