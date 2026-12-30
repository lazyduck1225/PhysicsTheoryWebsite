// SIM-2 빛시계 두 개, 땅/승객 전환 (formula-map 2절). 첫 화면 ③, 3장. "뮤온" 프리셋은 3장 뮤온 섹션.
// 단위: 한 칸 = 빛이 1초 동안 가는 거리 (3장 단순화한 점). 시계의 초 = 그 시계의 빛이 거울 쪽으로 곧게 간 칸 수.
import { dilate, gamma, lightClock } from "../physics/special-relativity";
import { s } from "../ui/dom";
import { fix, plain } from "../ui/num";
import { cell, type Frame, type Observer, line, makeFrame, put } from "./frame";
import { CAR, clockCar, clockCarPast, clockFrame, clockPast, lightNow, lightPast, tick } from "./strobe";

const C_MS = 299792458;

export function sim2(spec: string, simplified?: string[]): HTMLElement {
  return spec.includes("뮤온") ? muon(simplified) : clocks(simplified, spec.includes("승객 기준") ? "train" : "ground");
}

const MIRROR = 4; // 거울 사이 (칸). 0.6c면 땅의 10초 동안 기차 빛이 한 번 오가 8칸이 된다 (3장 표)
const T_END = 10; // 보는 사람의 시계로 10초

/** 장면 배치. 가로와 세로가 같은 눈금이라 화면의 비스듬한 길 : 곧은 길이 그대로 γ : 1이다 (R-5 FR-S-17) */
function place(f: Frame): { k: number; restX: number; restTop: number; top: number; x: (run: number) => number; dir: 1 | -1; x0: number } {
  const dir = f.observer === "ground" ? 1 : -1; // 승객 기준이면 땅의 시계가 뒤로 간다
  const [k, restX, restTop, top, from] = f.compact ? [29, 34, 34, 204, 26] : [44, 60, 48, 48, 160];
  const x0 = dir === 1 ? from : from + T_END * k;
  return { k, restX, restTop, top, dir, x0, x: (run) => x0 + dir * run * k };
}

function clocks(simplified: string[] | undefined, start: Observer): HTMLElement {
  return makeFrame({
    title: "빛시계 두 개 (SIM-2)",
    W: 640,
    H: 292,
    compact: { H: 372 },
    speed: { v0: 0.6, max: 0.99 },
    observer: { ground: "땅", train: "승객", start },
    play: { rate: 2, tMax: T_END, start: T_END },
    legend: ["ground", "train", "light"],
    legendNames: { ground: "땅의 빛시계", train: "기차의 빛시계", light: "빛이 간 길 (고리 하나에 1초)" },
    note: "움직이는 쪽은 폭도 짧게 측정되지만, 이 그림에서는 그대로 그렸습니다. 시계가 가는 빠르기에는 영향이 없습니다.",
    simplified,
    grab: {
      at: (f) => {
        const p = place(f);
        return [p.x(f.v * T_END), p.top + (MIRROR * p.k) / 2];
      },
      to: (f, x) => {
        const p = place(f);
        f.toV((p.dir * (x - p.x0)) / (p.k * T_END));
      },
      hint: "움직이는 시계를 옆으로 끌면 속도가 바뀝니다.",
    },
    // 0초에는 "0 = γ × 0" 대신 식과 지금 γ만 보인다
    formula: (f) =>
      f.t === 0
        ? `\\Delta t = \\gamma\\cdot\\Delta t_0, \\quad \\gamma = ${fix(gamma(f.v), 3)}`
        : `\\Delta t = \\gamma\\cdot\\Delta t_0 \\quad\\Rightarrow\\quad ${fix(f.t, 1)} = ${fix(gamma(f.v), 3)} \\times ${fix(f.t / gamma(f.v), 2)}`,
    draw,
  }).root;
}

