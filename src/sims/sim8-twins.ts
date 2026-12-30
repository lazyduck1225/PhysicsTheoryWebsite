// SIM-8 쌍둥이 (formula-map 6절, 6장). 시공간 다이어그램 위 두 사람의 길과 나이. c = 1, 단위는 년과 광년, 빛은 45° (R-6 DS-42).
// 기본값은 6장 숫자: 반환점 99광년, 속도 99/101 c, γ = 5.05, 지구 202년 / 여행자 40년.
// '같은 순간' 선이 지구 쪽 시간축과 만나는 곳은 로렌츠 변환으로 계산한다 (가는 길 3.96년, 오는 길 198.04년).
// 방향을 바꾸는 시간 T(지구 시계)를 주면, 그동안 속도가 +v에서 −v로 고르게 바뀐다고 친다 (6장 2절 "이걸 해 보세요").
import { gamma, lorentz, proper } from "../physics/special-relativity";
import { s } from "../ui/dom";
import { fix, plain } from "../ui/num";
import { cell, type Frame, label, line, makeFrame, put, slider } from "./frame";

export const TWIN_V = 99 / 101;
export const TWIN_D = 99;

export interface Trip {
  /** 지구 시계로 잰 왕복 시간 */
  total: number;
  /** 지구 시각 t에서 여행자 위치 */
  x(t: number): number;
  /** 지구 시각 t에서 여행자 속도 */
  u(t: number): number;
  /** 지구 시각 t까지 여행자 시계가 간 시간 */
  age(t: number): number;
}

/** 0 ~ w 사이 √(1 − u²)의 넓이 꼴: F(w) = (w√(1−w²) + arcsin w) / 2 */
const F = (w: number) => (w * Math.sqrt(1 - w * w) + Math.asin(w)) / 2;

export function trip(v: number, d: number, T = 0): Trip {
  const th = d / v; // 반환점에 닿는 지구 시각 (꺾는 시간이 0일 때)
  const half = Math.min(T, 2 * th) / 2;
  const a = th - half;
  const b = th + half;
  const xa = v * a;
  const ageA = proper(a, v);
  const turnAge = half > 0 ? ((2 * half) / (2 * v)) * (F(v) - F(-v)) : 0;
  const u = (t: number) => (half === 0 ? (t <= th ? v : -v) : t < a ? v : t > b ? -v : v * (1 - (t - a) / half));
  return {
    total: 2 * th,
    u,
    x: (t) => (t <= a ? v * t : t <= b ? xa + v * (t - a - (t - a) ** 2 / (2 * half)) : xa - v * (t - b)),
    age: (t) => {
      if (t <= a) return proper(t, v);
      if (t <= b) return ageA + ((2 * half) / (2 * v)) * (F(v) - F(u(t)));
      return ageA + turnAge + proper(t - b, v);
    },
  };
}

/** 반환점에서 '같은 순간' 선이 지구(x = 0)와 만나는 지구 시각: 가는 우주선, 오는 우주선 */
export function turnaroundEarthTimes(v: number, d: number): { out: number; back: number } {
  const th = d / v;
  // 가는 우주선 시계로 반환점 사건과 같은 시각인 지구 사건: γ·t_E = t'(반환점)
  const out = lorentz(th, d, v).t / gamma(v);
  const back = lorentz(th, d, -v).t / gamma(v);
  return { out, back };
}

export function sim8(spec: string, simplified?: string[]): HTMLElement {
  const nowLines = spec.includes("같은 순간");
  const paths = spec.includes("길 비교");
  const agesOnly = spec.includes("나이 비교") && !spec.includes("다이어그램");
  return makeFrame({
    title: nowLines ? "반환점의 '같은 순간' (SIM-8)" : paths ? "두 사람의 길 (SIM-8)" : "쌍둥이 나이 비교 (SIM-8)",
    W: 640,
    H: 420,
    compact: { H: 440 },
    speed: { v0: TWIN_V, min: 0.5, max: 0.99 },
    play: { rate: 0.1, tMax: 1, start: 1 },
    grab: {
      at: (f) => {
        const p = place(f);
        return [p.X(p.tr.x(p.now)), p.Y(p.now)];
      },
      to: (f, _x, y) => {
        const p = place(f);
        f.toT((p.Y(0) - y) / (p.Y(0) - p.Y(p.tr.total)));
      },
      axis: "y",
      hint: "여행한 쌍둥이를 위아래로 끌면 시간이 흐릅니다.",
    },
    legend: ["ground", "train", "light"],
    legendNames: { ground: "지구에 남은 쌍둥이", train: "여행한 쌍둥이", light: "빛" },
    simplified,
    opt: { d: TWIN_D, T: 0 },
    formula: (f) => {
      if (nowLines || Number(f.opt.T) > 0) return null;
      const tr = trip(f.v, Number(f.opt.d));
      return `\\Delta t_0 = \\frac{\\Delta t}{\\gamma} = \\frac{${fix(tr.total, 2)}}{${fix(gamma(f.v), 3)}} = ${fix(tr.age(tr.total), 2)}`;
    },
    draw: (f) => draw(f, nowLines),
    extra: (f) => {
      const out = [];
      if (paths) out.push(slider(f, "T", { min: 0, max: 20, step: 0.5, text: (T) => `방향을 바꾸는 시간 (지구 시계로) ${fix(T, 1)}년`, end: (T) => `${T}년`, aria: "방향을 바꾸는 시간 (년)" }));
      if (!agesOnly && !paths) out.push(slider(f, "d", { min: 10, max: 99, step: 1, text: (d) => `반환점까지 ${d}광년`, end: (d) => `${d}광년`, aria: "반환점까지 거리 (광년)" }));
      return out;
    },
  }).root;
}

