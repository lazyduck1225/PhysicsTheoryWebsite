// 1~7장 원고와 수식 카드의 숫자가 src/physics/ 함수와 같은지 (CLAUDE.md 5절 "숫자", NFR-Q-04).
// 원고 문장 속 숫자를 고치면 여기서 걸린다. 기대값 원본: docs/formula-map.md 8절, R-4 4절 진술.
import { describe, expect, it } from "vitest";
import { specialRelativity as sr } from "../content/special-relativity";
import type { Blocks } from "../content/types";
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
  lorentz3,
  interval3,
  lorentzInverse,
  proper,
} from "../src/physics/special-relativity";

const C_KMS = 299792.458; // 빛의 속도 km/s (정의값)
const C_MS = C_KMS * 1000;
const C_KMH = C_KMS * 3600;

/** 소수 자리수를 맞춘 뒤 끝의 0을 지운다: 0.80 → "0.8" */
const fmt = (x: number, digits = 2) => String(Number(x.toFixed(digits)));

/** 섹션 6블록의 화면 문장을 한 덩어리로 */
const text = (b: Blocks) =>
  [
    b.question,
    b.clash.intuition,
    b.clash.theory,
    b.clash.gap,
    b.experiment.prompt,
    ...b.experiment.choices.map((c) => c.text),
    b.experiment.result,
    ...(b.experiment.table?.rows.flat() ?? []),
    b.experiment.tryThis,
    ...b.explain.what,
    ...b.explain.why,
    ...b.keep,
  ].join("\n");

const sec = (chapter: number, section: number) => sr.chapters[chapter - 1].sections[section - 1].blocks;
const formula = (id: string) => sr.formulas.find((f) => f.id === id)!;

describe("1장 속도 합성 (F+)", () => {
  const b = sec(1, 5);
  it("시속 100 km 기차에서 30 km 공: 130보다 약 0.0000000000003 km 느리다", () => {
    const short = additionShortfall(100 / C_KMH, 30 / C_KMH) * C_KMH;
    expect(Number(short.toPrecision(1))).toBe(3e-13);
    expect(b.experiment.table?.rows[0][3]).toContain("약 0.0000000000003 km");
  });
  it("0.5c + 0.5c → 0.8c, 0.9c + 0.9c → 약 0.994c, 빛 + 0.5c → c", () => {
    expect(add(0.5, 0.5)).toBeCloseTo(0.8, 10);
    expect(b.experiment.result).toContain(`${fmt(add(0.5, 0.5))}c`);
    expect(b.experiment.table?.rows[2][3]).toBe(`약 ${fmt(add(0.9, 0.9), 3)}c`);
    expect(add(1, 0.5)).toBe(1);
  });
});

describe("1장 피조 실험 각주 (SR-S-51)", () => {
  const note = sr.chapters[0].footnotes?.find((f) => f.text.startsWith("피조"))?.text ?? "";
  const n = 1.333; // 물의 굴절률
  const water = 7; // 물 속도 m/s
  // 속도 합성으로 흐르는 물속 빛의 속도를 구하고, 고인 물속 빛보다 얼마나 빨라졌는지 (m/s)
  const gain = (add(1 / n, water / C_MS) - 1 / n) * C_MS;
  it("고인 물속 빛은 c의 약 0.75배", () => {
    expect(fmt(1 / n)).toBe("0.75");
    expect(note).toContain("약 0.75배");
  });
  it("물이 초속 7 m로 흐르면 빛은 약 3 m만 빨라진다 (그냥 더하면 7 m)", () => {
    expect(Math.round(gain)).toBe(3);
    expect(gain / water).toBeCloseTo(1 - 1 / n ** 2, 6); // 약 0.44
    expect(note).toContain("초속 7 m");
    expect(note).toContain("약 3 m만");
  });
});

describe("2장 동시성 (SR-S-32)", () => {
  const b = sec(2, 3);
  /** 땅에서 동시인 두 사건이 dx 떨어져 있을 때 기차(v)에서 잰 시각 차 = γ·v·dx (c = 1) */
  const lag = (dx: number, v: number) => -lorentz(0, dx, v).t;
  it("10광년 → 7.5년, 20광년 → 15년 (0.6c)", () => {
    expect(lag(10, 0.6)).toBeCloseTo(7.5, 10);
    expect(lag(20, 0.6)).toBeCloseTo(15, 10);
    expect(b.experiment.prompt).toContain("7.5년");
    expect(b.experiment.result).toContain("15년");
  });
  it("200만 광년, 0.001c → 약 2000년", () => {
    expect(Math.round(lag(2e6, 0.001) / 100) * 100).toBe(2000);
    expect(b.experiment.tryThis).toContain("약 2000년");
  });
  it("300 km 떨어진 두 곳, 시속 300 km KTX → 약 0.0000000003초", () => {
    const v = 300 / C_KMH;
    const secs = (gamma(v) * v * 300) / C_KMS; // γ·(v/c)·(Δx/c)
    expect(Number(secs.toPrecision(1))).toBe(3e-10);
    expect(b.explain.what[1]).toContain("약 0.0000000003초");
  });
});

