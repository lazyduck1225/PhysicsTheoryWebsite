// 장 맨 위 만지는 장면 (R-5 FR-C-07, R-6 C-50, R-4 FIG-07~13). 장마다 하나.
// 답이 되는 숫자와 이름은 쓰지 않는다 (R-2 CW-27). 숫자는 src/physics에서 나온다.
import type { Chapter } from "../../content/types";
import { add, contract, gammaMinusOne, lorentzInverse, proper } from "../physics/special-relativity";
import { s } from "../ui/dom";
import { type Frame, type FrameOpts, label, line, makeFrame, put } from "./frame";
import { clockCar, clockCarPast, trainNow, trainPast, trainPath } from "./strobe";

type Scene = Pick<FrameOpts, "compact" | "draw" | "grab" | "play"> & { H: number; who: string; v0: number; max: number };

const clamp = (x: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, x));

/** 옆으로 누운 화살표 */
function arrow(f: Frame, x1: number, x2: number, y: number, cls: string): void {
  const color = cls.replace("stroke-", "fill-");
  const head = Math.min(14, Math.max(0, x2 - x1));
  f.svg.append(line(x1, y, x2 - head, y, cls, 5), s("path", { d: `M${x2},${y} l${-head},-9 v18Z`, class: color }));
}

/** 시계 하나: 한 바퀴가 12초 */
function dial(f: Frame, cx: number, cy: number, r: number, sec: number, who: "ground" | "train"): void {
  f.svg.append(s("circle", { cx, cy, r, class: `fill-stage stroke-${who}`, "stroke-width": 4 }));
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * 2 * Math.PI;
    f.svg.append(line(cx + Math.sin(a) * r * 0.76, cy - Math.cos(a) * r * 0.76, cx + Math.sin(a) * r * 0.88, cy - Math.cos(a) * r * 0.88, "stroke-muted", 1.5));
  }
  const a = (sec / 12) * 2 * Math.PI;
  const [hx, hy] = [cx + Math.sin(a) * r * 0.7, cy - Math.cos(a) * r * 0.7];
  // 지나온 만큼 옅게 칠해 두 시계의 차이가 한눈에 보인다
  const big = a > Math.PI ? 1 : 0;
  if (sec > 0.01) f.svg.append(s("path", { d: `M${cx},${cy} V${cy - r * 0.7} A${r * 0.7},${r * 0.7} 0 ${big} 1 ${hx},${hy}Z`, class: `fill-${who}`, opacity: 0.35 }));
  f.svg.append(line(cx, cy, hx, hy, `stroke-${who}`, 4), s("circle", { cx, cy, r: 4, class: `fill-${who}` }));
}

// 1장: 공은 쫓아갈수록 느리게 측정된다. 빛은 물음표 (FIG-07)
const BALL = 0.9;
const chase: Scene = {
  H: 210,
  compact: { H: 220 },
  who: "당신의 속도",
  v0: 0.4,
  max: 0.85,
  draw: (f) => {
    const x0 = f.compact ? 20 : 40;
    const w = f.W - x0 - (f.compact ? 24 : 60);
    const now = add(BALL, -f.v);
    f.svg.append(put(f, x0, 34, "당신이 잰 공의 속도", "", "start"), put(f, x0, 134, "당신이 잰 빛의 속도", "", "start"));
    f.svg.append(line(x0, 66, x0 + BALL * w, 66, "stroke-line", 5), s("circle", { cx: x0 + BALL * w, cy: 66, r: 5, class: "fill-muted" }));
    arrow(f, x0, x0 + now * w, 66, "stroke-train");
    f.svg.append(
      s("rect", { x: x0, y: 148, width: w, height: 40, fill: "none", class: "stroke-light", "stroke-width": 2 }),
      s("text", { x: x0 + w / 2, y: 177, class: "big fill-light", "text-anchor": "middle" }, "?"),
    );
  },
};

