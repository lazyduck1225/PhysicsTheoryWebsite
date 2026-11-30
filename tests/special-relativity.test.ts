// 기대값 원본: docs/formula-map.md 8절. 허용 오차 1e-6 (NFR-Q-01).
import { describe, expect, it } from "vitest";
import {
  add,
  additionShortfall,
  contract,
  dilate,
  energy,
  gamma,
  gammaMinusOne,
  interval,
  lorentz,
  lorentzInverse,
  proper,
  timeLag,
} from "../src/physics/special-relativity";

const TOL = 6; // toBeCloseTo 자릿수: |차이| < 0.5e-6

// 테스트마다 같은 무작위값이 나오도록 고정 시드 난수 (mulberry32)
function seeded(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe("F1 감마", () => {
  it.each([
    [0, 1],
    [0.6, 1.25],
    [0.8, 1.666667],
    [0.9, 2.294157],
    [0.99, 7.088812],
    [-0.6, 1.25],
  ])("gamma(%s) = %s", (v, want) => {
    expect(gamma(v)).toBeCloseTo(want, TOL);
  });

  it("빛 속도 이상은 막는다", () => {
    expect(() => gamma(1)).toThrow(RangeError);
    expect(() => gamma(1.2)).toThrow(RangeError);
    expect(() => gamma(Number.NaN)).toThrow(RangeError);
  });

  it("뮤온 0.998c → γ ≈ 15.82", () => {
    expect(gamma(0.998)).toBeCloseTo(15.82, 2);
  });
});

describe("F2 시간 지연", () => {
  it("dilate(6, 0.8) = 10", () => expect(dilate(6, 0.8)).toBeCloseTo(10, TOL));
  it("proper(100, 0.5) = 86.602540", () => expect(proper(100, 0.5)).toBeCloseTo(86.60254, TOL));
});

describe("F3 길이 수축", () => {
  it("contract(100, 0.6) = 80", () => expect(contract(100, 0.6)).toBeCloseTo(80, TOL));
  it("contract(100, 0.8) = 60", () => expect(contract(100, 0.8)).toBeCloseTo(60, TOL));
});

describe("F4 로렌츠 변환", () => {
  it.each([
    [10, 6, 0.6, 8, 0],
    [0, 10, 0.6, -7.5, 12.5],
    [10, 0, 0.6, 12.5, -7.5],
  ])("lorentz(%s, %s, %s) = (%s, %s)", (t, x, v, wt, wx) => {
    const r = lorentz(t, x, v);
    expect(r.t).toBeCloseTo(wt, TOL);
    expect(r.x).toBeCloseTo(wx, TOL);
  });

  it("불변량: 무작위 사건 100개, 변환 전후 간격 차이 < 1e-9 (NFR-Q-02)", () => {
    const rnd = seeded(42);
    for (let i = 0; i < 100; i++) {
      const t = (rnd() - 0.5) * 20;
      const x = (rnd() - 0.5) * 20;
      const v = (rnd() - 0.5) * 1.98; // -0.99 ~ 0.99
      const r = lorentz(t, x, v);
      expect(Math.abs(interval(r.t, r.x) - interval(t, x))).toBeLessThan(1e-9);
    }
  });

  it("역변환하면 원래 사건으로 돌아온다", () => {
    const rnd = seeded(7);
    for (let i = 0; i < 100; i++) {
      const t = (rnd() - 0.5) * 20;
      const x = (rnd() - 0.5) * 20;
      const v = (rnd() - 0.5) * 1.98;
      const back = lorentzInverse(lorentz(t, x, v).t, lorentz(t, x, v).x, v);
      expect(back.t).toBeCloseTo(t, 9);
      expect(back.x).toBeCloseTo(x, 9);
    }
  });

  it("v → 0이면 갈릴레이 변환(x′ = x − vt, t′ = t)과 같아진다", () => {
    // t′의 vx 항은 v에 1차로 비례해서(동시성의 상대성) γ보다 먼저 드러난다.
    // KTX 수준(v ≈ 3e-7)이 아니라 v = 1e-12에서야 1e-9 안으로 들어온다.
    const v = 1e-12;
    const r = lorentz(5, 3, v);
    expect(r.t).toBeCloseTo(5, 9);
    expect(r.x).toBeCloseTo(3 - v * 5, 9);
  });
});

describe("(덤) 속도 합성", () => {
  it.each([
    [0.5, 0.5, 0.8],
    [0.6, 0.6, 0.882353],
    [1, 0.5, 1],
  ])("add(%s, %s) = %s", (u, v, want) => {
    expect(add(u, v)).toBeCloseTo(want, TOL);
  });
});

describe("F5 에너지-운동량", () => {
  it.each([
    [1, 0.6, 1.25, 0.75],
    [1, 0.8, 1.666667, 1.333333],
  ])("energy(%s, %s) = (E %s, pc %s)", (m, v, wE, wpc) => {
    const r = energy(m, v);
    expect(r.E).toBeCloseTo(wE, TOL);
    expect(r.pc).toBeCloseTo(wpc, TOL);
  });

  it("불변량: 무작위 (m, v) 100개, E² − (pc)² = m² (차이 < 1e-9)", () => {
    const rnd = seeded(2026);
    for (let i = 0; i < 100; i++) {
      const m = rnd() * 10;
      const v = (rnd() - 0.5) * 1.98;
      const { E, pc } = energy(m, v);
      expect(Math.abs(E * E - pc * pc - m * m)).toBeLessThan(1e-9);
    }
  });
});

describe("실단위 극소값 (NFR-Q-05)", () => {
  const C_KMH = 299792.458 * 3600; // 빛 속도, km/h

  it("KTX 300km/h로 10초 → 약 3.86e-13초 어긋남 (0으로 뭉개지지 않음)", () => {
    const lag = timeLag(10, 300 / C_KMH);
    expect(lag).toBeGreaterThan(0);
    expect(lag / 3.86e-13).toBeCloseTo(1, 2);
  });

  it("γ − 1을 그냥 빼면 정밀도가 무너지지만 gammaMinusOne은 버틴다", () => {
    const v = 300 / C_KMH;
    const exact = (v * v) / 2; // 느린 속도 근사 γ − 1 ≈ v²/2
    expect(gammaMinusOne(v) / exact).toBeCloseTo(1, 6);
  });

  it("공 130km/h(기차 100 + 공 30) 부족분 ≈ 3.35e-13 km/h", () => {
    const u = 100 / C_KMH;
    const v = 30 / C_KMH;
    const deficitKmh = additionShortfall(u, v) * C_KMH;
    expect(deficitKmh / 3.35e-13).toBeCloseTo(1, 2);
  });

  it("1g의 mc² ≈ 8.98755e13 J", () => {
    const c = 299792458;
    expect((0.001 * c * c) / 8.98755e13).toBeCloseTo(1, 5);
  });
});