describe("3장 시간 지연 (F2, F1)", () => {
  it("0.6c: 땅 10초, 기차 8초 / 0.8c: 6초", () => {
    expect(proper(10, 0.6)).toBeCloseTo(8, 10);
    expect(proper(10, 0.8)).toBeCloseTo(6, 10);
    expect(sec(3, 1).experiment.result).toContain("8초");
    expect(sec(3, 1).experiment.tryThis).toContain("6초");
  });
  it("빛시계 삼각형: 8·6·10칸 (0.6c), 6·8·10칸 (0.8c), γ 1.25와 약 1.67", () => {
    for (const [v, up] of [
      [0.6, 8],
      [0.8, 6],
    ] as const) {
      expect(Math.hypot(10 * v, up)).toBeCloseTo(10, 10);
      expect(10 / up).toBeCloseTo(gamma(v), 10);
    }
    const t = sec(3, 2).experiment.table!;
    expect(t.rows[0][4]).toBe(fmt(gamma(0.6)));
    expect(t.rows[1][4]).toBe(`약 ${fmt(gamma(0.8))}`);
    expect(gamma(0.99)).toBeGreaterThan(7);
  });
  it("뮤온: 2.2 μs, 0.998c → 약 660 m, 약 15.8배, 약 35 μs, 약 10.4 km / 0.99c → 약 7.09, 약 4.6 km", () => {
    const b = sec(3, 4);
    const tau = 2.2e-6;
    const noDilationM = 0.998 * C_MS * tau;
    expect(Math.round(noDilationM / 10) * 10).toBe(660);
    expect(fmt(gamma(0.998), 1)).toBe("15.8");
    expect(Math.round(dilate(tau, 0.998) * 1e6)).toBe(35);
    expect(fmt((noDilationM * gamma(0.998)) / 1000, 1)).toBe("10.4");
    expect(fmt(gamma(0.99))).toBe("7.09");
    expect(fmt((0.99 * C_MS * dilate(tau, 0.99)) / 1000, 1)).toBe("4.6");
    for (const s of ["약 660 m", "약 15.8배", "약 35마이크로초", "약 10.4 km", "약 7.09", "약 4.6 km"]) expect(text(b)).toContain(s);
  });
});

describe("4장 길이 수축 (F3)", () => {
  it("100 m 기차: 0.6c 80 m, 0.8c 60 m, 0.99c 약 14 m", () => {
    expect(contract(100, 0.6)).toBeCloseTo(80, 10);
    expect(contract(100, 0.8)).toBeCloseTo(60, 10);
    expect(Math.round(contract(100, 0.99))).toBe(14);
    expect(sec(4, 1).experiment.result).toContain("80 m");
    expect(sec(4, 1).experiment.tryThis).toContain("60 m");
    expect(sec(4, 1).experiment.tryThis).toContain("약 14 m");
  });
  it("기차와 터널: 땅에서 기차 80 m, 기차에서 터널 64 m", () => {
    const t = sec(4, 3).experiment.table!;
    expect(t.rows[0]).toEqual(["기차 길이", `${contract(100, 0.6)} m`, "100 m"]);
    expect(t.rows[1]).toEqual(["터널 길이", "80 m", `${fmt(contract(80, 0.6))} m`]);
  });
});