// 2장: 양 끝에 동시에 친 번개, 앞으로 가는 승객 (FIG-08). 길이 1 = 기차 반 길이, 땅의 시계
const X2 = (f: Frame, x: number) => f.W / 2 + x * (f.compact ? 100 : 180);
const bolts: Scene = {
  H: 230,
  compact: { H: 230 },
  who: "기차 속도",
  v0: 0.4,
  max: 0.5,
  play: { rate: 0.45, tMax: 2, start: 0.72 },
  grab: {
    // 앞쪽 빛은 기차 속도와 관계없이 늘 같은 빠르기로 온다. 그래서 멈춘 기차에서도 손잡이가 된다
    at: (f) => [X2(f, 1 - f.t), 132],
    to: (f, x) => f.toT(1 - (x - X2(f, 0)) / (X2(f, 1) - X2(f, 0))),
    hint: "앞쪽 번개의 빛을 옆으로 끌거나 재생을 누르면 시간이 흐릅니다.",
  },
  draw: (f) => {
    const v = f.v;
    const t = f.t;
    const px = v * t;
    const [front, back] = [1 / (1 + v), 1 / (1 - v)];
    const road = 150;
    f.svg.append(line(0, road, f.W, road, "stroke-ink", 2));
    // 기차: 번개가 친 순간 양 끝이 ±1에 있었다
    // 연속 사진 (R-6 DS-46): 땅의 시계로 0.25마다 찍힌 자리는 선으로 남는다
    if (v > 0) for (let q = 0; q < t - 0.05; q += 0.25) f.svg.append(trainPast(X2(f, v * q - 1), X2(f, v * q + 1), 112, road, (t - q) / 2));
    f.svg.append(s("path", { d: trainPath(X2(f, px - 1), X2(f, px + 1), 112, road), class: "fill-train", opacity: 0.35 }));
    for (const side of [-1, 1]) {
      const x = X2(f, side);
      f.svg.append(s("path", { d: `M${x + 5},58 l-12,26 h9 l-7,28 l18,-34 h-9 l7,-20Z`, class: "fill-accent", opacity: 0.9 }));
      const lx = side * (1 - t);
      f.svg.append(line(x, 132, X2(f, lx), 132, "stroke-light", 2.5), s("circle", { cx: X2(f, lx), cy: 132, r: 7, class: "fill-light" }));
    }
    // 한가운데 승객
    const cx = X2(f, px);
    f.svg.append(s("circle", { cx, cy: 96, r: 8, class: "fill-ink" }), line(cx, 104, cx, 124, "stroke-ink", 5), line(X2(f, 0), road, X2(f, 0), road + 10, "stroke-ground", 3));
    const say = t >= back && v === 0 ? "두 빛이 동시에 닿았습니다." : t < front ? "번개는 동시에 쳤습니다. 빛이 오는 중입니다." : t < back ? "앞쪽 빛이 승객에게 먼저 닿았습니다." : "뒤쪽 빛도 닿았습니다.";
    f.svg.append(put(f, f.W / 2, 32, say, "", "middle"), put(f, X2(f, 0), road + 28, "땅에서 잰 한가운데"));
  },
};