/** 화면 자리. 1년과 1광년이 같은 크기라 빛이 45°다. 좁은 화면에서는 나이 막대가 그림 아래로 내려간다 */
function place(f: Frame): { tr: Trip; X: (x: number) => number; Y: (t: number) => number; now: number } {
  const d = Number(f.opt.d);
  const tr = trip(f.v, d, Number(f.opt.T));
  const hh = f.compact ? 320 : f.H;
  const unit = Math.min((hh - 70) / tr.total, 250 / d);
  const x0 = f.compact ? 100 : 80;
  return { tr, X: (x) => x0 + x * unit, Y: (t) => hh - 30 - t * unit, now: f.t * tr.total };
}

function draw(f: Frame, nowLines: boolean): void {
  const v = f.v;
  const d = Number(f.opt.d);
  const { tr, X, Y, now } = place(f);

  // 축과 빛 (반환점에 닿았다 돌아오는 빛)
  f.svg.append(
    line(X(0), Y(0), X(d) + 20, Y(0), "stroke-muted", 1),
    label(X(0), Y(0) + 20, "출발", "small", "middle"),
    put(f, X(d), Y(0) + 20, `반환점 ${d}광년`),
    line(X(0), Y(0), X(d), Y(d), "stroke-light", 1.5),
    line(X(d), Y(d), X(0), Y(2 * d), "stroke-light", 1.5),
    line(X(d), Y(0), X(d), Y(tr.total), "stroke-line", 1),
  );
  // 두 사람의 길
  const pts: string[] = [];
  for (let k = 0; k <= 300; k++) {
    const t = (k / 300) * tr.total;
    pts.push(`${X(tr.x(t))},${Y(t)}`);
  }
  f.svg.append(line(X(0), Y(0), X(0), Y(tr.total), "stroke-ground", 3), s("polyline", { points: pts.join(" "), fill: "none", class: "stroke-train", "stroke-width": 3 }));
  // 자기 시계 눈금 (10년마다)
  const step = tr.total > 300 ? 20 : 10;
  for (let y = step; y < tr.total; y += step) f.svg.append(s("circle", { cx: X(0), cy: Y(y), r: 2.5, class: "fill-ground" }));
  let next = step;
  for (let k = 1; k <= 600; k++) {
    const t = (k / 600) * tr.total;
    if (tr.age(t) >= next) {
      f.svg.append(s("circle", { cx: X(tr.x(t)), cy: Y(t), r: 2.5, class: "fill-train" }));
      next += step;
    }
  }
  f.svg.append(put(f, X(0) - 6, Y(tr.total) - 20, `재회 (지구 시계 ${fix(tr.total, 1)}년)`, "small", "start"));

  // '같은 순간' 선
  let readNow = "";
  if (nowLines) {
    const ta = turnaroundEarthTimes(v, d);
    const th = d / v;
    for (const tE of [ta.out, ta.back]) {
      f.svg.append(
        s("line", { x1: X(0), y1: Y(tE), x2: X(d), y2: Y(th), class: "stroke-train", "stroke-width": 1.5, "stroke-dasharray": "2 4" }),
        s("circle", { cx: X(0), cy: Y(tE), r: 5, class: "fill-accent" }),
        label(X(0) - 8, Y(tE) + 4, `${fix(tE, 2)}년`, "small", "end"),
      );
    }
    // 지금 여행자의 '같은 순간' 선 (여행자 속도 u, 기울기 u)
    const x0 = tr.x(now);
    const u = tr.u(now);
    const tE = now - u * x0;
    if (now > 0 && now < tr.total) {
      f.svg.append(line(X(0), Y(tE), X(x0), Y(now), "stroke-accent", 1));
      readNow = fix(tE, 2);
    }
  }
  // 지금 위치
  f.svg.append(
    line(X(0), Y(now), X(d) + 10, Y(now), "stroke-ground", 0.5),
    s("circle", { cx: X(0), cy: Y(now), r: 6, class: "fill-ground" }),
    s("circle", { cx: X(tr.x(now)), cy: Y(now), r: 6, class: "fill-train" }),
  );

  // 나이 막대
  const [bx, by] = f.compact ? [14, 346] : [360, 40];
  const bw = (years: number) => (years / tr.total) * (f.W - bx - 30);
  const earthAge = now;
  const travAge = tr.age(now);
  f.svg.append(
    label(bx, by + 14, `지구 쌍둥이 +${fix(earthAge, 1)}년`, "small"),
    s("rect", { x: bx, y: by + 22, width: Math.max(1, bw(earthAge)), height: f.compact ? 18 : 24, rx: 0, class: "fill-ground" }),
    label(bx, by + (f.compact ? 62 : 80), `여행한 쌍둥이 +${fix(travAge, 1)}년`, "small"),
    s("rect", { x: bx, y: by + (f.compact ? 70 : 88), width: Math.max(1, bw(travAge)), height: f.compact ? 18 : 24, rx: 0, class: "fill-train" }),
  );

  const end = tr.age(tr.total);
  const cells = [cell("γ", plain(gamma(v), 3)), cell("다시 만나면 지구 쌍둥이", `+${fix(tr.total, 1)}년`), cell("여행한 쌍둥이", `+${fix(end, 1)}년`)];
  if (nowLines) {
    const ta = turnaroundEarthTimes(v, d);
    cells.push(cell("반환점과 '같은 순간'인 지구 시계, 가는 우주선 기준", `${fix(ta.out, 2)}년`), cell("오는 우주선 기준", `${fix(ta.back, 2)}년`));
    cells.push(cell("건너뛰는 몫", `${fix(ta.back - ta.out, 2)}년`));
    if (readNow) cells.push(cell("지금 여행자의 '같은 순간' 지구 시계", `${readNow}년`));
  }
  f.readout.replaceChildren(...cells);
}
