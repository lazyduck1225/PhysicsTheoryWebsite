// 수식 카드 "따라가기"의 계산 순서를 아무 v에서나 다시 만든다 (R-5 FR-F-03 "내 숫자로"), 수식 지도 노드의 현재 값 (FR-M-04).
// 숫자는 src/physics에서만 나온다 (CLAUDE.md 5절). calcAt(0.6)은 formulas.ts의 calc(원고)와 글자까지 같아야 한다 (tests/calc.test.ts).
// 각 단계는 앞 단계에서 보인 숫자를 그대로 받는다 (screens.md 7절).
import type { CalcStep } from "../types";
import { add, contract, dilate, energy, gamma, interval, lorentz, proper } from "../../src/physics/special-relativity";

/** 소수 d자리로 반올림. 반올림으로 값이 바뀌면 "약"을 붙인다 */
export function approx(x: number, d = 4): string {
  const s = String(Number(x.toFixed(d)));
  return Math.abs(Number(s) - x) > 1e-9 ? `약 ${s}` : s;
}
/** "약 0.8" → "0.8" (다음 단계 식에 넣을 때) */
const bare = (s: string) => s.replace(/^약 /, "");
const n = (x: number, d = 4) => bare(approx(x, d));

export function calcGamma(v: number): CalcStep[] {
  const sq = v * v;
  const one = 1 - sq;
  const root = Math.sqrt(one);
  return [
    { label: "v/c", value: n(v, 3) },
    { label: `제곱하기: ${n(v, 3)} × ${n(v, 3)}`, value: approx(sq) },
    { label: `1에서 빼기: 1 − ${n(sq)}`, value: approx(one) },
    { label: `√ 씌우기: √${n(one)}`, value: approx(root) },
    { label: `뒤집기: 1 ÷ ${n(root)}`, value: approx(gamma(v), 3) },
  ];
}

export function calcTime(v: number): CalcStep[] {
  const g = n(gamma(v), 3);
  return [
    { label: `γ (${n(v, 3)}c)`, value: approx(gamma(v), 3) },
    { label: "기차 시계 Δt₀", value: "8초" },
    { label: `땅에서 잰 Δt = ${g} × 8`, value: `${approx(dilate(8, v), 2)}초` },
  ];
}

export function calcLength(v: number): CalcStep[] {
  const g = n(gamma(v), 3);
  return [
    { label: `γ (${n(v, 3)}c)`, value: approx(gamma(v), 3) },
    { label: "멈춰 있을 때 길이 L₀", value: "100 m" },
    { label: `땅에서 잰 L = 100 ÷ ${g}`, value: `${approx(contract(100, v), 2)} m` },
  ];
}

/** 사건 (t, x) = (10년, 6광년)을 기차가 재면 (formula-map 4절) */
export function calcLorentz(v: number): CalcStep[] {
  const g = n(gamma(v), 3);
  const vx = v * 6;
  const a = 10 - vx;
  const b = 6 - v * 10;
  const p = lorentz(10, 6, v);
  return [
    { label: `vx/c² = ${n(v, 3)} × 6`, value: approx(vx) },
    { label: `t − vx/c² = 10 − ${n(vx)}`, value: approx(a) },
    { label: `t′ = ${g} × ${n(a)}`, value: approx(p.t, 3) },
    { label: `x − vt = 6 − ${n(v, 3)} × 10`, value: approx(b) },
    { label: `x′ = ${g} × ${n(b)}`, value: approx(Math.abs(p.x) < 1e-12 ? 0 : p.x, 3) },
  ];
}

/** 질량 몫 mc² = 1 (7장) */
export function calcEnergy(v: number): CalcStep[] {
  const { E, pc } = energy(1, v);
  return [
    { label: `γ (${n(v, 3)}c)`, value: approx(gamma(v), 3) },
    { label: `pc = γ × ${n(v, 3)} × mc² (mc² = 1)`, value: approx(pc, 3) },
    { label: "E = γ × mc²", value: approx(E, 3) },
    { label: "확인: E² = (pc)² + (mc²)²", value: `${n(E * E)} = ${n(pc * pc)} + 1` },
  ];
}

/** 공과 기차가 같은 속도 v일 때 (formula-map 7절) */
export function calcAdd(v: number): CalcStep[] {
  const sum = v + v;
  const uv = v * v;
  return [
    { label: `u + v = ${n(v, 3)} + ${n(v, 3)}`, value: approx(sum) },
    { label: `uv/c² = ${n(v, 3)} × ${n(v, 3)}`, value: approx(uv) },
    { label: `1 + ${n(uv)}`, value: approx(1 + uv) },
    { label: `w = ${n(sum)} ÷ ${n(1 + uv)}`, value: approx(add(v, v), 2) },
  ];
}

/** 같은 사건 (10년, 6광년)을 땅과 기차가 잰 시공간 간격 */
export function calcInterval(v: number): CalcStep[] {
  const p = lorentz(10, 6, v);
  const x = Math.abs(p.x) < 1e-12 ? 0 : p.x;
  return [
    { label: "땅: (cΔt)² = 10²", value: "100" },
    { label: "땅: (Δx)² = 6²", value: "36" },
    { label: "땅: s² = 100 − 36", value: String(interval(10, 6)) },
    { label: `${n(v, 3)}c 기차: ${n(p.t, 3)}² − ${n(x, 3)}²`, value: approx(interval(p.t, x), 3) },
  ];
}

/** 수식 지도 노드에 보이는 현재 값 한 줄 */
export const valueAt: Record<string, (v: number) => string> = {
  gamma: (v) => `γ = ${approx(gamma(v), 3)}`,
  time: (v) => `땅 100초 동안 기차 시계 ${approx(proper(100, v), 1)}초`,
  length: (v) => `100 m 기차가 ${approx(contract(100, v), 1)} m로 측정됩니다`,
  lorentz: (v) => {
    const p = lorentz(10, 6, v);
    return `(10년, 6광년) → (${n(p.t, 2)}년, ${n(Math.abs(p.x) < 1e-12 ? 0 : p.x, 2)}광년)`;
  },
  interval: () => `s² = ${interval(10, 6)} (누가 재도)`,
  energy: (v) => `E = ${n(energy(1, v).E, 3)}, pc = ${n(energy(1, v).pc, 3)} (mc² = 1)`,
  add: (v) => `${n(v, 2)}c와 ${n(v, 2)}c를 합치면 ${n(add(v, v), 3)}c`,
};