// 3장: 땅의 시계와 기차 시계 (FIG-09)
const SEC = 10;
const X3 = (f: Frame, v: number, t: number) => (f.compact ? 62 : 90) + ((v * t) / SEC) * (f.compact ? 226 : 470);
const clocks: Scene = {
  H: 300,
  compact: { H: 310 },
  who: "기차 속도",
  v0: 0.6,
  max: 0.99,
  play: { rate: 2, tMax: SEC, start: SEC },
  grab: {
    at: (f) => [X3(f, f.v, SEC), 216],
    to: (f, x) => f.toV((x - X3(f, 0, SEC)) / (X3(f, 1, SEC) - X3(f, 0, SEC))),
    hint: "기차를 옆으로 끌면 속도가 바뀝니다.",
  },
  draw: (f) => {
    const x = X3(f, f.v, f.t);
    const road = 276;
    const far = X3(f, f.v, SEC);
    f.svg.append(line(0, road, f.W, road, "stroke-ink", 2));
    dial(f, X3(f, 0, 0), 74, 46, f.t, "ground");
    f.svg.append(put(f, X3(f, 0, 0) + 60, 70, "땅의 시계", "", "start"));
    // 연속 사진 (R-6 DS-46): 땅의 시계로 2초마다 찍힌 자리. 길이 수축은 그리지 않는다 (R-4 FIG-09)
    const past = (cx: number, age: number) => f.svg.append(clockCarPast(cx, 46, road, age), s("circle", { cx, cy: 216, r: 42, fill: "none", class: "stroke-train", "stroke-width": 1.5, opacity: 0.5 - 0.35 * age }));
    if (f.t < SEC) past(far, 0.7);
    if (f.v > 0) for (let q = 0; q < f.t - 0.1; q += 2) past(X3(f, f.v, q), (f.t - q) / SEC);
    f.svg.append(clockCar(x, 46, road));
    dial(f, x, 216, 42, proper(f.t, f.v), "train");
    f.svg.append(put(f, x, 158, "기차의 시계"));
  },
};

// 4장: 짧게 측정되는 기차 (FIG-10). 위 줄은 멈춰 있을 때, 아래 줄은 달릴 때. 겹치면 늘어나 보인다 (R-6 DS-46 0.37)
const P4 = (f: Frame) => (f.compact ? { mid: 170, L: 290 } : { mid: 320, L: 510 });
const shorter: Scene = {
  H: 240,
  compact: { H: 240 },
  who: "기차 속도",
  v0: 0.7,
  max: 0.99,
  grab: {
    at: (f) => [P4(f).mid + contract(P4(f).L, f.v) / 2, 194],
    // 재진 길이 → 속도: L/L₀ = √(1 − v²)
    to: (f, x) => f.toV(Math.sqrt(1 - clamp((2 * (x - P4(f).mid)) / P4(f).L, 0, 1) ** 2)),
    hint: "앞코를 옆으로 끌면 그 길이로 측정되는 속도가 됩니다.",
  },
  draw: (f) => {
    const { mid, L } = P4(f);
    const len = contract(L, f.v);
    // 창문과 앞코도 같은 비율로 짧아진다
    const windows = (l: number, y: number) => [0.06, 0.21, 0.36, 0.51, 0.66].map((r) => ({ x: mid - l / 2 + l * r, y: y + 11, w: l * 0.1, h: 15 }));
    const [up, down] = [40, 164];
    const hgt = 54;
    for (const y of [up, down]) f.svg.append(line(0, y + hgt + 1, f.W, y + hgt + 1, y === down ? "stroke-ink" : "stroke-line", y === down ? 2 : 1));
    // 멈춘 기차의 두 끝을 아래로 내려 그어 얼마나 짧아졌는지 보인다
    for (const x of [mid - L / 2, mid + L / 2]) f.svg.append(s("line", { x1: x, y1: up + hgt + 6, x2: x, y2: down + hgt, class: "stroke-muted", "stroke-width": 1, "stroke-dasharray": "2 5" }));
    f.svg.append(
      s("path", { d: trainPath(mid - L / 2, mid + L / 2, up, up + hgt), class: "rest-body" }),
      ...windows(L, up).map((w) => s("rect", { x: w.x, y: w.y, width: w.w, height: w.h, class: "rest-body" })),
      trainNow(mid - len / 2, mid + len / 2, down, down + hgt, windows(len, down), L),
      put(f, mid - L / 2, up - 14, "멈춰 있을 때", "", "start"),
      put(f, mid - L / 2 + 8, down - 34, "달릴 때 땅에서 재면", "", "start"),
      line(mid - len / 2, down - 14, mid + len / 2, down - 14, "stroke-ground", 2),
      line(mid - len / 2, down - 20, mid - len / 2, down - 8, "stroke-ground", 2),
      line(mid + len / 2, down - 20, mid + len / 2, down - 8, "stroke-ground", 2),
    );
  },
};

