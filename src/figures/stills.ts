// 모음 페이지의 작은 그림 (R-4 FIG-14, R-6 C-51): 글자 없는 연속 사진 한 장. 뜻은 바로 옆 글이 말하므로 화면 읽기에서는 숨긴다.
// 자리와 길이는 모두 src/physics에서 나온다. 수식집에서는 속도 막대를 따라 같이 바뀐다.
import type { Still } from "../../content/types";
import { add, contract, dilate, gammaMinusOne, lightClock, lorentzInverse, proper } from "../physics/special-relativity";
import { lightNow, lightPast, trainNow, trainPast, trainPath } from "../sims/strobe";
import { h, s } from "../ui/dom";
import { onV } from "../ui/speed";

const [W, H] = [240, 88];
/** 속도 막대가 없는 곳에서 그리는 속도. 에너지는 0.6c에서 거의 안 보여서 치솟기 시작하는 0.95c로 그린다 */
const vStill = (id: Still): number => (id === "energy" ? 0.95 : 0.6);
/** 그래프가 끝나는 속도: 막대의 끝(V_MAX)과 같다 */
const V_END = 0.99;

const ln = (x1: number, y1: number, x2: number, y2: number, cls: string, w = 1.5): SVGLineElement => s("line", { x1, y1, x2, y2, class: cls, "stroke-width": w });
const bar = (x: number, y: number, w: number, hgt: number, cls: string): SVGRectElement => s("rect", { x, y, width: Math.max(0, w), height: hgt, class: cls });
const steps = (n: number): number[] => Array.from({ length: n }, (_, k) => k);

/** F1: 같은 시간 동안 빛이 간 길. 왼쪽은 멈춘 시계, 오른쪽은 움직이는 시계. 길이는 같고 곧은 몫만 준다 (SR-S-55) */
function gammaStill(v: number): SVGElement[] {
  const R = 68;
  const y0 = 78;
  const [a, b] = [56, 116];
  const c = lightClock(v, 1, 10);
  return [
    ln(20, y0, W - 20, y0, "stroke-ground"),
    ln(a, y0, a, y0 - R, "stroke-light"),
    ln(b, y0, b + c.run * R, y0 - c.own * R, "stroke-light"),
    ln(b + c.run * R, y0, b + c.run * R, y0 - c.own * R, "stroke-train", 2.5),
    ...steps(4).flatMap((k) => [lightPast(a, y0 - (k / 4) * R, 3), lightPast(b + (k / 4) * c.run * R, y0 - (k / 4) * c.own * R, 3)]),
    lightNow(a, y0 - R, 5),
    lightNow(b + c.run * R, y0 - c.own * R, 5),
  ];
}

/** F2: 땅의 시계로 10초. 한 바퀴 12초 */
function timeStill(v: number): SVGElement[] {
  const r = 26;
  const cy = 44;
  const x = (t: number): number => 104 + v * t * 10;
  const dial = (cx: number, sec: number, who: "ground" | "train"): SVGElement[] => {
    const a = (sec / 12) * 2 * Math.PI;
    const [hx, hy] = [cx + Math.sin(a) * (r - 6), cy - Math.cos(a) * (r - 6)];
    return [
      s("circle", { cx, cy, r, class: `fill-stage stroke-${who}`, "stroke-width": 3 }),
      s("path", { d: `M${cx},${cy} V${cy - r + 6} A${r - 6},${r - 6} 0 ${a > Math.PI ? 1 : 0} 1 ${hx},${hy}Z`, class: `fill-${who}`, opacity: 0.4 }),
      ln(cx, cy, hx, hy, `stroke-${who}`, 3),
    ];
  };
  const past = v > 0 ? steps(5).map((k) => s("circle", { cx: x(k * 2), cy, r, fill: "none", class: "stroke-train", "stroke-width": 1.5, opacity: 0.15 + 0.07 * k })) : [];
  return [...dial(36, 10, "ground"), ...past, ...dial(x(10), proper(10, v), "train")];
}

/** F3: 위는 멈춰 있을 때, 아래는 달릴 때 땅에서 잰 길이. 겹치면 늘어나 보인다 (R-6 DS-46 0.37) */
function lengthStill(v: number): SVGElement[] {
  const [mid, L, hgt] = [120, 184, 26];
  const len = contract(L, v);
  const [up, down] = [12, 52];
  return [
    ln(0, down + hgt + 1, W, down + hgt + 1, "stroke-ground"),
    s("path", { d: trainPath(mid - L / 2, mid + L / 2, up, up + hgt), class: "rest-body" }),
    trainNow(mid - len / 2, mid + len / 2, down, down + hgt, [0.08, 0.27, 0.46, 0.65].map((k) => ({ x: mid - len / 2 + len * k, y: down + 7, w: len * 0.12, h: 8 })), L),
  ];
}

