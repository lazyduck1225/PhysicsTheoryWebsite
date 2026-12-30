// SIM-4 시공간 다이어그램 (formula-map 4절, R-6 DS-42: 시간 축이 위, 빛은 45°, c = 1).
// 2장 축소판(번개, 수식 없음, D-05)과 5장(점 찍기, 불변량 고정, 끝에서 수식 두 줄, D-02)이 같은 물건이다.
import { gamma, interval, lorentz, lorentzInverse } from "../physics/special-relativity";
import { h, s } from "../ui/dom";
import { fix } from "../ui/num";
import { cell, type Frame, label, line, makeFrame, put, scenePoint, slider } from "./frame";
import { sim4Cone } from "./sim4-cone";
import { sim4Points } from "./sim4-points";

const TR = 13; // t: 0 ~ 13 년

export function sim4(spec: string, simplified?: string[]): HTMLElement {
  // 5장 광원뿔 절: 공간 둘 + 시간 3D 모드 (R-5 SIM-4 3D)
  if (spec.includes("광원뿔")) return sim4Cone(spec, simplified);
  // 5장 첫 절: 축과 점만 (R-5 SIM-4 점 찍기)
  if (spec.includes("점 찍기")) return sim4Points();
  const mini = spec.includes("축소판");
  const withDistance = spec.includes("거리");
  const showLorentz = spec.includes("수식 두 줄");
  const showInterval = spec.includes("불변량");
  const frame = makeFrame({
    title: mini ? "번개 두 개, 누구에게 동시일까 (SIM-4 축소판)" : "시공간 다이어그램 (SIM-4)",
    W: 640,
    H: 372,
    compact: { H: 256 },
    speed: { v0: 0.6, max: 0.95, presets: true },
    observer: { ground: "땅", train: "기차" },
    legend: ["ground", "train", "light"],
    legendNames: { ground: "땅의 '같은 순간' 선", train: "기차의 길·'같은 순간' 선" },
    simplified,
    opt: { et: 10, ex: 6, d: 10 },
    formula: (f) => {
      if (mini) return null;
      const t = Number(f.opt.et);
      const x = Number(f.opt.ex);
      const p = lorentz(t, x, f.v);
      const g = fix(gamma(f.v), 3);
      // 좁은 화면은 결과를 다음 줄로 내린다 (R-5 FR-S-02 0.37)
      if (showLorentz && f.compact)
        return `\\begin{aligned} t' &= ${g}\\,(${fix(t, 2)} - ${fix(f.v, 3)}\\times ${fix(x, 2)}) \\\\ &= ${fix(p.t, 2)} \\\\ x' &= ${g}\\,(${fix(x, 2)} - ${fix(f.v, 3)}\\times ${fix(t, 2)}) \\\\ &= ${fix(p.x, 2)} \\end{aligned}`;
      if (showLorentz)
        return `\\begin{aligned} t' &= \\gamma(t - vx/c^2) = ${g}\\,(${fix(t, 2)} - ${fix(f.v, 3)}\\times ${fix(x, 2)}) = ${fix(p.t, 2)} \\\\ x' &= \\gamma(x - vt) = ${g}\\,(${fix(x, 2)} - ${fix(f.v, 3)}\\times ${fix(t, 2)}) = ${fix(p.x, 2)} \\end{aligned}`;
      if (showInterval) return `s^2 = (c\\Delta t)^2 - (\\Delta x)^2 = ${fix(t, 2)}^2 - ${fix(x, 2)}^2 = ${fix(interval(t, x), 2)}`;
      return null;
    },
    draw: (f) => (mini ? drawLightning(f) : drawEvent(f, showInterval || showLorentz)),
    extra: (f) => (withDistance ? [distanceSlider(f)] : []),
  });
  if (!mini) enablePicking(frame);
  return frame.root;
}