describe("5장 시공간 (F4, S)", () => {
  it("땅 (10년, 6광년) → 0.6c 기차 (8년, 0광년), 0.8c 기차 (약 8.67년, 약 −3.33광년), 간격² 64", () => {
    const e6 = lorentz(10, 6, 0.6);
    const e8 = lorentz(10, 6, 0.8);
    expect(e6.t).toBeCloseTo(8, 10);
    expect(e6.x).toBeCloseTo(0, 10);
    expect(fmt(e8.t)).toBe("8.67");
    expect(fmt(e8.x)).toBe("-3.33");
    for (const e of [{ t: 10, x: 6 }, e6, e8]) expect(interval(e.t, e.x)).toBeCloseTo(64, 10);
    const rows = sec(5, 3).experiment.table!.rows;
    expect(rows[2]).toEqual(["0.8c 기차", `약 ${fmt(e8.t)}년`, `뒤쪽으로 약 ${fmt(-e8.x)}광년`, "64"]);
  });
  it("사건 (0년, 10광년)은 기차에서 −7.5년", () => {
    expect(lorentz(0, 10, 0.6).t).toBeCloseTo(-7.5, 10);
    expect(sec(5, 5).experiment.tryThis).toContain("−7.5년");
  });
  it("광원뿔 절: (3년, 5광년)은 원뿔 밖(9 − 25 = −16), 0.6c에서 동시·넘으면 먼저 (SR-S-47·48)", () => {
    expect(interval3(3, 5, 0)).toBe(-16);
    expect(sec(5, 4).experiment.result).toContain("9 − 25 = −16");
    expect(lorentz3({ t: 3, x: 5, y: 0 }, 0.6).t).toBeCloseTo(0, 10);
    expect(lorentz3({ t: 3, x: 5, y: 0 }, 0.61).t).toBeLessThan(0);
    expect(sec(5, 4).experiment.tryThis).toContain("0.6c보다 올려");
    // 0.6c: 시간축 1년에 0.6광년, '같은 순간' 면 1광년에 0.6년 (SR-S-49)
    expect(lorentz3({ t: 1, x: 0.6, y: 0 }, 0.6).x).toBeCloseTo(0, 10);
    expect(lorentz3({ t: 0.6, x: 1, y: 0 }, 0.6).t).toBeCloseTo(0, 10);
    expect(sec(5, 4).explain.why[0]).toContain("1년에 0.6광년씩");
  });
});

describe("6장 쌍둥이 (SR-S-16, SR-S-40)", () => {
  const v = 99 / 101;
  const d = 99;
  it("γ = 5.05, 지구 202년, 여행자 40년, 여행자가 잰 거리 19.6광년", () => {
    expect(gamma(v)).toBeCloseTo(5.05, 10);
    expect((2 * d) / v).toBeCloseTo(202, 10);
    expect(proper((2 * d) / v, v)).toBeCloseTo(40, 10);
    expect(fmt(contract(d, v), 1)).toBe("19.6");
    expect(fmt(v)).toBe("0.98");
    for (const s of ["5.05", "202년", "40년", "약 19.6광년"]) expect(text(sec(6, 1))).toContain(s);
  });
  it("0.9c면 여행자 시계로 약 96년", () => {
    expect(Math.round(proper((2 * d) / 0.9, 0.9))).toBe(96);
    expect(sec(6, 1).experiment.tryThis).toContain("약 96년");
  });
  it("반환점과 같은 순간의 지구 시계: 가는 기준 약 3.96년, 오는 기준 약 198.04년, 건너뜀 약 194.08년", () => {
    const turn = { t: d / v, x: d }; // 지구가 잰 반환 사건 (101년, 99광년)
    // 지구 시계(x = 0)의 기록 중 반환 사건과 같은 순간: 기차 시각 t′가 같은 지구 사건의 t
    const sameMoment = (u: number) => lorentz(turn.t, turn.x, u).t / gamma(u);
    const out = sameMoment(v);
    const back = sameMoment(-v);
    expect(lorentz(out, 0, v).t).toBeCloseTo(lorentz(turn.t, turn.x, v).t, 10);
    expect(fmt(out)).toBe("3.96");
    expect(fmt(back)).toBe("198.04");
    expect(fmt(back - out)).toBe("194.08");
    expect(out + (back - out) + out).toBeCloseTo(202, 10);
    const t = text(sec(6, 3));
    for (const s of ["약 3.96년", "약 198.04년", "약 194.08년", "3.96 + 194.08 + 3.96 = 202년"]) expect(t).toContain(s);
  });
  it("0.6c면 건너뛰는 몫 약 119년", () => {
    const jump = (u: number) => lorentz(d / u, d, -u).t / gamma(u) - lorentz(d / u, d, u).t / gamma(u);
    expect(Math.round(jump(0.6))).toBe(119);
    expect(sec(6, 3).experiment.tryThis).toContain("약 119년");
  });
});

