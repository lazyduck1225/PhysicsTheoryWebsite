// 설명 그림 (R-5 FR-P-10, R-6 C-29). 그림은 R-4 4-1 대응표의 진술을 그린다. 새 진술을 넣지 않는다.
// 숫자는 src/physics에서 나온다 (CLAUDE.md 5절). 움직이지 않는 SVG: 움직임은 시뮬레이터가 맡는다.
import { CAR, clockCar, clockFrame, trainNow } from "../sims/strobe";
import { contract, gamma } from "../physics/special-relativity";
import { h, NARROW, s } from "../ui/dom";
import { curvedGrid } from "./curved-grid";
import { fix } from "../ui/num";

/** 그림 ID와 쓰는 진술 (테스트가 R-4 4-1 표와 대조한다) */
export const FIGURES: Record<string, { claims: string[] }> = {
  "FIG-01": { claims: ["SR-S-24", "SR-P-02", "SR-S-29"] },
  "FIG-02": { claims: ["SR-S-05", "SR-P-02"] },
  "FIG-03": { claims: ["SR-S-09", "SR-S-11", "SR-S-36"] },
  "FIG-04": { claims: ["SR-H-04", "SR-H-01", "SR-H-06", "SR-H-12", "SR-H-14", "SR-H-09"] },
  // 홈 체험 무대 (src/figures/hero-clock.ts, R-5 FR-X-11)
  "FIG-05": { claims: ["SR-S-05", "SR-P-02", "SR-S-17"] },
  // 상대성이론 개요 머리 그림 (src/figures/curved-grid.ts, R-5 FR-X-08, R-6 C-29 ②)
  "FIG-06": { claims: ["SR-H-13", "SR-H-16"] },
  // 장 맨 위 만지는 장면 (src/sims/lead.ts, R-5 FR-C-07)
  "FIG-07": { claims: ["SR-S-24", "SR-S-29"] },
  "FIG-08": { claims: ["SR-S-03", "SR-S-31", "SR-P-02"] },
  "FIG-09": { claims: ["SR-S-05", "SR-S-07"] },
  "FIG-10": { claims: ["SR-S-09", "SR-S-10", "SR-S-36"] },
  "FIG-11": { claims: ["SR-S-49", "SR-S-12", "SR-P-02"] },
  "FIG-12": { claims: ["SR-S-15"] },
  // 모음 페이지의 작은 그림 (src/figures/stills.ts, R-5 FR-X-12)
  "FIG-14": { claims: ["SR-S-55", "SR-S-05", "SR-S-09", "SR-S-10", "SR-S-49", "SR-S-17", "SR-S-23", "SR-S-14", "SR-P-02", "SR-S-03", "SR-S-15"] },
  "FIG-13": { claims: ["SR-S-17", "SR-S-20", "SR-S-22"] },
};

/** "FIG-03@0.8"처럼 뒤에 속도를 붙일 수 있다. 모르는 ID면 null */
export function figure(spec: string): HTMLElement | null {
  const [id, arg] = spec.split("@");
  if (id === "FIG-01") return chase();
  if (id === "FIG-02") return lightClock();
  if (id === "FIG-03") return trainTunnel(Number(arg ?? 0.8));
  if (id === "FIG-06") return curvedGrid();
  return null;
}

const svg = (w: number, hgt: number, label: string, ...kids: SVGElement[]) =>
  s("svg", { viewBox: `0 0 ${w} ${hgt}`, role: "img", "aria-label": label, class: "fig-svg" }, ...kids);
const text = (x: number, y: number, t: string, cls = "", anchor = "start") => s("text", { x, y, class: cls, "text-anchor": anchor }, t);
const arrowHead = (x: number, y: number, cls: string) => s("path", { d: `M${x - 8},${y - 5} L${x},${y} L${x - 8},${y + 5}`, class: cls, fill: "none", "stroke-width": 2, style: "stroke-dasharray: none" });

/** 좁은 화면이면 좁은 그림으로 따로 그린다 (R-6 C-29 0.30) */
function wrap(draw: (narrow: boolean) => SVGElement, caption: string, id: string): HTMLElement {
  const mq = window.matchMedia?.(NARROW);
  let el = draw(mq?.matches ?? false);
  mq?.addEventListener("change", () => {
    const next = draw(mq.matches);
    el.replaceWith(next);
    el = next;
  });
  return h("figure", { class: "fig", "data-fig": id }, el, h("figcaption", {}, caption));
}

