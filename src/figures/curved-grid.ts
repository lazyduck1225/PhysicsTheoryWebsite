// FIG-06 상대성이론 개요 머리 그림 (R-4 FIG-06·SR-H-13·SR-H-16, R-5 FR-X-08, R-6 C-29 ②).
// 휘어진 격자 판(고무판 비유) 위의 태양과 지구. 비유 그림이라 숫자는 물리 값이 아니라 모양을 위한 값이다.
// 움직이지 않는 SVG. 원근: 판 위의 점 (x, 깊이 y, 앞뒤 z)를 화면으로 옮긴다.
import { h, s } from "../ui/dom";

const W = 720;
const H = 270;
const F = 300; // 초점 거리 (px)
const D = 4; // 눈에서 판 앞끝까지 (z = 0)
const EYE = 5.5; // 판 위 눈 높이
const HORIZON = -38;

const SUN = { x: -2.2, z: 10.5, r: 1.45 };
const EARTH = { x: 4.2, z: 7.6, r: 0.55 };

/** 판이 꺼진 깊이 (양수 = 아래로). 태양은 깊고 넓게, 지구는 얕고 좁게 */
export function sag(x: number, z: number): number {
  const r2 = (x - SUN.x) ** 2 + (z - SUN.z) ** 2;
  const e2 = (x - EARTH.x) ** 2 + (z - EARTH.z) ** 2;
  return 4.2 / (1 + r2 / 4) + 0.9 / (1 + e2 / 0.7);
}

function project(x: number, y: number, z: number): [number, number] {
  const k = F / (z + D);
  return [W / 2 + x * k, HORIZON + (EYE + y) * k];
}

const pt = (x: number, z: number, lift = 0) => project(x, sag(x, z) - lift, z);
const path = (pts: [number, number][]) => pts.map(([a, b], i) => `${i ? "L" : "M"}${a.toFixed(1)},${b.toFixed(1)}`).join("");
/** 먼 곳일수록 옅게 (투명도만, 그라디언트 없음, R-6 C-29 ②) */
const fade = (z: number) => Math.max(0.12, 0.7 - z * 0.03).toFixed(2);

export function curvedGrid(): HTMLElement {
  const grid: SVGElement[] = [];
  const X0 = -16;
  const X1 = 16;
  const Z1 = 22;
  // 앞뒤로 뻗은 선 (x 고정): 깊이 구간마다 끊어 투명도를 바꾼다
  for (let x = X0; x <= X1; x += 1) {
    for (let z0 = 0; z0 < Z1; z0 += 2) {
      const pts: [number, number][] = [];
      for (let z = z0; z <= z0 + 2 + 1e-9; z += 0.2) pts.push(pt(x, z));
      grid.push(s("path", { d: path(pts), class: "cg-line", "stroke-opacity": fade(z0 + 1) }));
    }
  }
  // 옆으로 뻗은 선 (z 고정)
  for (let z = 0; z <= Z1; z += 1) {
    const pts: [number, number][] = [];
    for (let x = X0; x <= X1 + 1e-9; x += 0.2) pts.push(pt(x, z));
    grid.push(s("path", { d: path(pts), class: "cg-line", "stroke-opacity": fade(z) }));
  }
  // 지구 궤도: 태양 둘레, 지구를 지나는 원을 판 위에 얹는다
  const rho = Math.hypot(EARTH.x - SUN.x, EARTH.z - SUN.z);
  const orbit: [number, number][] = [];
  for (let a = 0; a <= Math.PI * 2 + 1e-9; a += Math.PI / 90) orbit.push(pt(SUN.x + rho * Math.cos(a), SUN.z + rho * Math.sin(a)));
  // 공: 꺼진 바닥에 얹는다 (중심 = 바닥 + 반지름)
  const ball = (b: typeof SUN, cls: string, name: string, dx: number) => {
    const [cx, cy] = project(b.x, sag(b.x, b.z) - b.r, b.z);
    const rr = (F / (b.z + D)) * b.r;
    return [s("circle", { cx: cx.toFixed(1), cy: cy.toFixed(1), r: rr.toFixed(1), class: cls }), s("text", { x: (cx + dx * (rr + 10)).toFixed(1), y: (cy - rr - 6).toFixed(1), class: "cg-label", "text-anchor": dx < 0 ? "end" : "start" }, name)];
  };
  const svg = s(
    "svg",
    { viewBox: `0 0 ${W} ${H}`, role: "img", class: "fig-svg cg-svg", "aria-label": "어두운 바탕 위에 모눈 판이 펼쳐져 있고, 태양이 판을 깊게 꺼뜨려 둘레의 모눈이 휘어 있다. 지구는 태양 둘레의 점선 궤도 위에서 판을 조금 꺼뜨린다" },
    s("rect", { x: 0, y: 0, width: W, height: H, class: "cg-bg" }),
    ...grid,
    s("path", { d: path(orbit), class: "cg-orbit" }),
    ...ball(SUN, "cg-sun", "태양", -1),
    ...ball(EARTH, "cg-earth", "지구", 1),
  );
  return h(
    "figure",
    { class: "fig fig-head-art", "data-fig": "FIG-06" },
    svg,
    h("figcaption", {}, "무거운 태양이 둘레의 시공간을 휘게 하고, 지구는 그 휜 시공간을 따라 태양 둘레를 돌고 있습니다. 차원 하나를 빼고 휨을 꺼진 판으로 그린 비유이며, 크기와 거리는 실제 비율이 아닙니다."),
  );
}
