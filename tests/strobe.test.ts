// 그림체 "연속 사진" (R-6 DS-46): 기차 윤곽의 두 끝은 물리에서 온 자리와 같아야 한다
import { describe, expect, it } from "vitest";
import { contract } from "../src/physics/special-relativity";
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

  it.each([0.6, 0.9, 0.99])("짧게 재진 기차는 앞코까지 모든 부분이 1/γ로 짧아진다 (R-4 FIG-10, %dc)", (v) => {
    const L0 = 510;
    const at = (len: number) => xs(trainPath(60, 60 + len, 78, 149, L0)).map((x) => x - 60);
    const rest = at(L0);
    const k = Math.sqrt(1 - v * v);
    at(contract(L0, v)).forEach((x, i) => expect(x).toBeCloseTo(rest[i] * k, 9));
  });
});
