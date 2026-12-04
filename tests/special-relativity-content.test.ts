// 첫 화면 원고(content/special-relativity)의 숫자가 src/physics/ 함수와 같은지 (CLAUDE.md 5절 "숫자", NFR-Q-04).
// 원고 문장 속 숫자를 고치면 여기서 걸린다. 기대값 원본: docs/formula-map.md 8절.
import { describe, expect, it } from "vitest";
import { specialRelativity } from "../content/special-relativity";
import { contract, gamma, proper, timeLag } from "../src/physics/special-relativity";

const C_KMS = 299792.458; // 빛의 속도 km/s (정의값)
const C_KMH = C_KMS * 3600;
const EARTH_KM = 40075; // 적도 둘레

const [p1, p2, p3, p4, p5] = specialRelativity.pieces.map((p) => p.blocks);
const all = (b: (typeof specialRelativity.pieces)[number]["blocks"]) =>
  [b.experiment.prompt, b.experiment.result, b.experiment.tryThis, ...b.explain.what, ...b.explain.why].join("\n");

/** 소수 자리수를 맞춘 뒤 끝의 0을 지운다: 0.80 → "0.8" */
const fmt = (x: number, digits = 2) => String(Number(x.toFixed(digits)));

describe("조각 ① 속도 더하기", () => {
  it("시속 300 km 기차 안에서 5 km로 걸으면 앞으로 305, 뒤로 295", () => {
    expect(p1.experiment.result).toContain(`시속 ${300 + 5} km`);
    expect(p1.experiment.tryThis).toContain(`시속 ${300 - 5} km`);
  });
  it("빛은 1초에 약 30만 km, 지구 일곱 바퀴 반", () => {
    expect(Math.round(C_KMS / 1e4) * 1e4).toBe(300000);
    expect(Math.round((C_KMS / EARTH_KM) * 2) / 2).toBe(7.5);
    expect(all(p1)).toContain("일곱 바퀴 반");
  });
});

describe("조각 ② 공과 빛", () => {
  it("시속 100 km 기차에서 30 km로 던진 공은 땅에서 130 km", () => {
    expect(p2.experiment.table?.rows[0]).toEqual(["공을 던지면", "시속 30 km", `시속 ${100 + 30} km`]);
  });
});

describe("조각 ③ 빛시계 (F2)", () => {
  it("0.6c에서 땅의 10초 동안 기차 시계는 8초", () => {
    expect(proper(10, 0.6)).toBeCloseTo(8, 6);
    expect(p3.experiment.result).toContain("10초 가는 동안 기차의 빛시계는 8초");
  });
});

describe("조각 ④ 기차와 터널 (F3)", () => {
  it("0.8c에서 100 m 기차는 땅에서 60 m", () => {
    expect(contract(100, 0.8)).toBeCloseTo(60, 6);
    expect(p4.experiment.result).toContain("60 m");
    expect(p4.experiment.tryThis).toContain("60 m");
  });
});

describe("조각 ⑤ γ (F1)", () => {
  it("0.45c 약 1.12, 0.9c 약 2.29, 1에서 벗어난 몫 0.12 → 1.29", () => {
    expect(p5.experiment.prompt).toContain(`약 ${fmt(gamma(0.45))}배`);
    expect(p5.experiment.result).toContain(`약 ${fmt(gamma(0.9))}배`);
    expect(p5.experiment.result).toContain(`${fmt(gamma(0.45) - 1)}에서 ${fmt(gamma(0.9) - 1)}로`);
    expect((gamma(0.9) - 1) / (gamma(0.45) - 1)).toBeGreaterThan(10); // "열 배 넘게"
  });
  it("맞는 선택지 2.3배쯤 = γ(0.9) 반올림", () => {
    const correct = p5.experiment.choices.find((c) => c.correct)!;
    expect(correct.text).toContain(`${fmt(gamma(0.9), 1)}배`);
  });
  it("0.99c 약 7.09", () => {
    expect(p5.experiment.tryThis).toContain(`약 ${fmt(gamma(0.99))}배`);
  });
  it("0.6c에서 10 ÷ 8 = 1.25", () => {
    expect(10 / proper(10, 0.6)).toBeCloseTo(gamma(0.6), 6);
    expect(p5.explain.what[0]).toContain(`${fmt(gamma(0.6))}`);
  });
  it("KTX 시속 300 km로 10초 → 약 1조분의 0.4초 어긋남", () => {
    const lag = timeLag(10, 300 / C_KMH);
    expect(Number(lag.toPrecision(1))).toBe(4e-13);
    expect(p5.explain.what[1]).toContain("0.0000000000004초(1조분의 0.4초)");
  });
  it("수식 읽기 항 주석의 0.6c 값", () => {
    const g = specialRelativity.formulas.find((f) => f.id === "gamma")!;
    const v = 0.6;
    const want = [v, v * v, 1 - v * v, Math.sqrt(1 - v * v), gamma(v)].map((x) => fmt(x));
    expect(g.groups?.map((x) => x.at06)).toEqual(want);
  });
});