// FIG-01 1장 4절: 공은 쫓아가며 재면 덜 빠르게 측정되고, 빛은 쫓아가며 재도 c다.
function chase(): HTMLElement {
  const row = (y: number, what: "공" | "빛", narrow: boolean): SVGElement[] => {
    const light = what === "빛";
    const [w, me, from, to] = narrow ? [320, 4, 150, light ? 306 : 236] : [600, 40, 230, light ? 470 : 360];
    return [
      text(0, y - 26, light ? "빛을 쫓아가며 재면" : "공을 쫓아가며 재면", "fig-head"),
      s("line", { x1: 0, y1: y + 22, x2: w, y2: y + 22, class: "stroke-ground", "stroke-width": 2 }),
      // 나: 사람 대신 작은 상자 + 화살표 v
      s("rect", { x: me, y: y - 10, width: 36, height: 30, class: "fill-train" }),
      text(me + 18, y + 9, "나", "fig-on", "middle"),
      s("line", { x1: me + 42, y1: y + 5, x2: me + 110, y2: y + 5, class: "stroke-ink", "stroke-width": 2 }),
      arrowHead(me + 110, y + 5, "stroke-ink"),
      text(me + 76, y - 4, "v", "fig-sym-v", "middle"),
      // 쫓는 것
      light
        ? s("line", { x1: from, y1: y + 5, x2: to, y2: y + 5, class: "stroke-light", "stroke-width": 3 })
        : s("circle", { cx: from + 10, cy: y + 5, r: 10, class: "fill-ink" }),
      light ? arrowHead(to, y + 5, "stroke-light") : s("line", { x1: from + 26, y1: y + 5, x2: to, y2: y + 5, class: "stroke-ink", "stroke-width": 2 }),
      light ? text((from + to) / 2, y - 6, "c", "fig-sym-c", "middle") : arrowHead(to, y + 5, "stroke-ink"),
      light ? null : text((from + 26 + to) / 2, y - 6, "u", "", "middle"),
      text(narrow ? 0 : w, narrow ? y + 44 : y + 9, light ? "→ 재 보면 c (그대로)" : "→ 일상 속도에서 u − v (덜 빠르게)", "fig-result", narrow ? "start" : "end"),
    ].filter((x) => x !== null) as SVGElement[];
  };
  return wrap(
    (n) =>
      svg(n ? 320 : 600, n ? 236 : 200, "공은 쫓아가며 재면 일상 속도에서 u − v로 덜 빠르게 측정되고, 빛은 쫓아가며 재도 c로 측정된다", ...row(n ? 42 : 50, "공", n), ...row(n ? 166 : 150, "빛", n)),
    "공에는 일상의 빼기가 맞습니다. 빛에 같은 빼기를 쓰면 실험과 어긋납니다.",
    "FIG-01",
  );
}

