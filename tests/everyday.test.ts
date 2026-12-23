// SIM-9 일상 속도로 재 보기 (R-5 SIM-9, R-4 SR-S-57, formula-map 8절, IUSK-154)
import { describe, expect, it } from "vitest";
import { behind, proper, timeToFallBehind } from "../src/physics/special-relativity";
import { longTime, RIDES, smallTime, SPANS } from "../src/sims/sim9-everyday";

const YEAR = SPANS[1].sec;
const v = (name: string) => RIDES.find((r) => r.name === name)!.v;

describe("뒤처진 시간", () => {
  it("0.6c로 10초면 2초 뒤처진다", () => {
    expect(behind(10, 0.6)).toBeCloseTo(2, 9);
    expect(behind(10, 0.6)).toBeCloseTo(10 - proper(10, 0.6), 9);
    expect(timeToFallBehind(2, 0.6)).toBeCloseTo(10, 9);
  });

  it("느린 속도에서는 v²/2에 가깝다: 뺄셈으로 자릿수를 잃지 않는다", () => {
    for (const r of RIDES.slice(0, 4)) expect(behind(1, r.v) / (r.v ** 2 / 2)).toBeCloseTo(1, 6);
  });

  it("R-4 SR-S-57에 적은 1년 값과 같다", () => {
    expect(smallTime(behind(YEAR, v("KTX")))).toBe("100만분의 1.2초");
    expect(smallTime(behind(YEAR, v("여객기")))).toBe("100만분의 11초");
    expect(smallTime(behind(YEAR, v("우주정거장")))).toBe("0.011초");
  });
});

describe("시간 읽는 말", () => {
  it("작은 값은 분수, 큰 값은 만·억으로 읽는다", () => {
    expect(smallTime(0.5)).toBe("0.5초");
    expect(smallTime(0.0042)).toBe("1000분의 4.2초");
    expect(smallTime(3e-13)).toBe("1조분의 0.3초");
    expect(smallTime(16 * YEAR)).toBe("16년");
    expect(longTime(820_000 * YEAR)).toBe("82만 년");
    expect(longTime(3e9 * YEAR)).toBe("30억 년");
  });
});