/** 시공간 그림의 틀: 거리 오른쪽, 시간 위. 한 칸 k px, 폭 X칸, 높이 T칸 밖은 자른다 */
function plane(ox: number, oy: number, k: number, X: number, T: number) {
  const at = (t: number, x: number): [number, number] => [ox + x * k, oy - t * k];
  /** 원점 쪽 (t, x)에서 시작해 먼 쪽으로 가는 선분을 틀 안까지만 */
  const seg = (a: [number, number], b: [number, number], cls: string, w: number, o = 1): SVGElement[] => {
    if (a[0] > T || a[1] > X) return [];
    const p = Math.min(1, b[0] > a[0] ? (T - a[0]) / (b[0] - a[0]) : 1, b[1] > a[1] ? (X - a[1]) / (b[1] - a[1]) : 1);
    const l = ln(...at(...a), ...at(a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p), cls, w);
    l.setAttribute("opacity", String(o));
    return [l];
  };
  return { at, seg };
}

/** F4: 기차의 눈금이 빛의 선 쪽으로 접힌다. 두 눈금 모두 0 이상인 칸만 */
function lorentzStill(v: number): SVGElement[] {
  const N = 10;
  const { seg } = plane(83, 82, 7.6, N, N);
  const P = (t: number, x: number): [number, number] => {
    const e = lorentzInverse(t, x, v);
    return [e.t, e.x];
  };
  const grid = steps(6).map((k) => k * 2);
  return [
    ...grid.flatMap((n) => [...seg([n, 0], [n, N], "stroke-ground", 1, 0.45), ...seg([0, n], [N, n], "stroke-ground", 1, 0.45)]),
    ...grid.flatMap((n) => [...seg(P(n, 0), P(n, 60), "stroke-train", n ? 1 : 2.5), ...seg(P(0, n), P(60, n), "stroke-train", n ? 1 : 2.5)]),
    ...seg([0, 0], [N, N], "stroke-light", 2.5),
  ];
}

/** F5: 빛의 속도 벽 앞에서 치솟는 움직임의 에너지. 물체의 앞끝도 벽에 닿지 않는다 */
function energyStill(v: number): SVGElement[] {
  const [x0, w, base, tall, r] = [24, 186, 78, 64, 5];
  const E = (u: number): number => (gammaMinusOne(u) / gammaMinusOne(V_END)) * tall;
  const pts = steps(101).map((k) => `${x0 + (k / 100) * v * w},${base - E((k / 100) * v)}`);
  const x = x0 + v * w;
  const wall = x0 + w + r + 2;
  return [
    ln(x0, base, wall, base, "stroke-ground"),
    ln(wall, 8, wall, base, "stroke-light", 4),
    s("polyline", { points: pts.join(" "), fill: "none", class: "stroke-train", "stroke-width": 1.5 }),
    bar(x - r, base - E(v), 2 * r, E(v), "fill-train"),
    s("circle", { cx: x, cy: base, r, class: "fill-ink" }),
  ];
}

/** F+: v로 달리는 것 위에서 또 v로 움직인다(수식 지도의 값과 같은 예). 빈 막대는 그냥 더한 값, 꽉 찬 막대는 실제로 재는 값 */
function addStill(v: number): SVGElement[] {
  const [x0, c] = [16, 104];
  return [
    s("rect", { x: x0, y: 20, width: 2 * v * c, height: 18, fill: "none", class: "ghost-body" }),
    bar(x0, 50, add(v, v) * c, 18, "fill-train"),
    ln(x0 + c, 8, x0 + c, 80, "stroke-light", 3),
  ];
}

/** S: 누가 재도 간격이 같은 사건들은 한 곡선 위에 있다. 점은 v로 움직이는 시계의 같은 똑딱 */
function intervalStill(v: number): SVGElement[] {
  const [k, T] = [8.5, 9];
  const tick = 1.2;
  const { at, seg } = plane(60, 82, k, 14, T);
  const pts = steps(60).map((i) => (i / 59) * 0.99).map((u) => at(dilate(tick, u), u * dilate(tick, u)).join(","));
  const [t, x] = [dilate(tick, v), v * dilate(tick, v)];
  return [
    ...seg([0, 0], [0, 14], "stroke-ground", 1.5),
    ...seg([0, 0], [T, 0], "stroke-ground", 1.5),
    ...seg([0, 0], [T, T], "stroke-light", 2),
    s("polyline", { points: pts.join(" "), fill: "none", class: "stroke-ground", "stroke-width": 1.5, "stroke-dasharray": "3 3" }),
    ...seg([0, 0], [t, x], "stroke-train", 2.5),
    s("circle", { cx: at(t, x)[0], cy: at(t, x)[1], r: 5, class: "fill-train" }),
  ];
}

