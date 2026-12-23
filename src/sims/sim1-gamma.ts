// SIM-1 γ 그래프 + 계산 5단계 + 빛시계 삼각형 (formula-map 1절). 첫 화면 ⑤, 3장.
import { gamma, gammaMinusOne, lightClock } from "../physics/special-relativity";
import { s } from "../ui/dom";
import { fix, plain } from "../ui/num";
import { cell, type Frame, label, line, makeFrame, put } from "./frame";

const VMAX = 0.999;

export function sim1(spec: string, simplified?: string[]): HTMLElement {
  const triangleOnly = spec.includes("직각삼각형") && !spec.includes("그래프");
  return makeFrame({
    title: "γ 그래프와 빛시계 삼각형 (SIM-1)",
    W: 640,
    H: 280,
    // 좁은 화면에서는 그래프와 삼각형을 위아래로 쌓는다 (R-6 C-09)
    compact: { H: triangleOnly ? 270 : 510 },
    grab: triangleOnly
      ? undefined
      : {
          at: (f) => {
            const a = axes(f);
            return [a.gx(f.v), a.gy(gamma(f.v))];
          },
          to: (f, x) => f.toV(axes(f).v(x)),
          hint: "곡선 위의 점을 옆으로 끌면 속도가 바뀝니다.",
        },
    note: "삼각형은 늘 땅의 시계 10초로 그립니다. 거울 사이가 좁아지는 것이 아니라, 10초 동안 기차 시계가 덜 가는 것입니다.",
    speed: { v0: 0.6 },
    simplified,
    formula: (f) => {
      const v = f.v;
      return `\\gamma = \\frac{1}{\\sqrt{1 - (${fix(v, 3)})^2}} = \\frac{1}{\\sqrt{${plain(1 - v * v, 4)}}} = \\frac{1}{${plain(Math.sqrt(1 - v * v), 4)}} = ${gammaText(v)}`;
    },
    draw: (f) => {
      if (!triangleOnly) drawGraph(f);
      if (f.compact) drawTriangle(f, 0, 340, triangleOnly ? 0 : 240, 270);
      else drawTriangle(f, triangleOnly ? 160 : 400, triangleOnly ? 320 : 230, 0, f.H);
      const v = f.v;
      f.readout.replaceChildren(
        cell("1. v/c", plain(v, 3)),
        cell("2. 제곱", plain(v * v, 3)),
        cell("3. 1에서 빼기", plain(1 - v * v, 4)),
        cell("4. √", plain(Math.sqrt(1 - v * v), 4)),
        cell("5. γ", gammaText(v)),
        cell("γ − 1", plain(gammaMinusOne(v), 2)),
      );
    },
  }).root;
}

const gammaText = (v: number): string => (v < 1e-3 ? `1 + ${plain(gammaMinusOne(v), 2)}` : plain(gamma(v), 4));

/** 그래프 자리: 속도 → x, γ → y (8에서 자른다), x → 속도 */
function axes(f: Frame): { gx: (v: number) => number; gy: (g: number) => number; v: (x: number) => number } {
  const pad = f.compact ? 30 : 36;
  const w = (f.compact ? 340 : 380) - pad - 14;
  const hh = f.compact ? 236 : 280;
  return { gx: (v) => pad + v * w, gy: (g) => hh - 30 - ((Math.min(g, 8) - 1) / 7) * (hh - 50), v: (x) => (x - pad) / w };
}

function drawGraph(f: Frame): void {
  const { gx, gy } = axes(f);
  // 축
  f.svg.append(line(gx(0), gy(1), gx(1), gy(1), "stroke-muted", 1), line(gx(0), gy(1), gx(0), gy(8), "stroke-muted", 1));
  for (const g of [1, 2, 4, 6, 8]) f.svg.append(label(gx(0) - 6, gy(g) + 4, String(g), "small", "end"));
  for (const v of [0, 0.5, 0.8, 1]) f.svg.append(label(gx(v), gy(1) + 18, v === 1 ? "c" : `${v}c`, "small", "middle"));
  f.svg.append(line(gx(1), gy(1), gx(1), gy(8), "stroke-light", 1.5), label(gx(1) + 4, gy(8) - 7, "빛의 속도", "small", "end"));
  // 곡선
  const pts: string[] = [];
  for (let k = 0; k <= 400; k++) {
    const v = (k / 400) * VMAX;
    if (gamma(v) > 8) break;
    pts.push(`${gx(v)},${gy(gamma(v))}`);
  }
  f.svg.append(s("polyline", { points: pts.join(" "), fill: "none", class: "stroke-ground", "stroke-width": 2.5 }));
  // 현재 값
  const g = gamma(f.v);
  f.svg.append(
    line(gx(f.v), gy(1), gx(f.v), gy(g), "stroke-line", 1),
    s("circle", { cx: gx(f.v), cy: gy(g), r: 6, class: "fill-train" }),
    label(gx(f.v) + (f.v > 0.5 ? -32 : 32), gy(g) + (g > 6.5 ? 18 : f.v > 0.5 ? -2 : -14), g > 8 ? `γ = ${plain(g, 3)} (위로 벗어남)` : `γ = ${plain(g, 3)}`, "", f.v > 0.5 ? "end" : "start"),
    label(6, 14, "γ", "small"),
  );
}

/**
 * 빛시계 삼각형 (R-4 SR-S-55): 땅의 시계 10초로 고정한다. 빗변 = 빛이 비스듬히 간 길 10칸, 밑변 = 기차가 간 거리 10·v칸,
 * 세로변 = 기차 시계의 빛이 곧게 간 길 10/γ칸(= 기차 시계의 초). 거울 사이 거리가 아니다.
 */
function drawTriangle(f: Frame, x0: number, w: number, y0: number, hh: number): void {
  const unit = Math.min((w - 40) / 10, (hh - 110) / 10);
  const { own, run } = lightClock(f.v, 10, 10);
  const bx = x0 + 12;
  const by = y0 + hh - 32;
  const cx = bx + run * unit;
  const cy = by - own * unit;
  f.svg.append(
    line(bx, by, cx, by, "stroke-train", 3),
    line(cx, by, cx, cy, "stroke-ink", 2),
    line(bx, by, cx, cy, "stroke-light", 3),
    put(f, bx, y0 + 18, "땅의 10초: 빛이 비스듬히 10칸", "small", "start"),
    put(f, bx, y0 + 36, `기차 시계 ${fix(own, 2)}초 → 10 ÷ ${fix(own, 2)} = γ`, "small", "start"),
    put(f, cx + 8, cy + Math.max(14, (own * unit) / 2), `곧은 길 ${fix(own, 2)}칸`, "small", "start"),
    put(f, bx, by + 20, `기차가 간 거리 ${fix(run, 2)}칸`, "small", "start"),
  );
}