describe("7장 에너지 (F5, SR-S-41)", () => {
  it("1 g → 약 90조 J, TNT 약 2만 1천 톤, c² 약 9경", () => {
    const J = 1e-3 * C_MS * C_MS;
    expect(Math.round(J / 1e12)).toBe(90);
    const tons = J / 4.184e9;
    expect(Math.round(tons / 1000)).toBe(21);
    expect(Math.round((C_MS * C_MS) / 1e16)).toBe(9);
    const b = sec(7, 1);
    expect(b.experiment.result).toContain("약 90조 J");
    expect(b.experiment.result).toContain("약 2만 1천 톤");
    expect(b.explain.why[0]).toContain("약 9경");
  });
  it("운동 에너지 표: (γ − 1) 대 ½v² (mc² 단위)", () => {
    const rows = sec(7, 2).experiment.table!.rows;
    const want: [number, string, string][] = [
      [0.1, `약 ${fmt(gammaMinusOne(0.1), 5)}`, fmt(0.5 * 0.01, 3)],
      [0.6, fmt(gammaMinusOne(0.6)), fmt(0.5 * 0.36)],
      [0.8, `약 ${fmt(gammaMinusOne(0.8))}`, fmt(0.5 * 0.64)],
      [0.99, `약 ${fmt(gammaMinusOne(0.99))}`, `약 ${fmt(0.5 * 0.99 * 0.99)}`],
    ];
    expect(rows).toEqual(want.map(([v, ke, half]) => [`${v}c`, ke, half]));
    expect(gammaMinusOne(0.8) / (0.5 * 0.64)).toBeCloseTo(2, 0); // "약 두 배"
  });
  it("0.999c: 21배가 넘고, ½mv²는 0.5 미만", () => {
    expect(gammaMinusOne(0.999)).toBeGreaterThan(21);
    expect(0.5 * 0.999 * 0.999).toBeLessThan(0.5);
  });
  it("0.6c: pc 0.75, E 1.25, 1.5625 = 0.5625 + 1", () => {
    const { E, pc } = energy(1, 0.6);
    expect(pc).toBeCloseTo(0.75, 10);
    expect(E).toBeCloseTo(1.25, 10);
    expect(E * E).toBeCloseTo(pc * pc + 1, 10);
    expect(sec(7, 3).experiment.result).toContain("0.5625 + 1 = 1.5625");
  });
});

describe("수식 카드 숫자 (A3-12)", () => {
  const v = 0.6;
  const g = gamma(v);

  it("F1 감마: 계산 순서와 빛시계 유도", () => {
    expect(formula("gamma").calc?.map((c) => c.value)).toEqual([v, v * v, 1 - v * v, Math.sqrt(1 - v * v), g].map((x) => fmt(x)));
    expect(formula("gamma").steps?.at(-1)?.at06).toContain(`${fmt(g)} × 8`);
  });

  it("F2 시간 지연·F3 길이 수축 항 값", () => {
    expect(formula("time").groups?.map((x) => x.at06)).toEqual([`${proper(10, v)}초`, fmt(g), `${dilate(8, v)}초`]);
    expect(formula("length").groups?.map((x) => x.at06)).toEqual(["100 m", fmt(g), `${contract(100, v)} m`]);
  });

  it("F3 유도: 10광년 → 약 16.67년 → 약 13.33년 → 8광년", () => {
    const st = formula("length").steps!;
    expect(st[0].at06).toContain(`약 ${fmt(10 / v)}년`);
    expect(st[1].at06).toContain(`약 ${fmt(10 / v / g)}년`);
    expect(st[2].at06).toContain(`${fmt((10 / g) * 1)}광년`);
    expect(contract(10, v)).toBeCloseTo(8, 10);
  });

  it("F4 로렌츠 변환: (10, 6) 항 값, 빛 확인 (5, 5) → (2.5, 2.5), KTX γ − 1", () => {
    const want = [6 - v * 10, g * (6 - v * 10), v * 6, 10 - v * 6, g * (10 - v * 6)].map((x) => fmt(x));
    expect(formula("lorentz").groups?.map((x) => x.at06)).toEqual(want);
    const light = lorentz(5, 5, v);
    expect(light.t).toBeCloseTo(2.5, 10);
    expect(light.x).toBeCloseTo(2.5, 10);
    expect(Number(gammaMinusOne(300 / C_KMH).toPrecision(1))).toBe(4e-14);
    expect(formula("lorentz").steps?.at(-1)?.at06).toContain("0.00000000000004");
  });

  it("F5 에너지: 항 값과 확인", () => {
    const { E, pc } = energy(1, v);
    expect(formula("energy").groups?.map((x) => x.at06)).toEqual(["1", fmt(pc), String(pc * pc + 1), fmt(E)]);
    expect(formula("energy").calc?.at(-1)?.value).toBe(`${E * E} = ${pc * pc} + 1`);
  });

  it("F+ 속도 합성: 0.6c + 0.6c, 역변환으로 t = 1.7, x = 1.5", () => {
    expect(formula("add").groups?.map((x) => x.at06)).toEqual([fmt(v + v), fmt(v * v), fmt(1 + v * v), fmt(add(v, v))]);
    const e = lorentzInverse(1, v * 1, v);
    expect(e.t).toBeCloseTo(1.7, 10);
    expect(e.x).toBeCloseTo(1.5, 10);
    expect(e.x / e.t).toBeCloseTo(add(v, v), 10);
  });

  it("S 시공간 간격: 100 − 36 = 64", () => {
    expect(formula("interval").groups?.map((x) => x.at06)).toEqual(["100", "36", String(interval(10, 6))]);
    expect(formula("interval").calc?.at(-1)?.value).toBe(String(Math.round(interval(lorentz(10, 6, v).t, lorentz(10, 6, v).x))));
  });
});

