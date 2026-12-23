// SIM-4 점 찍기 (R-5 3절 SIM-4 점 찍기, 5장 첫 절): 축과 점만 있는 그림.
// 광년·빛 선·'같은 순간' 선은 아직 배우지 않았으므로 여기서는 시(시각)와 km(위치)만 쓴다.
import { h, s } from "../ui/dom";
import { cell, type Frame, label, line, makeFrame, put, scenePoint } from "./frame";

const T0 = 12; // 낮 12시부터
const HOURS = 5;
const KM = 10;
/** 한 그림에 찍을 수 있는 점의 수 */
export const MAX_POINTS = 6;

export interface Point {
  /** 낮 12시부터 지난 시간 */
  t: number;
  /** 철길 위 위치 (km) */
  x: number;
}

const clamp = (n: number, hi: number) => Math.max(0, Math.min(hi, n));
/** 30분, 0.5 km 단위로 맞추고 그림 안에 둔다 */
export const snap = (p: Point): Point => ({ t: clamp(Math.round(p.t * 2) / 2, HOURS), x: clamp(Math.round(p.x * 2) / 2, KM) });

/** 12.5 → "낮 12시 30분", 13 → "오후 1시" */
export function clockText(t: number): string {
  const at = T0 + t;
  const hour = Math.floor(at);
  return `${hour === 12 ? "낮 12시" : `오후 ${hour - 12}시`}${at % 1 ? " 30분" : ""}`;
}

/** 점을 더한다. 꽉 찼거나 같은 자리에 이미 있으면 그대로 */
export function addPoint(list: Point[], p: Point): Point[] {
  const q = snap(p);
  if (list.length >= MAX_POINTS || list.some((o) => o.t === q.t && o.x === q.x)) return list;
  return [...list, q];
}

export function sim4Points(): HTMLElement {
  // 예측 문제의 두 번개: 같은 자리, 다른 시각
  let points: Point[] = [
    { t: 0, x: 4 },
    { t: 1, x: 4 },
  ];
  const X = (f: Frame, x: number) => 58 + (x * (f.W - 58 - 26)) / KM;
  const Y = (f: Frame, t: number) => f.H - 44 - (t * (f.H - 44 - 34)) / HOURS;

  const undo = h("button", { type: "button", class: "btn" }, "마지막 점 지우기");
  const clear = h("button", { type: "button", class: "btn" }, "모두 지우기");
  const f = makeFrame({
    title: "점 하나가 '언제·어디서' 한 쌍 (SIM-4 점 찍기)",
    W: 640,
    H: 320,
    compact: { H: 280 },
    note: "처음 두 점은 방금 문제의 두 번개입니다. 그림을 누르면 점이 하나씩 늘어납니다.",
    draw: (f) => {
      for (let x = 0; x <= KM; x += 2) f.svg.append(line(X(f, x), Y(f, 0), X(f, x), Y(f, HOURS), "stroke-line", 0.5), label(X(f, x), Y(f, 0) + 17, String(x), "small", "middle"));
      for (let t = 0; t <= HOURS; t++) f.svg.append(line(X(f, 0), Y(f, t), X(f, KM), Y(f, t), "stroke-line", 0.5), label(X(f, 0) - 8, Y(f, t) + 4, `${t ? t : T0}시`, "small", "end"));
      f.svg.append(
        line(X(f, 0), Y(f, 0), X(f, KM), Y(f, 0), "stroke-muted", 1.5),
        line(X(f, 0), Y(f, 0), X(f, 0), Y(f, HOURS), "stroke-muted", 1.5),
        label(X(f, KM), f.H - 8, "어디서 (철길 위치, km)", "small", "end"),
        label(12, 18, "언제 (시각)", "small"),
      );
      points.forEach((p, i) => {
        const left = p.x > KM - 2;
        f.svg.append(
          s("circle", { cx: X(f, p.x), cy: Y(f, p.t), r: 7, class: "fill-accent" }),
          put(f, X(f, p.x) + (left ? -13 : 13), Y(f, p.t) + (p.t === 0 ? -8 : 5), `사건 ${i + 1}`, "", left ? "end" : "start"),
        );
      });
      f.readout.replaceChildren(...(points.length ? points.map((p, i) => cell(`사건 ${i + 1}`, `${clockText(p.t)}, ${p.x} km`)) : [h("span", {}, "아직 찍은 점이 없습니다.")]));
      if (points.length >= MAX_POINTS) f.readout.append(h("span", {}, `점은 ${MAX_POINTS}개까지 찍습니다.`));
      undo.disabled = clear.disabled = points.length === 0;
    },
    extra: () => [h("div", { class: "btn-row" }, undo, clear), h("p", { class: "scene-note key-hint" }, "키보드: 그림을 고른 뒤 화살표로 마지막 점을 옮기고 Enter로 하나 더 찍습니다.")],
  });
  const set = (next: Point[]) => {
    points = next;
    f.redraw();
  };
  undo.addEventListener("click", () => set(points.slice(0, -1)));
  clear.addEventListener("click", () => set([]));

  f.svg.setAttribute("tabindex", "0");
  f.svg.classList.add("can-pick");
  f.svg.addEventListener("click", (e) => {
    const [sx, sy] = scenePoint(f, e);
    set(addPoint(points, { x: ((sx - 58) / (f.W - 58 - 26)) * KM, t: ((f.H - 44 - sy) / (f.H - 44 - 34)) * HOURS }));
  });
  f.svg.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      // 마지막 점 옆의 빈자리에 하나 더
      const at = points.at(-1) ?? { t: 2, x: 4 };
      const free = [1, 2, 3, 4, 5].map((d) => snap({ t: at.t, x: at.x + d > KM ? at.x - d : at.x + d })).find((q) => addPoint(points, q) !== points);
      if (points.length === 0) set(addPoint(points, at));
      else if (free) set(addPoint(points, free));
      return;
    }
    const step: Record<string, [number, number]> = { ArrowUp: [0.5, 0], ArrowDown: [-0.5, 0], ArrowLeft: [0, -0.5], ArrowRight: [0, 0.5] };
    const d = step[e.key];
    const p = points.at(-1);
    if (!d || !p) return;
    e.preventDefault();
    set([...points.slice(0, -1), snap({ t: p.t + d[0], x: p.x + d[1] })]);
  });
  return f.root;
}
