// SIM-5 에너지 직각삼각형 + ½mv² 비교 막대 (formula-map 5절). 7장. 질량 몫 mc² = 1로 놓는다 (7장 단순화한 점).
// 질량은 속도에 따라 안 변한다 (R-4 SR-S-20). 삼각형은 보기 위한 배치라는 한계를 7장 비유 블록이 같이 보여 준다. 0.6c에서 3:4:5가 되지만 3-4-5 장치로 부르지 않는다 (CW-42).
import { energy, gammaMinusOne } from "../physics/special-relativity";
import { h, s } from "../ui/dom";
import { fix, plain } from "../ui/num";
import { cell, type Frame, label, line, makeFrame, put, toggle } from "./frame";

const C_MS = 299792458;
const TNT_TON_J = 4.184e9; // TNT 1톤이 터질 때 나오는 에너지 (J)

export function sim5(spec: string, simplified?: string[]): HTMLElement {
  if (spec.includes("멈춘")) return rest(simplified);
  const bars = spec.includes("막대");
  const tri = spec.includes("삼각형");
  const both = bars && tri;
  return makeFrame({
    title: both ? "에너지 직각삼각형과 ½mv² 비교 (SIM-5)" : tri ? "에너지 직각삼각형 (SIM-5)" : "실제 운동 에너지와 ½mv² (SIM-5)",
    W: 640,
    H: 300,
    compact: { H: both ? 500 : tri ? 290 : 230 },
    speed: { v0: tri && !bars ? 0.6 : 0.8 },
    simplified,
    opt: { massless: false },
    formula: (f) => {
      if (tri && f.opt.massless) return `E = pc \\quad (m = 0)`;
      const { E, pc } = energy(1, f.v);
      if (tri && f.compact) return `\\begin{aligned} E^2 &= (pc)^2 + (mc^2)^2 \\\\ ${plain(E, 4)}^2 &= ${plain(pc, 4)}^2 + 1^2 \\end{aligned}`;
      if (tri) return `E^2 = (pc)^2 + (mc^2)^2 \\quad\\Rightarrow\\quad ${plain(E, 4)}^2 = ${plain(pc, 4)}^2 + 1^2`;
      return `\\underbrace{(\\gamma - 1)\\,mc^2}_{\\text{실제}} = ${plain(gammaMinusOne(f.v), 3)}\\,mc^2 \\qquad \\underbrace{\\tfrac{1}{2}mv^2}_{\\text{학교 식}} = ${plain(0.5 * f.v * f.v, 3)}\\,mc^2`;
    },
    draw: (f) => {
      if (both && f.compact) {
        drawTriangle(f, 0, 340, 290);
        drawBars(f, 14, 326, 270);
      } else if (both) {
        drawTriangle(f, 0, 300, f.H);
        drawBars(f, 330, 300, 0);
      } else if (tri) drawTriangle(f, f.compact ? 0 : 120, f.compact ? 340 : 400, f.H);
      else drawBars(f, f.compact ? 14 : 60, f.compact ? 326 : 520, 0);
      const { E, pc } = energy(1, f.v);
      f.readout.replaceChildren(
        ...(tri && f.opt.massless
          ? [cell("질량 몫 mc²", "0"), cell("전체 에너지", "운동량 몫 pc와 같습니다")]
          : [
              cell("질량 몫 mc²", "1 (그대로)"),
              cell("운동량 몫 pc", plain(pc, 4)),
              cell("전체 에너지 E", plain(E, 4)),
              cell("실제 운동 에너지", plain(gammaMinusOne(f.v), 3)),
              cell("½mv²", plain(0.5 * f.v * f.v, 3)),
            ]),
      );
    },
    extra: (f) => (tri ? [h("div", { class: "btn-row" }, toggle("질량 0 (빛처럼)", f, "massless"))] : []),
  }).root;
}

/** 밑변 mc² = 1, 높이 pc = γv, 빗변 E = γ. 칸이 넘치면 전체를 줄인다 */
function drawTriangle(f: Frame, x0: number, w: number, hh: number): void {
  const massless = !!f.opt.massless;
  const m = massless ? 0 : 1;
  const pc = massless ? 1 : energy(1, f.v).pc;
  const E = massless ? 1 : energy(1, f.v).E;
  const room = hh - 80;
  const unit = Math.min((w - 120) / Math.max(m, 0.5), room / Math.max(pc, 0.5), f.compact ? 120 : 150);
  // 삼각형이 작아져도 왼쪽 "전체 E" 글자 자리가 남게 오른쪽으로 옮긴다
  const bx = x0 + Math.max(30, 116 - (m * unit) / 2);
  const by = hh - 40;
  const A = [bx, by];
  const B = [bx + m * unit, by];
  const C = [bx + m * unit, by - pc * unit];
  f.svg.append(
    line(A[0], A[1], B[0], B[1], "stroke-ground", 4),
    line(B[0], B[1], C[0], C[1], "stroke-train", 4),
    line(A[0], A[1], C[0], C[1], "stroke-light", 3),
    label(bx, by + 18, massless ? "질량 몫 0" : "질량 몫 mc² = 1", "small"),
    label(B[0] + 8, (B[1] + C[1]) / 2, `운동량 몫 pc = ${plain(pc, 3)}`, "small"),
    label((A[0] + C[0]) / 2 - 10, (A[1] + C[1]) / 2 - 8, `전체 E = ${plain(E, 3)}`, "small", "end"),
  );
  if (!massless && pc * unit > room - 2) f.svg.append(label(x0 + 10, 18, "칸에 맞게 줄였습니다", "small"));
}