/** 화면 좌표. 1년과 1광년이 같은 크기라 빛이 정확히 45°다 (R-6 DS-42, R-5 FR-S-17) */
const U = (f: Frame) => (f.H - 34) / TR;
const X = (f: Frame, x: number) => f.W / 2 + x * U(f);
const T = (f: Frame, t: number) => f.H - 20 - t * U(f);
/** 화면에 들어오는 위치의 끝 (광년) */
const reach = (f: Frame) => Math.floor((f.W / 2 - 6) / U(f));

function axes(f: Frame): void {
  const XR = reach(f);
  for (let x = -XR + (XR % 2); x <= XR; x += 2) f.svg.append(line(X(f, x), T(f, 0), X(f, x), T(f, TR), "stroke-line", 0.5));
  for (let t = 0; t <= TR; t += 2) f.svg.append(line(X(f, -XR), T(f, t), X(f, XR), T(f, t), "stroke-line", 0.5));
  f.svg.append(
    line(X(f, -XR), T(f, 0), X(f, XR), T(f, 0), "stroke-muted", 1.5),
    line(X(f, 0), T(f, 0), X(f, 0), T(f, TR), "stroke-muted", 1.5),
    label(X(f, XR) - 4, T(f, 0) + 15, "위치 (광년)", "small", "end"),
    label(X(f, 0) + 6, T(f, TR) + 12, "시간 (년)", "small"),
    // 빛: 45°
    line(X(f, 0), T(f, 0), X(f, TR), T(f, TR), "stroke-light", 2),
    line(X(f, 0), T(f, 0), X(f, -TR), T(f, TR), "stroke-light", 2),
  );
}

/** 보는 사람 기준으로 바꾼 좌표 */
const view = (f: Frame, t: number, x: number) => (f.observer === "ground" ? { t, x } : lorentz(t, x, f.v));

/** 다른 사람의 길과 '같은 순간' 선 */
function otherFrame(f: Frame, through?: { t: number; x: number }): void {
  const XR = reach(f);
  const u = f.observer === "ground" ? f.v : -f.v; // 다른 사람이 보는 사람에 대해 움직이는 속도
  const cls = f.observer === "ground" ? "stroke-train" : "stroke-ground";
  f.svg.append(line(X(f, 0), T(f, 0), X(f, u * TR), T(f, TR), cls, 3));
  // 이름은 선의 맨 위, 시간 축 쪽에(사건 점 이름과 떨어지게): 가운데 높이에서는 '같은 순간' 선과 겹친다
  const inner = Math.abs(u) > 0.45; // 느리면 시간 축과 붙으므로 바깥쪽에
  f.svg.append(put(f, X(f, u * TR * 0.97) + (u > 0 === inner ? -8 : 8), T(f, TR * 0.97), f.observer === "ground" ? "기차의 길" : "땅의 길", "small", u > 0 === inner ? "end" : "start"));
  if (through) {
    // 다른 사람의 '같은 순간' 선: 기울기 u (t = t0 + u(x − x0))
    const t1 = through.t + u * (-XR - through.x);
    const t2 = through.t + u * (XR - through.x);
    f.svg.append(s("line", { x1: X(f, -XR), y1: T(f, t1), x2: X(f, XR), y2: T(f, t2), class: cls, "stroke-width": 1.5, "stroke-dasharray": "2 4" }));
  }
}

function dot(f: Frame, t: number, x: number, name: string): void {
  f.svg.append(s("circle", { cx: X(f, x), cy: T(f, t), r: 7, class: "fill-accent" }), put(f, X(f, x), T(f, t) - 20, name, ""));
}

