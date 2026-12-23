// 그림체 "연속 사진" (R-6 DS-46): 같은 시간 간격으로 찍은 자리를 전부 남긴다. 지난 자리는 선, 지금 자리만 꽉 찬 면.
// 간격은 보는 사람의 시계로 잰다. 기차의 앞코 끝과 뒤끝은 넘겨받은 x와 정확히 같다(길이가 물리 값인 장면에서도 쓴다).
import { s } from "../ui/dom";

type Who = "ground" | "train";
export interface Hole {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * 옆에서 본 기차의 윤곽: 뒤끝 x1, 앞코 끝 x2, 지붕 y1, 바닥 y2.
 * rest = 멈춰 있을 때의 길이. 짧게 재진 기차는 멈춘 윤곽을 가로로만 줄인다 (R-4 FIG-10: 앞코도 같은 비율).
 */
export function trainPath(x1: number, x2: number, y1: number, y2: number, rest = x2 - x1): string {
  const [w, hgt] = [rest, y2 - y1];
  const X = (d: number): number => x1 + (d * (x2 - x1)) / rest;
  const r = Math.min(8, w / 6, hgt / 4);
  const nose = Math.min(hgt * 0.55, w * 0.4);
  const drop = Math.min(hgt * 0.68, nose * 2.2); // 앞코가 내려오는 높이. 키 큰 기차가 종 모양이 되지 않게
  return `M${x1},${y2} V${y1 + r} Q${x1},${y1} ${X(r)},${y1} H${X(w - nose)} Q${X(w - nose * 0.1)},${y1 + drop * 0.06} ${x2},${y1 + drop} V${y2}Z`;
}

const hole = (b: Hole): string => `M${b.x},${b.y} V${b.y + b.h} H${b.x + b.w} V${b.y}Z`;

/** 지금의 기차: 꽉 찬 면. holes는 뚫린 창 */
export const trainNow = (x1: number, x2: number, y1: number, y2: number, holes: Hole[] = [], rest?: number): SVGPathElement =>
  s("path", { d: trainPath(x1, x2, y1, y2, rest) + holes.map(hole).join(""), class: "fill-train", "fill-rule": "evenodd" });

/** 지난 자리의 기차: 윤곽선. age 0(방금) ~ 1(가장 오래됨) */
export const trainPast = (x1: number, x2: number, y1: number, y2: number, age: number, rest?: number): SVGPathElement =>
  s("path", { d: trainPath(x1, x2, y1, y2, rest), fill: "none", class: "stroke-train", "stroke-width": 1.5, opacity: past(age) });

const past = (age: number): number => 0.5 - 0.35 * Math.max(0, Math.min(1, age));

/** 빛시계: 위아래 거울(굵은 줄)과 옆 기둥. 기둥 안쪽 폭 2w. top·bottom은 빛이 튕기는 자리 */
export function clockFrame(x: number, top: number, bottom: number, w: number, who: Who, posts = true): SVGGElement {
  // 거울은 빛이 튕기는 자리 바깥에 놓인다
  const g = s("g", {});
  for (const y of [top - 2.5, bottom + 2.5]) g.append(s("line", { x1: x - w, y1: y, x2: x + w, y2: y, class: who === "ground" ? "stroke-ground" : "stroke-ink", "stroke-width": 5 }));
  if (posts) for (const d of [-w, w]) g.append(s("line", { x1: x + d, y1: top - 5, x2: x + d, y2: bottom + 5, class: `stroke-${who}`, "stroke-width": 1.5 }));
  return g;
}

/** 시계를 실은 낮은 차의 높이. 거울 아래쪽부터 길까지 */
export const CAR = 20;

/** 낮은 차의 차체 윤곽. 바퀴는 road에 닿는다 */
const deck = (x: number, half: number, road: number): string => `M${x - half},${road - 6} V${road - 14} H${x + half - 9} L${x + half},${road - 6}Z`;

/** 시계를 실은 차: 시계 장면의 기차 (R-6 DS-46). 길이 수축은 그리지 않는다 */
export function clockCar(x: number, half: number, road: number): SVGGElement {
  const g = s("g", {}, s("path", { d: deck(x, half, road), class: "fill-train" }));
  for (const d of [-0.55, 0.55]) g.append(s("circle", { cx: x + d * half, cy: road - 5, r: 4, class: "fill-stage stroke-train", "stroke-width": 2 }));
  return g;
}

/** 지난 자리의 차: 차체 윤곽만 */
export const clockCarPast = (x: number, half: number, road: number, age: number): SVGPathElement =>
  s("path", { d: deck(x, half, road), fill: "none", class: "stroke-train", "stroke-width": 1.5, opacity: past(age) });

/** 지난 자리의 시계 */
export function clockPast(x: number, top: number, bottom: number, w: number, age: number, who: Who = "ground"): SVGRectElement {
  return s("rect", { x: x - w, y: top - 5, width: 2 * w, height: bottom - top + 10, fill: "none", class: `stroke-${who}`, "stroke-width": 1.5, opacity: past(age) });
}

/** 지금의 빛: 꽉 찬 점과 옅은 원 */
export const lightNow = (x: number, y: number, r = 7): SVGGElement => s("g", {}, s("circle", { cx: x, cy: y, r: r * 1.8, class: "fill-light", opacity: 0.25 }), s("circle", { cx: x, cy: y, r, class: "fill-light" }));

/** 지난 자리의 빛: 빈 고리 */
export const lightPast = (x: number, y: number, r = 4): SVGCircleElement => s("circle", { cx: x, cy: y, r, class: "light-past" });

/** 땅 줄 아래 찍힌 자리 표시. 지금 자리는 라임 */
export const tick = (x: number, y: number, now = false): SVGLineElement =>
  s("line", { x1: x, y1: y, x2: x, y2: y + 7, class: now ? "stroke-accent" : "stroke-muted", "stroke-width": now ? 3 : 1.5 });
