/**
 * 특수상대론 계산 함수. 화면과 테스트가 이 함수들을 똑같이 쓴다 (NFR-Q-04).
 * 단위: c = 1. 속도 v는 빛 속도에 대한 비율(v/c), 시간은 년, 거리는 광년처럼 생각하면 된다.
 * 수식 원본: docs/formula-map.md
 */

/** 속도가 빛 속도 이상이면 계산을 막는다 (FR-S-06). */
function assertSubluminal(v: number): void {
  if (!Number.isFinite(v) || Math.abs(v) >= 1) {
    throw new RangeError(`속도는 -1 < v < 1 이어야 합니다 (받은 값: ${v}). 질량이 있으면 빛 속도에 닿을 수 없습니다.`);
  }
}

/** F1. 감마 γ = 1/√(1 − v²) */
export function gamma(v: number): number {
  assertSubluminal(v);
  return 1 / Math.sqrt(1 - v * v);
}

/**
 * γ − 1. KTX처럼 아주 느린 속도에서도 0으로 뭉개지지 않게 계산한다 (NFR-Q-03, NFR-Q-05).
 * s = √(1−v²) 일 때 γ − 1 = (1 − s)/s = v² / (s(1 + s)).
 */
export function gammaMinusOne(v: number): number {
  assertSubluminal(v);
  const s = Math.sqrt(1 - v * v);
  return (v * v) / (s * (1 + s));
}

/** F2. 시간 지연: 움직이는 쪽의 자기 시간 t0가 바깥에서는 γ·t0로 잰다. */
export function dilate(t0: number, v: number): number {
  return gamma(v) * t0;
}

/** F2 역방향: 바깥 시간 t 동안 움직이는 쪽이 겪는 자기 시간. */
export function proper(t: number, v: number): number {
  return t / gamma(v);
}

/** 시간 어긋남 Δt − Δt0 = (γ − 1)·Δt0. 아주 작은 값도 자릿수가 살아 있다. */
export function timeLag(t0: number, v: number): number {
  return gammaMinusOne(v) * t0;
}

/** 바깥 시계로 t가 지나는 동안 움직이는 시계가 뒤처진 양 t − t/γ = t·(γ−1)/γ (R-4 SR-S-57). 아주 느린 속도에서도 자릿수가 산다 */
export function behind(t: number, v: number): number {
  return (gammaMinusOne(v) / gamma(v)) * t;
}

/** 움직이는 시계가 lag만큼 뒤처질 때까지 바깥 시계로 걸리는 시간. 멈춰 있으면 무한 */
export function timeToFallBehind(lag: number, v: number): number {
  return lag / behind(1, v);
}

/** F3. 길이 수축 L = L0/γ */
export function contract(L0: number, v: number): number {
  return L0 / gamma(v);
}

export interface Event2D {
  t: number;
  x: number;
}

/** F4. 로렌츠 변환: t′ = γ(t − vx), x′ = γ(x − vt) */
export function lorentz(t: number, x: number, v: number): Event2D {
  const g = gamma(v);
  return { t: g * (t - v * x), x: g * (x - v * t) };
}

/** F4 역변환: 속도 −v로 되돌린다. */
export function lorentzInverse(t: number, x: number, v: number): Event2D {
  return lorentz(t, x, -v);
}

/** 시공간 간격 s² = t² − x² (F4와 F5를 잇는 불변량, FR-M-05). */
export function interval(t: number, x: number): number {
  return t * t - x * x;
}

export interface Event3D {
  t: number;
  x: number;
  y: number;
}

/** 공간 둘로 그린 시공간 간격 s² = t² − x² − y² (광원뿔 그림, R-4 SR-S-47). */
export function interval3(t: number, x: number, y: number): number {
  return t * t - x * x - y * y;
}

/** x 방향으로 달리는 기차의 로렌츠 변환. 움직임에 수직인 y는 그대로다 (SR-S-10, SR-S-49). */
export function lorentz3(e: Event3D, v: number): Event3D {
  const p = lorentz(e.t, e.x, v);
  return { t: p.t, x: p.x, y: e.y };
}

export type Separation = "inside" | "on" | "outside";

/**
 * 원점에서 본 사건의 구역 (R-4 SR-S-47). s² > 0 원뿔 안, = 0 원뿔 면, < 0 원뿔 밖.
 * 부동소수 오차 때문에 |s²|가 eps 이하면 원뿔 면으로 본다.
 */
export function separation(s2: number, eps = 1e-9): Separation {
  if (Math.abs(s2) <= eps) return "on";
  return s2 > 0 ? "inside" : "outside";
}

/** (덤) 속도 합성 w = (u + v)/(1 + uv). u = 1(빛)도 받는다: 결과는 항상 1. */
export function add(u: number, v: number): number {
  if (Math.abs(u) > 1 || Math.abs(v) > 1) throw new RangeError("속도는 빛 속도를 넘을 수 없습니다.");
  if (Math.abs(u) === 1 && Math.abs(v) === 1 && u === -v) throw new RangeError("빛과 반대 방향 빛의 합성은 정의되지 않습니다.");
  return (u + v) / (1 + u * v);
}

/**
 * 그냥 더한 값(u + v)과 실제 합성 속도의 차이. 아주 느린 속도에서도 자릿수가 살도록
 * (u + v) − w = (u + v)·uv / (1 + uv) 로 직접 계산한다 (NFR-Q-05).
 */
export function additionShortfall(u: number, v: number): number {
  return ((u + v) * u * v) / (1 + u * v);
}

export interface EnergyMomentum {
  /** 전체 에너지 E (mc² 단위) */
  E: number;
  /** 운동량 × c */
  pc: number;
}

/** F5. 에너지-운동량: E = γm, pc = γmv, 그리고 E² = (pc)² + m² */
export function energy(m: number, v: number): EnergyMomentum {
  const g = gamma(v);
  return { E: g * m, pc: g * m * v };
}

export interface LightClock {
  /** 움직이는 시계가 자기 시간으로 간 초 = 빛이 거울 쪽으로 곧게 간 길 (칸) */
  own: number;
  /** 시계가 옆으로 간 거리 (칸) */
  run: number;
  /** 보는 사람이 잰 빛의 비스듬한 길 (칸). 빛의 속도가 c라서 t와 같다 */
  path: number;
  /** 지금 빛의 높이 (칸, 0 ~ mirror) */
  height: number;
}

/**
 * 나에 대해 v로 움직이는 빛시계를 내 시계로 t초 동안 잰 것 (R-4 SR-S-05·10·55).
 * 한 칸 = 빛이 1초 동안 가는 거리(c = 1). 거울 사이 mirror칸은 운동 방향에 수직이라 v가 바뀌어도 그대로다.
 */
export function lightClock(v: number, t: number, mirror: number): LightClock {
  const own = proper(t, v);
  const run = v * t;
  const p = own % (2 * mirror);
  return { own, run, path: Math.hypot(own, run), height: p <= mirror ? p : 2 * mirror - p };
}
