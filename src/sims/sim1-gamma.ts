// SIM-1 γ 그래프 + 계산 5단계 + 빛시계 삼각형 (formula-map 1절). 첫 화면 ⑤, 3장.
import { gamma, gammaMinusOne } from "../physics/special-relativity";
import { s } from "../ui/dom";
import { fix, plain } from "../ui/num";
import { cell, type Frame, label, line, makeFrame } from "./frame";

const VMAX = 0.999;

export function sim1(spec: string, simplified?: string[]): HTMLElement {
  const triangleOnly = spec.includes("직각삼각형") && !spec.includes("그래프");
  // 좁은 화면에서는 그래프와 삼각형을 위아래로 쌓는다 (R-6 C-09 0.18). 옆으로 밀지 않아도 둘 다 보인다
  const stacked = !triangleOnly && typeof window !== "undefined" && !!window.matchMedia?.("(max-width: 40rem)").matches;
  const frame = makeFrame({
    title: "γ 그래프와 빛시계 삼각형 (SIM-1)",
    W: stacked ? 400 : 640,
    H: stacked ? 560 : 280,
    speed: { v0: 0.6 },
    simplified,
    formula: (f) => {
      const v = f.v;
      return `\\gamma = \\frac{1}{\\sqrt{1 - (${fix(v, 3)})^2}} = \\frac{1}{\\sqrt{${plain(1 - v * v, 4)}}} = \\frac{1}{${plain(Math.sqrt(1 - v * v), 4)}} = ${gammaText(v)}`;
    },
    draw: (f) => {
      if (stacked) {
        drawGraph(f, 0, 400, 0, 280);
        drawTriangle(f, 40, 320, 280, 280);
      } else {
        if (!triangleOnly) drawGraph(f, 0, 380, 0, f.H);
        drawTriangle(f, triangleOnly ? 160 : 400, triangleOnly ? 320 : 230, 0, f.H);
      }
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
  });
  if (stacked) frame.root.classList.add("stacked");
  return frame.root;
}

const gammaText = (v: number): string => (v < 1e-3 ? `1 + ${plain(gammaMinusOne(v), 2)}` : plain(gamma(v), 4));

function drawGraph(f: Frame, x0: number, w: number, y0: number, hh: number): void {
  const pad = 36;
  const gx = (v: number) => x0 + pad + (v / 1) * (w - pad - 10);
  const gy = (g: number) => y0 + hh - 30 - ((Math.min(g, 8) - 1) / 7) * (hh - 50);
  // 축
  f.svg.append(line(gx(0), gy(1), gx(1), gy(1), "stroke-muted", 1), line(gx(0), gy(1), gx(0), gy(8), "stroke-muted", 1));
  for (const g of [1, 2, 4, 6, 8]) f.svg.append(label(gx(0) - 6, gy(g) + 4, String(g), "small", "end"));
  for (const v of [0, 0.5, 0.9, 1]) f.svg.append(label(gx(v), gy(1) + 16, v === 1 ? "c" : `${v}c`, "small", "middle"));
  f.svg.append(line(gx(1), gy(1), gx(1), gy(8), "stroke-light", 1.5), label(gx(1) - 4, gy(8) + 12, "빛의 속도", "small", "end"));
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
    label(gx(f.v) + 8, gy(g) - 8, g > 8 ? `γ = ${plain(g, 3)} (위로 벗어남)` : `γ = ${plain(g, 3)}`),
    label(x0 + 6, y0 + 16, "γ", "small"),
  );
}

/** 빛시계 삼각형: 빛이 비스듬히 간 길 10칸, 기차가 간 거리 10·v칸, 곧은 높이 10·√(1−v²)칸 (3장) */
function drawTriangle(f: Frame, x0: number, w: number, y0: number, hh: number): void {
  const unit = Math.min((w - 40) / 10, (hh - 70) / 10);
  const v = f.v;
  const base = 10 * v;
  const up = 10 * Math.sqrt(1 - v * v);
  const bx = x0 + 10;
  const by = y0 + hh - 40;
  const A = [bx, by];
  const B = [bx + base * unit, by];
  const Cp = [bx + base * unit, by - up * unit];
  f.svg.append(
    line(A[0], A[1], B[0], B[1], "stroke-train", 3),
    line(B[0], B[1], Cp[0], Cp[1], "stroke-ink", 2),
    line(A[0], A[1], Cp[0], Cp[1], "stroke-light", 3),
    label(bx, by + 18, `기차가 간 거리 ${fix(base, 2)}칸`, "small"),
    label(Cp[0] + 6, (B[1] + Cp[1]) / 2, `곧은 높이 ${fix(up, 2)}칸`, "small"),
    label(bx, y0 + 16, `빛이 비스듬히 간 길 10칸 = 땅의 시계 10초`, "small"),
    label(bx, y0 + 32, `기차 시계 ${fix(up, 2)}초 → 10 ÷ ${fix(up, 2)} = γ`, "small"),
  );
}