function drawLightning(f: Frame): void {
  const XR = reach(f);
  axes(f);
  const d = Number(f.opt.d);
  const ground = [
    { t: 6, x: -d / 2, name: "뒤쪽 번개" },
    { t: 6, x: d / 2, name: "앞쪽 번개" },
  ];
  const shown = ground.map((e) => ({ ...view(f, e.t, e.x), name: e.name }));
  // 땅의 '같은 순간' 선
  if (f.observer === "ground") f.svg.append(line(X(f, -XR), T(f, 6), X(f, XR), T(f, 6), "stroke-ground", 1.5));
  else {
    const mid = view(f, 6, 0);
    const u = -f.v;
    f.svg.append(line(X(f, -XR), T(f, mid.t + u * (-XR - mid.x)), X(f, XR), T(f, mid.t + u * (XR - mid.x)), "stroke-ground", 1.5));
  }
  otherFrame(f, f.observer === "ground" ? view(f, 6, 0) : undefined);
  if (f.observer === "train") f.svg.append(line(X(f, -XR), T(f, shown[0].t), X(f, XR), T(f, shown[0].t), "stroke-train", 1));
  for (const e of shown) if (e.t >= 0 && e.t <= TR && Math.abs(e.x) <= XR) dot(f, e.t, e.x, e.name);
  const tr = ground.map((e) => lorentz(e.t, e.x, f.v));
  const lag = tr[0].t - tr[1].t;
  f.readout.replaceChildren(
    cell("두 번개 사이 거리 (땅)", `${fix(d, 1)}광년`),
    cell("땅에서 재면", "동시"),
    cell("기차에서 재면", lag > 1e-9 ? `앞쪽 번개가 ${fix(lag, 2)}년 먼저` : "동시"),
  );
}

function distanceSlider(f: Frame): HTMLElement {
  return slider(f, "d", { min: 0, max: 20, step: 0.5, text: (d) => `두 번개 사이 ${fix(d, 1)}광년`, end: (d) => `${d}광년`, aria: "두 번개 사이 거리 (광년)" });
}

function drawEvent(f: Frame, fixedInterval: boolean): void {
  const XR = reach(f);
  axes(f);
  const t = Number(f.opt.et);
  const x = Number(f.opt.ex);
  const p = view(f, t, x);
  otherFrame(f, p);
  // 보는 사람의 '같은 순간' 선
  f.svg.append(line(X(f, -XR), T(f, p.t), X(f, XR), T(f, p.t), f.observer === "ground" ? "stroke-ground" : "stroke-train", 1));
  if (p.t >= 0 && p.t <= TR && Math.abs(p.x) <= XR) dot(f, p.t, p.x, "사건");
  const tr = lorentz(t, x, f.v);
  f.readout.replaceChildren(
    cell("땅이 잰 (시각, 위치)", `(${fix(t, 2)}년, ${fix(x, 2)}광년)`),
    cell("기차가 잰 (시각, 위치)", `(${fix(tr.t, 2)}년, ${fix(tr.x, 2)}광년)`),
  );
  if (fixedInterval) f.readout.append(cell("시간² − 거리² (누가 재도)", fix(interval(t, x), 2)));
  f.readout.append(h("span", { class: "muted" }, "그림을 눌러 사건을 옮겨 보세요.", h("span", { class: "key-hint" }, " 화살표 키도 됩니다.")));
}

/** 그림을 누르거나 화살표 키로 사건을 옮긴다 (FR-S-08) */
function enablePicking(f: Frame): void {
  f.svg.setAttribute("tabindex", "0");
  const setFromView = (tv: number, xv: number) => {
    const g = f.observer === "ground" ? { t: tv, x: xv } : lorentzInverse(tv, xv, f.v);
    f.opt.et = Math.round(g.t * 100) / 100;
    f.opt.ex = Math.round(g.x * 100) / 100;
    f.redraw();
  };
  f.svg.addEventListener("click", (e) => {
    const [sx, sy] = scenePoint(f, e);
    const xv = (sx - f.W / 2) / U(f);
    const tv = (f.H - 20 - sy) / U(f);
    setFromView(Math.round(tv * 2) / 2, Math.round(xv * 2) / 2);
  });
  f.svg.addEventListener("keydown", (e) => {
    const step: Record<string, [number, number]> = { ArrowUp: [0.5, 0], ArrowDown: [-0.5, 0], ArrowLeft: [0, -0.5], ArrowRight: [0, 0.5] };
    const d = step[e.key];
    if (!d) return;
    e.preventDefault();
    f.opt.et = Number(f.opt.et) + d[0];
    f.opt.ex = Number(f.opt.ex) + d[1];
    f.redraw();
  });
}