function draw(f: Frame): void {
  const { k, restX, restTop, top, x } = place(f);
  const me = f.observer;
  const other = me === "ground" ? "train" : "ground";
  const name = { ground: "땅의 시계", train: "기차의 시계" };
  const bottom = top + MIRROR * k;
  const Y = (height: number) => bottom - height * k;
  const now = lightClock(f.v, f.t, MIRROR);

  // 보는 사람 곁에 멈춰 있는 시계
  const rest = lightClock(0, f.t, MIRROR);
  body(f, restX, restTop, k, me);
  for (let t = 0; t <= f.t - 0.1; t++) f.svg.append(lightPast(restX, restTop + (MIRROR - lightClock(0, t, MIRROR).height) * k));
  f.svg.append(lightNow(restX, restTop + (MIRROR - rest.height) * k));
  if (f.compact) f.svg.append(put(f, restX + 34, restTop + 40, name[me], "", "start"), put(f, restX + 34, restTop + 62, `${fix(rest.own, 1)}초`, "num", "start"), put(f, restX + 34, restTop + 84, "빛이 곧게 오르내립니다", "small", "start"));
  else f.svg.append(put(f, 8, restTop - 24, `${name[me]} ${fix(rest.own, 1)}초`, "", "start"), put(f, 8, restTop + MIRROR * k + 44, `거울 사이 ${MIRROR}칸`, "small", "start"));

  // 나에 대해 움직이는 시계: 10초 동안 갈 길을 먼저 옅게 깔아 둔다. 멈춰 있어도 속도를 바꾸면 이 길이 바뀐다 (FR-S-15)
  const zigzag = (until: number) => {
    const pts: string[] = [];
    const turn = MIRROR * gamma(f.v); // 거울에서 거울까지 걸리는 시간
    for (let t = 0; t < until; t += turn) pts.push(`${x(f.v * t)},${Y(lightClock(f.v, t, MIRROR).height)}`);
    pts.push(`${x(f.v * until)},${Y(lightClock(f.v, until, MIRROR).height)}`);
    return pts.join(" ");
  };
  f.svg.append(line(0, bottom + CAR, f.W, bottom + CAR, "stroke-line", 1));
  f.svg.append(s("polyline", { points: zigzag(T_END), fill: "none", class: "stroke-light ghost", "stroke-width": 1.5 }));
  if (f.t < T_END) {
    f.svg.append(...past(f, x(f.v * T_END), top, k, other, 0.6));
  }
  // 연속 사진: 보는 사람의 시계로 1초마다 찍힌 자리 (R-6 DS-46)
  for (let t = 0; t <= f.t - 0.1; t++) f.svg.append(...past(f, x(f.v * t), top, k, other, (f.t - t) / T_END), tick(x(f.v * t), bottom + CAR + 4));
  const cx = x(now.run);
  body(f, cx, top, k, other);
  f.svg.append(s("polyline", { points: zigzag(f.t), fill: "none", class: "stroke-light", "stroke-width": 1.5 }));
  // 보는 사람의 시계로 1초마다 고리: 간격이 늘 한 칸이라 빛의 속도가 그대로라는 것이 보인다 (SR-P-02)
  for (let t = 0; t <= f.t - 0.1; t++) f.svg.append(lightPast(x(f.v * t), Y(lightClock(f.v, t, MIRROR).height)));
  f.svg.append(
    lightNow(cx, Y(now.height)),
    put(f, cx, top - 24, `${name[other]} ${fix(now.own, 1)}초`, "", "middle"),
    tick(cx, bottom + CAR + 4, true),
    put(f, (x(0) + cx) / 2, bottom + CAR + 28, `옆으로 ${fix(now.run, 1)}칸`, "small", "middle"),
  );

  const ground = me === "ground" ? rest.own : now.own;
  const train = me === "ground" ? now.own : rest.own;
  f.readout.replaceChildren(
    cell("땅의 시계", `${fix(ground, 2)}초`),
    cell("기차의 시계", `${fix(train, 2)}초`),
    cell("γ", plain(gamma(f.v), 4)),
    cell("두 빛이 간 길", `똑같이 ${fix(now.path, 1)}칸`),
    cell("그중 위아래로 간 길", `${fix(rest.own, 1)}칸과 ${fix(now.own, 1)}칸`),
  );
}

/** 시계 폭과 시계를 실은 차의 반 길이. 길이 수축은 이 장면에 그리지 않는다 (3장 단순화한 점) */
const size = (f: Frame) => (f.compact ? { w: 13, half: 24 } : { w: 18, half: 36 });

