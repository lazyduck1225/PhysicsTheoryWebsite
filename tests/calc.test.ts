// 수식 카드 "내 숫자로" 계산이 원고의 0.6c 계산 순서와 같은지 (R-5 FR-F-03). 숫자는 src/physics에서 나온다.
import { describe, expect, it } from "vitest";
import { theories } from "../content/theories";

describe("calcAt(0.6)은 원고의 calc와 같다", () => {
  for (const t of theories)
    for (const f of t.formulas) {
      it(`${t.id} ${f.code} ${f.name}`, () => {
        expect(f.calcAt, "calcAt이 없어요").toBeTypeOf("function");
        expect(f.calcAt!(0.6)).toEqual(f.calc);
      });
      it(`${t.id} ${f.code} 다른 속도에서도 계산된다`, () => {
        for (const v of [0, 0.1, 0.8, 0.99, 0.999]) {
          const steps = f.calcAt!(v);
          expect(steps.length).toBe(f.calc!.length);
          for (const s of steps) expect(s.value).not.toMatch(/NaN|Infinity|undefined/);
          expect(f.valueAt!(v)).not.toMatch(/NaN|Infinity|undefined/);
        }
      });
    }
});