// 5장: 빛의 선 쪽으로 접히는 기차의 눈금 (FIG-11)
const P5 = (f: Frame) => (f.compact ? { ox: 28, oy: 300, k: 28 } : { ox: 170, oy: 310, k: 29 });
const TIP = 9;
const shear: Scene = {
  H: 340,
  compact: { H: 330 },
  who: "기차 속도",
  v0: 0.4,
  max: 0.9,
  grab: {
    at: (f) => [P5(f).ox + f.v * TIP * P5(f).k, P5(f).oy - TIP * P5(f).k],
    to: (f, x) => f.toV((x - P5(f).ox) / (TIP * P5(f).k)),
    hint: "주황 시간축의 끝을 옆으로 끌어 보세요.",
  },
  draw: (f) => {
    const { ox, oy, k } = P5(f);
    const N = 10;
    const at = (x: number, t: number): [number, number] => [ox + x * k, oy - t * k];
    const g = s("g", { "clip-path": "url(#lead-shear)" });
    f.svg.append(s("defs", {}, s("clipPath", { id: "lead-shear" }, s("rect", { x: ox, y: oy - N * k, width: N * k, height: N * k }))), g);
    const seg = (a: [number, number], b: [number, number], cls: string, w: number, o = 1) => {
      const l = line(a[0], a[1], b[0], b[1], cls, w);
      l.setAttribute("opacity", String(o));
      g.append(l);
    };
    for (let n = 0; n <= N; n += 2) {
      seg(at(n, 0), at(n, N), "stroke-ground", 1, 0.45);
      seg(at(0, n), at(N, n), "stroke-ground", 1, 0.45);
    }
    // 기차가 잰 눈금 (t′, x′가 일정한 선)을 땅의 그림으로 옮긴다
    const P = (t1: number, x1: number): [number, number] => {
      const e = lorentzInverse(t1, x1, f.v);
      return at(e.x, e.t);
    };
    // 땅의 눈금처럼 시각과 거리가 0 이상인 칸만 그린다
    for (let n = 0; n <= 24; n += 2) {
      seg(P(0, n), P(60, n), "stroke-train", n ? 1.2 : 3.5, n ? 0.75 : 1);
      seg(P(n, 0), P(n, 60), "stroke-train", n ? 1.2 : 3.5, n ? 0.75 : 1);
    }
    seg(at(0, 0), at(N, N), "stroke-light", 3.5);
    const [lx, ly] = at(7.2, 7.2);
    f.svg.append(put(f, lx + 10, ly + 18, "빛", "", "start"), label(ox - 8, oy - N * k - 8, "시간 ↑", "small"), put(f, ox + N * k, oy + 20, "거리 →", "small", "end"));
  },
};