/** 1장: 같은 시간 동안 기차와 빛이 간 자리 (땅에서 잰 것) */
function chaseStill(v: number): SVGElement[] {
  const [x0, k, y] = [44, 42, 66];
  const n = 4;
  return [
    ln(0, y, W, y, "stroke-ground"),
    ...steps(n).map((q) => trainPast(x0 + v * q * k - 36, x0 + v * q * k, y - 24, y, (n - q) / n)),
    trainNow(x0 + v * n * k - 36, x0 + v * n * k, y - 24, y),
    ln(x0, 24, x0 + n * k, 24, "stroke-light"),
    ...steps(n).map((q) => lightPast(x0 + q * k, 24)),
    lightNow(x0 + n * k, 24, 6),
  ];
}

/** 2장: 앞쪽 빛이 한가운데 승객에게 막 닿은 순간 (땅에서 잰 것) */
function boltsStill(v: number): SVGElement[] {
  const [cx, u, y] = [112, 74, 72];
  const t = 1 / (1 + v);
  const X = (x: number): number => cx + x * u;
  return [
    ln(0, y, W, y, "stroke-ground"),
    trainPast(X(-1), X(1), y - 26, y, 0.5),
    s("path", { d: trainPath(X(v * t - 1), X(v * t + 1), y - 26, y), class: "fill-train", opacity: 0.35 }),
    ...[-1, 1].flatMap((e) => [
      s("path", { d: `M${X(e) + 4},8 l-9,18 h7 l-5,19 l13,-24 h-7 l5,-13Z`, class: "fill-accent" }),
      ln(X(e), y - 9, X(e * (1 - t)), y - 9, "stroke-light", 2),
      s("circle", { cx: X(e * (1 - t)), cy: y - 9, r: 5, class: "fill-light" }),
    ]),
    s("circle", { cx: X(v * t), cy: y - 36, r: 5, class: "fill-ink" }),
    ln(X(v * t), y - 30, X(v * t), y - 17, "stroke-ink", 3),
  ];
}

/** 6장: 다시 만났을 때 두 사람이 먹은 나이 */
function twinsStill(v: number): SVGElement[] {
  const [x0, w] = [24, 192];
  const far = x0 + v * w;
  return [
    ln(x0, 20, far, 20, "stroke-line", 2),
    ...[0.25, 0.5, 0.75].map((k) => s("path", { d: `M${x0 + v * w * k + 7},20 l-13,-6 v12Z`, fill: "none", class: "stroke-train", "stroke-width": 1.5, opacity: 0.4 })),
    s("circle", { cx: x0, cy: 20, r: 9, class: "fill-ground" }),
    s("path", { d: `M${far + 9},20 l-17,-8 v16Z`, class: "fill-train" }),
    bar(x0, 42, w, 14, "fill-ground"),
    s("rect", { x: x0, y: 64, width: w, height: 14, fill: "none", class: "stroke-line", "stroke-width": 1.5 }),
    bar(x0, 64, proper(w, v), 14, "fill-train"),
  ];
}

export const STILLS: Record<Still, (v: number) => SVGElement[]> = {
  gamma: gammaStill,
  time: timeStill,
  length: lengthStill,
  lorentz: lorentzStill,
  energy: energyStill,
  add: addStill,
  interval: intervalStill,
  chase: chaseStill,
  bolts: boltsStill,
  twins: twinsStill,
};

/** 장 맨 위 장면(R-4 FIG-07~13)과 짝이 되는 작은 그림 */
const OF_SCENE: Record<string, Still> = { "FIG-07": "chase", "FIG-08": "bolts", "FIG-09": "time", "FIG-10": "length", "FIG-11": "lorentz", "FIG-12": "twins", "FIG-13": "energy" };
export const stillOf = (scene: string): Still => OF_SCENE[scene];

/** 작은 그림 하나. follow면 페이지의 속도 막대를 따라간다 */
export function still(id: Still, follow?: { v: number }): HTMLElement {
  const svg = s("svg", { viewBox: `0 0 ${W} ${H}`, "aria-hidden": "true" });
  const draw = (v: number): void => svg.replaceChildren(...STILLS[id](v));
  draw(follow?.v ?? vStill(id));
  if (follow) onV(svg, draw);
  return h("span", { class: "stage still" }, svg);
}