describe("홈 체험 무대 판독기 (R-4 FIG-05 0.10)", () => {
  it("0.6c: 땅 10초 동안 기차 8초, 한 번 건너면(땅 10칸 = 8γ)에 땅 1.25초·기차 1초, 비는 늘 γ", async () => {
    const { clockSeconds } = await import("../src/figures/hero-clock");
    const a = clockSeconds(80, 0.6);
    expect(a.ground).toBeCloseTo(10, 10);
    expect(a.train).toBeCloseTo(8, 10);
    const b = clockSeconds(8 * 1.25, 0.6);
    expect(b.ground).toBeCloseTo(1.25, 10);
    expect(b.train).toBeCloseTo(1, 10);
    for (const v of [0, 0.3, 0.8, 0.99]) {
      const c = clockSeconds(40, v);
      expect(c.ground / c.train).toBeCloseTo(1 / Math.sqrt(1 - v * v), 10);
    }
  });

  it("빛이 다 건너고 그림이 멈춰 선 동안에는 초도 멈춘다: 세 번 건너면 기차 3초 (R-4 0.19)", async () => {
    const { clockSeconds, crossed } = await import("../src/figures/hero-clock");
    const T = 8 * 1.25;
    let run = 0;
    for (let n = 0; n < 3; n++) for (let t = 0; t < T + 6; t += 0.07) run += crossed(t, 0.07, T);
    expect(clockSeconds(run, 0.6).train).toBeCloseTo(3, 9);
    expect(clockSeconds(run, 0.6).ground).toBeCloseTo(3.75, 9);
  });
});

describe("웹 출처 2차 대조에서 고친 문장의 수 (R-4 0.22)", () => {
  const lag = (dx: number, v: number) => -lorentz(0, dx, v).t; // 땅에서 동시인 두 사건, 땅에서 잰 거리 dx

  it("SR-S-32 어긋남은 땅에서 잰 거리에 비례하고, 속도에는 비례보다 가파르게 커진다", () => {
    expect(lag(20, 0.6) / lag(10, 0.6)).toBeCloseTo(2, 12);
    expect(lag(10, 0.002) / lag(10, 0.001)).toBeCloseTo(2, 4);
    expect(lag(10, 0.9) / lag(10, 0.45)).toBeGreaterThan(4);
  });

  it("SR-S-13 느려도 아주 멀면 시각이 그대로가 아니다", () => {
    expect(lag(6, 1e-6)).toBeLessThan(1e-5);
    expect(lag(2_000_000, 0.001)).toBeCloseTo(2000, 0);
  });

  it("SR-S-23 같은 방향이면 그냥 더한 값보다 작고, 반대 방향이면 크다", () => {
    expect(add(0.5, 0.3)).toBeLessThan(0.8);
    expect(add(0.5, -0.3)).toBeGreaterThan(0.2);
  });

  it("SR-S-38 도중에 방향을 바꾼 시계는 간격보다 적게 잰다: 40 < 202", () => {
    const v = 99 / 101;
    expect(2 * Math.sqrt(interval(101, 99))).toBeCloseTo(40, 9);
    expect(202 / gamma(v)).toBeCloseTo(40, 9);
    expect(Math.sqrt(interval(202, 0))).toBe(202);
  });
});