// 6장: 갔다 온 쌍둥이 (FIG-12). 지구 시계로 왕복 시간 1
const P6 = (f: Frame) => (f.compact ? { x0: 34, w: 262, bar: 292 } : { x0: 60, w: 480, bar: 500 });
const twins: Scene = {
  H: 260,
  compact: { H: 260 },
  who: "우주선 속도",
  v0: 0.8,
  max: 0.99,
  play: { rate: 0.35, tMax: 1, start: 1 },
  grab: {
    at: (f) => [P6(f).x0 + f.v * P6(f).w, 62],
    to: (f, x) => f.toV((x - P6(f).x0) / P6(f).w),
    hint: "우주선이 돌아선 곳을 옆으로 끌면 속도가 바뀝니다.",
  },
  draw: (f) => {
    const { x0, w, bar } = P6(f);
    const far = x0 + f.v * w;
    const out = f.t <= 0.5;
    const x = x0 + f.v * w * (out ? f.t * 2 : 2 - f.t * 2);
    f.svg.append(
      line(x0, 62, far, 62, "stroke-line", 2),
      s("circle", { cx: x0, cy: 62, r: 15, class: "fill-ground" }),
      put(f, x0, 28, "지구"),
      s("path", { d: `M${x + (out ? 16 : -16)},62 l${out ? -26 : 26},-10 v20Z`, class: "fill-train" }),
    );
    const bx = f.compact ? 24 : 60;
    f.svg.append(
      put(f, bx, 124, "지구에 남은 쌍둥이가 먹은 나이", "", "start"),
      s("rect", { x: bx, y: 134, width: bar * f.t, height: 26, class: "fill-ground" }),
      put(f, bx, 196, "여행을 다녀온 쌍둥이가 먹은 나이", "", "start"),
      s("rect", { x: bx, y: 206, width: bar, height: 26, fill: "none", class: "stroke-line", "stroke-width": 1.5 }),
      s("rect", { x: bx, y: 206, width: bar * proper(f.t, f.v), height: 26, class: "fill-train" }),
    );
  },
};

// 7장: 빛의 속도라는 벽과 치솟는 에너지 (FIG-13)
const P7 = (f: Frame) => (f.compact ? { x0: 24, w: 272 } : { x0: 60, w: 500 });
const wall: Scene = {
  H: 300,
  compact: { H: 300 },
  who: "물체의 속도",
  v0: 0.9,
  max: 0.99,
  grab: {
    at: (f) => [P7(f).x0 + f.v * P7(f).w, 252],
    to: (f, x) => f.toV((x - P7(f).x0) / P7(f).w),
    hint: "물체를 벽 쪽으로 밀어 보세요.",
  },
  draw: (f) => {
    const { x0, w } = P7(f);
    const base = 236;
    const tall = 196;
    const E = (v: number) => (gammaMinusOne(v) / gammaMinusOne(0.99)) * tall;
    const x = x0 + f.v * w;
    // 자리는 물체의 앞끝으로 잰다: 벽은 물체의 반폭만큼 앞에 있어, 0.99c에서도 물체가 벽에 닿지 않는다
    const R = 11;
    const wallX = x0 + w + R + 2.5;
    const pts: string[] = [];
    for (let k = 0; k <= 200; k++) pts.push(`${x0 + (k / 200) * f.v * w},${base - E((k / 200) * f.v)}`);
    f.svg.append(
      line(x0, base, wallX, base, "stroke-muted", 1),
      line(wallX, 24, wallX, 276, "stroke-light", 5),
      put(f, wallX - 12, 36, "빛의 속도", "", "end"),
      s("polyline", { points: pts.join(" "), fill: "none", class: "stroke-train", "stroke-width": 2, opacity: 0.6 }),
      s("rect", { x: x - R, y: base - E(f.v), width: 2 * R, height: E(f.v), class: "fill-train" }),
      s("circle", { cx: x, cy: 252, r: 10, class: "fill-ink" }),
      put(f, x - (E(f.v) > tall - 40 ? 18 : -11), Math.max(66, base - E(f.v) - 10), "움직임의 에너지", "", "end"),
    );
  },
};

const SCENES: Record<string, Scene> = { "FIG-07": chase, "FIG-08": bolts, "FIG-09": clocks, "FIG-10": shorter, "FIG-11": shear, "FIG-12": twins, "FIG-13": wall };

export function leadScene(lead: Chapter["lead"]): HTMLElement {
  const { H, compact, draw, grab, play, who, v0, max } = SCENES[lead.scene];
  return makeFrame({ title: lead.say, W: 640, H, compact, draw, grab, play, lead: { ask: lead.ask, who }, speed: { v0, max } }).root;
}