/** 실제 운동 에너지 (γ − 1)mc² 와 ½mv² 막대 */
function drawBars(f: Frame, x0: number, w: number, y0: number): void {
  const real = gammaMinusOne(f.v);
  const school = 0.5 * f.v * f.v;
  const max = Math.max(real, school, 0.5);
  const bw = (x: number) => (x / max) * (w - 14);
  const rows: [string, number, string][] = [
    ["실제 운동 에너지", real, "fill-ground"],
    ["½mv² (학교 식)", school, "fill-muted"],
  ];
  rows.forEach(([name, val, cls], k) => {
    const y = y0 + (f.compact ? 44 : 70) + k * (f.compact ? 72 : 90);
    f.svg.append(
      label(x0, y - 10, `${name}: mc²의 ${plain(val, 3)}배`, "small"),
      s("rect", { x: x0, y, width: Math.max(1, bw(val)), height: 34, rx: 4, class: cls }),
    );
  });
  const ratio = school > 0 ? real / school : 1;
  f.svg.append(label(x0, y0 + (f.compact ? 186 : 270), f.v < 0.05 ? "느릴 때는 둘이 거의 같습니다" : `실제 값이 ½mv²의 ${fix(ratio, 2)}배`, "small"));
}

/** 멈춘 물체: E = mc² (J, TNT 톤) */
function rest(simplified?: string[]): HTMLElement {
  return makeFrame({
    title: "멈춘 물체에 들어 있는 에너지 (SIM-5)",
    W: 640,
    H: 180,
    compact: { H: 252 },
    simplified,
    opt: { kg: 0.001 },
    formula: (f) => {
      const m = Number(f.opt.kg);
      // 좁은 화면은 두 줄로 (R-6 C-09)
      if (f.compact) return `\\begin{aligned} E = mc^2 &= ${m === 1 ? "1" : "0.001"}\\,\\text{kg} \\times (299{,}792{,}458\\,\\text{m/s})^2 \\\\ &\\approx \\text{${korean(m * C_MS * C_MS)} J} \\end{aligned}`;
      return `E = mc^2 = ${m === 1 ? "1" : "0.001"}\\,\\text{kg} \\times (299{,}792{,}458\\,\\text{m/s})^2 \\approx \\text{${korean(m * C_MS * C_MS)} J}`;
    },
    draw: (f) => {
      const m = Number(f.opt.kg);
      const E = m * C_MS * C_MS;
      const tons = E / TNT_TON_J;
      // 돌멩이 하나와 TNT 상자 (상자 하나 = 1천 톤)
      const [cx, x0, cols] = f.compact ? [38, 86, 10] : [60, 130, 20];
      f.svg.append(s("circle", { cx, cy: 90, r: m === 1 ? 26 : 12, class: "fill-muted" }), label(cx, 140, m === 1 ? "1 kg" : "1 g", "small", "middle"));
      const boxes = Math.round(tons / 1000);
      const shown = Math.min(boxes, 60);
      for (let k = 0; k < shown; k++) {
        const col = k % cols;
        const row = Math.floor(k / cols);
        f.svg.append(s("rect", { x: x0 + col * 24, y: (f.compact ? 16 : 30) + row * 30, width: 18, height: 20, rx: 2, class: "fill-train", opacity: 0.85 }));
      }
      const foot = f.compact ? 214 : 146;
      f.svg.append(put(f, f.compact ? 14 : x0, foot, "상자 하나 = TNT 1천 톤", "small", "start"));
      if (boxes > shown) f.svg.append(put(f, f.compact ? 14 : x0, foot + 20, `${shown}개만 그렸습니다. 실제로는 ${korean(boxes)}개입니다.`, "small", "start"));
      f.readout.replaceChildren(cell("질량", m === 1 ? "1 kg" : "1 g"), cell("에너지", `약 ${korean(E)} J`), cell("TNT로 치면", `약 ${korean(tons)} 톤`));
    },
    extra: (f) => {
      const b = (kg: number, name: string) => {
        const el = h("button", { type: "button", class: "btn", "aria-pressed": String(f.opt.kg === kg) }, name);
        el.addEventListener("click", () => {
          f.opt.kg = kg;
          row.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === el)));
          f.redraw();
        });
        return el;
      };
      const row = h("div", { class: "btn-row", role: "group", "aria-label": "질량 고르기" });
      row.append(b(0.001, "1 g"), b(1, "1 kg"));
      return [row];
    },
  }).root;
}

/** 큰 수를 만·억·조·경 단위로: 8.99e13 → "90조", 8.99e16 → "9경", 21481 → "2만 1천" */
export function korean(x: number): string {
  const units: [number, string][] = [
    [1e16, "경"],
    [1e12, "조"],
    [1e8, "억"],
    [1e4, "만"],
  ];
  for (const [u, name] of units) {
    if (x < u) continue;
    const q = x / u;
    if (q >= 10) return `${Math.round(q).toLocaleString("ko-KR")}${name}`;
    if (name !== "만") return `${fix(q, 1)}${name}`;
    const k = Math.round(x / 1000); // 천 단위
    return k % 10 ? `${Math.floor(k / 10)}만 ${k % 10}천` : `${k / 10}만`;
  }
  return Math.round(x).toLocaleString("ko-KR");
}