/** 지금의 시계: 기차의 시계는 낮은 차 위에 선다 */
function body(f: Frame, x: number, top: number, k: number, who: "ground" | "train"): void {
  const { w, half } = size(f);
  const bottom = top + MIRROR * k;
  if (who === "train") f.svg.append(clockCar(x, half, bottom + CAR));
  f.svg.append(clockFrame(x, top, bottom, w, who));
}

/** 지난 자리의 시계 */
function past(f: Frame, x: number, top: number, k: number, who: "ground" | "train", age: number): SVGElement[] {
  const { w, half } = size(f);
  const bottom = top + MIRROR * k;
  const clock = clockPast(x, top, bottom, w, age, who);
  return who === "train" ? [clockCarPast(x, half, bottom + CAR, age), clock] : [clock];
}

/** 3장 뮤온: 하늘 10 km에서 생겨 v로 내려온다. 땅에서 재면 수명이 γ배 */
function muon(simplified?: string[]): HTMLElement {
  const tau = 2.2e-6;
  const startKm = 10;
  return makeFrame({
    title: "뮤온은 땅까지 올까 (SIM-2 뮤온 프리셋)",
    W: 640,
    H: 300,
    compact: { H: 300 },
    speed: { v0: 0.998, min: 0.9, presets: false },
    play: { rate: 1, tMax: 1, start: 1 },
    simplified,
    formula: (f) => `\\Delta t = \\gamma\\cdot\\Delta t_0 = ${fix(gamma(f.v), 2)} \\times 2.2\\,\\mu s = ${fix(dilate(tau, f.v) * 1e6, 1)}\\,\\mu s`,
    draw: (f) => {
      const g = gamma(f.v);
      const lifeKm = (f.v * C_MS * dilate(tau, f.v)) / 1000;
      const noDilKm = (f.v * C_MS * tau) / 1000;
      const top = 52;
      const yKm = (km: number) => top + ((startKm - km) / startKm) * 210; // 고도 → 화면
      const ground = yKm(0);
      f.svg.append(
        line(10, ground, f.W - 10, ground, "stroke-ink", 3),
        put(f, 12, ground + 20, "땅", "small", "start"),
        put(f, 12, 18, "약 10 km 위에서 생깁니다", "small", "start"),
      );
      // 두 경우: 시간 지연이 없다면 / 실제
      const lanes: [number, string, number, string][] = [
        [f.compact ? 22 : 150, "시간 지연이 없다면", noDilKm, "stroke-muted"],
        [f.compact ? 160 : 400, "실제 (땅에서 재면)", lifeKm, "stroke-ground"],
      ];
      for (const [x, name, reach, cls] of lanes) {
        const end = yKm(startKm - Math.min(reach, startKm));
        const lands = reach >= startKm;
        const y1 = Math.max(top + 16, Math.min(end + 4, ground - 26));
        f.svg.append(
          line(x, top, x, end, cls, 2),
          s("circle", { cx: x, cy: yKm(startKm - Math.min(reach, startKm) * f.t), r: 7, class: lands || f.t < 1 ? "fill-train" : "fill-muted" }),
          put(f, x + 14, top - 12, name, "small", "start"),
          put(f, x + 14, y1, lands ? "땅에 닿습니다" : "평균 여기까지 옵니다", "", "start"),
          put(f, x + 14, y1 + 18, lands ? `${fix(reach, 1)} km까지 갑니다(평균)` : `내려온 거리 ${reach < 1 ? `${plain(reach * 1000, 3)} m` : `${fix(reach, 1)} km`}`, "small", "start"),
        );
      }
      f.readout.replaceChildren(
        cell("γ", plain(g, 3)),
        cell("뮤온이 잰 평균 수명", "2.2마이크로초"),
        cell("땅에서 잰 평균 수명", `${fix(dilate(tau, f.v) * 1e6, 1)}마이크로초`),
        cell("지연이 없다면", `${plain(noDilKm * 1000, 3)} m`),
        cell("실제", `${fix(lifeKm, 1)} km`),
      );
    },
  }).root;
}
