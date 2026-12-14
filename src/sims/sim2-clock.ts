// SIM-2 빛시계 두 개, 땅/승객 전환 (formula-map 2절). 첫 화면 ③, 3장. "뮤온" 프리셋은 3장 뮤온 섹션.
// 단위: 빛시계 높이 1칸, 빛은 1초에 1칸 (3장 단순화한 점). 시계 눈금은 빛이 한 번 오가는 데 2초.
import { dilate, gamma } from "../physics/special-relativity";
import { s } from "../ui/dom";
import { fix, plain } from "../ui/num";
import { cell, type Frame, label, line, makeFrame } from "./frame";

const C_MS = 299792458;

export function sim2(spec: string, simplified?: string[]): HTMLElement {
  return spec.includes("뮤온") ? muon(simplified) : clocks(simplified);
}

/** 빛이 위아래로 오가는 높이 (0~1), 시계 자기 시간 τ초에서 */
const bounce = (tau: number): number => {
  const p = tau % 2;
  return p < 1 ? p : 2 - p;
};

function clocks(simplified?: string[]): HTMLElement {
  return makeFrame({
    title: "빛시계 두 개 (SIM-2)",
    W: 640,
    H: 300,
    speed: { v0: 0.6, max: 0.99 },
    observer: { ground: "땅", train: "승객" },
    play: { rate: 2, tMax: 10 },
    legend: ["ground", "train", "light"],
    legendNames: { ground: "땅의 빛시계", train: "기차의 빛시계" },
    simplified,
    // 재생 전(0초)에는 "0 = γ × 0" 대신 식과 지금 γ만 보인다
    formula: (f) =>
      f.t === 0
        ? `\\Delta t = \\gamma\\cdot\\Delta t_0, \\quad \\gamma = ${fix(gamma(f.v), 3)}`
        : `\\Delta t = \\gamma\\cdot\\Delta t_0 \\quad\\Rightarrow\\quad ${fix(f.t, 1)} = ${fix(gamma(f.v), 3)} \\times ${fix(f.t / gamma(f.v), 2)}`,
    draw: (f) => draw(f),
  }).root;
}

function draw(f: Frame): void {
  const g = gamma(f.v);
  const t = f.t; // 지금 기준(땅 또는 승객)의 시계
  const unitY = 160;
  const top = 50;
  const bottom = top + unitY;
  const scaleX = 50; // 1칸(광초) = 50px
  const movingSign = f.observer === "ground" ? 1 : -1;
  const restIsGround = f.observer === "ground";

  // 멈춘 시계 (보는 사람 쪽)
  const restX = 90;
  drawClock(f, restX, top, bottom, bounce(t), restIsGround ? "ground" : "train", "멈춘 시계");

  // 움직이는 시계: 빛은 비스듬히, 자기 시간은 t/γ
  const startX = restIsGround ? 200 : 560;
  const x = startX + movingSign * f.v * t * scaleX;
  const own = t / g;
  // 빛이 지나간 지그재그 자취
  const pts: string[] = [];
  for (let k = 0; k <= 200; k++) {
    const tt = (k / 200) * t;
    pts.push(`${startX + movingSign * f.v * tt * scaleX},${bottom - bounce(tt / g) * unitY}`);
  }
  f.svg.append(s("polyline", { points: pts.join(" "), fill: "none", class: "stroke-light", "stroke-width": 2 }));
  drawClock(f, x, top, bottom, bounce(own), restIsGround ? "train" : "ground", "움직이는 시계");

  const groundTime = restIsGround ? t : own;
  const trainTime = restIsGround ? own : t;
  f.readout.replaceChildren(
    cell("땅의 시계", `${fix(groundTime, 2)}초`),
    cell("기차의 시계", `${fix(trainTime, 2)}초`),
    cell("γ", plain(g, 4)),
    cell("누가 느리게 재지나", restIsGround ? "땅에서 재면 기차 시계" : "승객이 재면 땅의 시계"),
  );
}

function drawClock(f: Frame, x: number, top: number, bottom: number, frac: number, who: "ground" | "train", name: string): void {
  const cls = who === "ground" ? "stroke-ground" : "stroke-train";
  f.svg.append(
    line(x - 18, top, x + 18, top, cls, 4),
    line(x - 18, bottom, x + 18, bottom, cls, 4),
    s("circle", { cx: x, cy: bottom - frac * (bottom - top), r: 6, class: "fill-light" }),
    label(x, bottom + 22, `${who === "ground" ? "땅" : "기차"} · ${name}`, "small", "middle"),
  );
}

/** 3장 뮤온: 하늘 10 km에서 생겨 v로 내려온다. 땅에서 재면 수명이 γ배 */
function muon(simplified?: string[]): HTMLElement {
  const tau = 2.2e-6;
  const startKm = 10;
  return makeFrame({
    title: "뮤온은 땅까지 올까 (SIM-2 뮤온 프리셋)",
    W: 640,
    H: 300,
    speed: { v0: 0.998, min: 0.9, presets: false },
    play: { rate: 1, tMax: 1 },
    simplified,
    formula: (f) => `\\Delta t = \\gamma\\cdot\\Delta t_0 = ${fix(gamma(f.v), 2)} \\times 2.2\\,\\mu s = ${fix(dilate(tau, f.v) * 1e6, 1)}\\,\\mu s`,
    draw: (f) => {
      const g = gamma(f.v);
      const lifeKm = (f.v * C_MS * dilate(tau, f.v)) / 1000;
      const noDilKm = (f.v * C_MS * tau) / 1000;
      const yKm = (km: number) => 30 + ((startKm - km) / startKm) * 220; // 고도 → 화면
      const ground = yKm(0);
      f.svg.append(
        line(40, ground, 600, ground, "stroke-ink", 3),
        label(44, ground + 18, "땅", "small"),
        label(44, yKm(startKm) - 8, "약 10 km 위에서 생깁니다", "small"),
      );
      // 두 경우: 시간 지연이 없다면 / 실제
      const lanes: [number, string, number, string][] = [
        [200, "시간 지연이 없다면", noDilKm, "stroke-muted"],
        [430, "실제 (땅에서 재면)", lifeKm, "stroke-ground"],
      ];
      for (const [x, name, reach, cls] of lanes) {
        const fallen = Math.min(reach, startKm) * f.t;
        f.svg.append(
          line(x, yKm(startKm), x, yKm(startKm - Math.min(reach, startKm)), cls, 2),
          s("circle", { cx: x, cy: yKm(startKm - fallen), r: 7, class: reach >= startKm || f.t < 1 ? "fill-train" : "fill-muted" }),
          label(x + 12, yKm(startKm) + 4, name, "small"),
          label(x + 12, yKm(startKm - Math.min(reach, startKm)) + 4, reach >= startKm ? `땅에 닿습니다 (사는 동안 ${fix(reach, 1)} km 갈 수 있습니다)` : `여기서 사라집니다 (${plain(reach * 1000, 3)} m)`, "small"),
        );
      }
      f.readout.replaceChildren(
        cell("γ", plain(g, 3)),
        cell("뮤온 자기 시계", "2.2마이크로초"),
        cell("땅에서 잰 수명", `${fix(dilate(tau, f.v) * 1e6, 1)}마이크로초`),
        cell("지연이 없다면", `${plain(noDilKm * 1000, 3)} m`),
        cell("실제", `${fix(lifeKm, 1)} km`),
      );
    },
  }).root;
}