// FIG-02 첫 화면 ③, 3장 1절: 0.6c 빛시계. 기차 안에서 8칸, 땅에서 6-8-10 삼각형 (한 칸 = 빛이 1초 동안 가는 거리).
function lightClock(): HTMLElement {
  const v = 0.6;
  const t0 = 8; // 기차 시계로 잰 시간(초) = 곧은 길(칸)
  const t = t0 * gamma(v); // 땅의 시계 10초
  const run = v * t; // 기차가 간 거리 6칸
  const u = 16; // 한 칸 (px)
  const top = 30;
  const base = top + t0 * u;
  const parts = (narrow: boolean): SVGElement[] => {
  // 왼쪽: 기차 안에서
  const rx = narrow ? 4 : 40; // 기차 상자
  const L = [
    text(0, 16, "기차 안에서 재면", "fig-head"),
    clockCar(rx + 32, 32, base + CAR),
    clockFrame(rx + 32, top, base, 18, "train"),
    s("line", { x1: rx + 32, y1: base, x2: rx + 32, y2: top, class: "stroke-light", "stroke-width": 3 }),
    text(rx + 74, top + (t0 * u) / 2 + 4, `${fix(t0, 0)}칸`, "fig-num"),
    text(rx + 32, base + 40, `${fix(t0, 0)}초`, "fig-result", "middle"),
  ];
  // 오른쪽: 땅에서
  const x0 = narrow ? 150 : 250;
  const R = [
    text(x0, 16, "땅에서 재면 (기차 0.6c)", "fig-head"),
    s("line", { x1: x0, y1: base, x2: x0 + run * u, y2: base, class: "stroke-train", "stroke-width": 3 }),
    s("line", { x1: x0 + run * u, y1: base, x2: x0 + run * u, y2: top, class: "stroke-muted", "stroke-width": 1.5, "stroke-dasharray": "3 3" }),
    s("line", { x1: x0, y1: base, x2: x0 + run * u, y2: top, class: "stroke-light", "stroke-width": 3 }),
    text(x0 + (run * u) / 2, base + 18, `기차가 간 거리 ${fix(run, 0)}칸`, "fig-num", "middle"),
    text(x0 + run * u + 10, top + (t0 * u) / 2 + 4, `${fix(t0, 0)}칸`, "fig-num"),
    text(x0 + (run * u) / 2 - 18, top + (t0 * u) / 2 - 6, `${fix(t, 0)}칸`, "fig-num", "end"),
    text(x0 + (run * u) / 2, base + 40, `${fix(t, 0)}초`, "fig-result", "middle"),
  ];
  return [...L, ...R];
  };
  return wrap(
    (n) => svg(n ? 320 : 560, base + 52, `0.6c 빛시계. 기차 안에서 재면 빛이 위로 8칸 가서 8초, 땅에서 재면 기차가 6칸 가는 동안 빛이 비스듬히 10칸 가서 10초`, ...parts(n)),
    `빛의 속도는 땅에서 재도 c이므로 더 긴 길(10칸)은 더 오래 걸립니다. 10 ÷ 8 = ${fix(gamma(v), 2)}.`,
    "FIG-02",
  );
}

// FIG-03 첫 화면 ④(0.8c), 4장 1절(0.6c): 같은 기차를 승객이 재면 100 m, 땅에서 재면 짧다.
function trainTunnel(v: number): HTMLElement {
  const L0 = 100;
  const L = contract(L0, v);
  const bar = (narrow: boolean, y: number, len: number, head: string, note: string) => {
    const k = narrow ? 3.2 : 4.4; // 1 m의 크기 (px)
    return [
    text(0, y - 12, head, "fig-head"),
    trainNow(0, len * k, y, y + 34, [], L0 * k),
    text((len * k) / 2, y + 22, `${fix(len, 0)} m`, "fig-on", "middle"),
    narrow ? text(0, y + 54, note, "fig-result") : text(len * k + 12, y + 22, note, "fig-result"),
    ];
  };
  return wrap(
    (n) => svg(n ? 320 : 600, n ? 196 : 150, `같은 기차를 승객이 재면 ${L0} m, 땅에서 재면 빛 속도의 ${v}배로 달려 ${fix(L, 0)} m`, ...bar(n, 28, L0, "승객이 재면", "멈춘 길이"), ...bar(n, n ? 132 : 104, L, `땅에서 재면 (기차 ${v}c)`, `→ 운동 방향으로 짧게 (γ = ${fix(gamma(v), 2)})`)),
    "기차가 눌린 것이 아닙니다. 승객에게 기차는 그대로 100 m입니다. 땅에서 같은 순간에 앞끝과 뒤끝을 표시해 재면 짧습니다.",
    "FIG-03",
  );
}

// FIG-04 이론 개요: 연표 (연도만, R-4 SR-H)
export function timeline(): HTMLElement {
  const items: [string, string][] = [
    ["1887", "에테르 속 지구의 움직임을 찾지 못함 (마이컬슨·몰리)"],
    ["1905", "특수상대성이론 발표 (아인슈타인)"],
    ["1908", "시간과 공간을 하나의 시공간으로 (민코프스키)"],
    ["1915", "일반상대성이론: 중력까지"],
    ["2015", "중력파 첫 직접 검출"],
    ["지금", "입자 가속기, GPS 시계 보정에 쓰임"],
  ];
  return h(
    "figure",
    { class: "fig timeline", "data-fig": "FIG-04" },
    h("ol", {}, items.map(([y, t]) => h("li", {}, h("b", {}, y), h("span", {}, t)))),
    h("figcaption", {}, "특수상대성이론 앞뒤의 큰 사건"),
  );
}
