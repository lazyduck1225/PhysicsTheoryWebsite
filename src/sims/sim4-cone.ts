// SIM-4 3D 광원뿔 (R-5 SIM-4 3D, R-6 DS-45, formula-map 4-1절, R-4 SR-S-46~50).
// 공간 둘(x, y)과 시간(ct)을 SVG에 직교 투영한다. 외부 3D 라이브러리 없이 회전 두 개(돌리기 φ, 내려다보기 θ)만 쓴다.
// 기차는 x 방향으로만 달린다. 원뿔은 기준을 바꿔도 그대로다 (빛의 속도가 누구에게나 같으므로).
import { gamma, interval3, lorentz3, separation, type Event3D } from "../physics/special-relativity";
import { h, s } from "../ui/dom";
import { fix } from "../ui/num";
import { cell, type Frame, label, line, makeFrame, put } from "./frame";

const R = 6; // 그림 범위: |t|, |x|, |y| ≤ 6 (년, 광년)
const K = (f: Frame) => (f.compact ? 20 : 25); // 1칸(1년, 1광년)의 화면 크기
const SIDE = { yaw: 0, pitch: 0 }; // 옆에서 보기: y 축이 화면 안쪽, 5장 평면 그림과 같은 모양
const TILT = { yaw: 0.45, pitch: 0.38 }; // 비스듬히 보기
const STEP = Math.PI / 12; // 돌리기 버튼 한 번 15°

/** 사건 예시 3개 (formula-map 4-1절 손 계산) */
const EXAMPLES: { name: string; e: Event3D }[] = [
  { name: "원뿔 안 (5, 3, 0)", e: { t: 5, x: 3, y: 0 } },
  { name: "원뿔 면 (5, 3, 4)", e: { t: 5, x: 3, y: 4 } },
  { name: "원뿔 밖 (3, 5, 0)", e: { t: 3, x: 5, y: 0 } },
];

export function sim4Cone(_spec: string, simplified?: string[]): HTMLElement {
  const frame = makeFrame({
    title: "광원뿔: 공간 둘과 시간 (SIM-4 3D)",
    W: 640,
    H: 460,
    compact: { H: 356 },
    speed: { v0: 0.6, max: 0.95, presets: true },
    observer: { ground: "땅", train: "기차" },
    legend: ["ground", "train", "light"],
    legendNames: { ground: "땅의 시간축·'같은 순간' 면", train: "기차의 시간축·'같은 순간' 면", light: "빛 (광원뿔)" },
    simplified,
    opt: { et: 3, ex: 5, ey: 0, yaw: TILT.yaw, pitch: TILT.pitch },
    formula: (f) => {
      const p = shown(f);
      const sq = (n: number) => (n < 0 ? `(${fix(n, 2)})^2` : `${fix(n, 2)}^2`); // 음수는 괄호: −1.67²로 읽히지 않게
      const nums = `${sq(p.t)} - ${sq(p.x)} - ${sq(p.y)}`;
      const out = fix(interval3(p.t, p.x, p.y), 2);
      // 좁은 화면은 두 줄로 (R-6 C-09)
      if (f.compact) return `\\begin{aligned} s^2 &= (ct)^2 - x^2 - y^2 \\\\ &= ${nums} = ${out} \\end{aligned}`;
      return `s^2 = (ct)^2 - x^2 - y^2 = ${nums} = ${out}`;
    },
    draw,
    extra: (f) => [viewButtons(f), exampleButtons(f)],
  });
  enableRotate(frame);
  enableKeys(frame);
  return frame.root;
}

/** 땅이 잰 사건 */
const groundEvent = (f: Frame): Event3D => ({ t: Number(f.opt.et), x: Number(f.opt.ex), y: Number(f.opt.ey) });
/** 보는 사람 기준으로 바꾼 좌표 */
const view = (f: Frame, e: Event3D): Event3D => (f.observer === "ground" ? e : lorentz3(e, f.v));
const shown = (f: Frame): Event3D => view(f, groundEvent(f));

/** (t, x, y) → 화면 좌표. 돌리기 φ는 시간축 둘레, 내려다보기 θ는 화면 가로축 둘레 (직교 투영) */
function project(f: Frame, t: number, x: number, y: number): [number, number] {
  const yaw = Number(f.opt.yaw);
  const pitch = Number(f.opt.pitch);
  const across = x * Math.cos(yaw) + y * Math.sin(yaw);
  const depth = -x * Math.sin(yaw) + y * Math.cos(yaw);
  const up = t * Math.cos(pitch) + depth * Math.sin(pitch);
  return [f.W / 2 + K(f) * across, f.H / 2 - K(f) * up];
}

const pts = (f: Frame, list: [number, number, number][]): string =>
  list.map(([t, x, y]) => project(f, t, x, y).map((n) => n.toFixed(1)).join(",")).join(" ");

/** 화면 점들의 볼록 껍질 (원뿔 하나의 그림자 모양) */
function hull(p: [number, number][]): [number, number][] {
  const a = [...p].sort((u, w) => u[0] - w[0] || u[1] - w[1]);
  const cross = (o: number[], u: number[], w: number[]) => (u[0] - o[0]) * (w[1] - o[1]) - (u[1] - o[1]) * (w[0] - o[0]);
  const lower: [number, number][] = [];
  for (const q of a) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], q) <= 0) lower.pop();
    lower.push(q);
  }
  const upper: [number, number][] = [];
  for (const q of a.reverse()) {
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], q) <= 0) upper.pop();
    upper.push(q);
  }
  return [...lower.slice(0, -1), ...upper.slice(0, -1)];
}

/** 위(dir = 1) 또는 아래(dir = −1) 원뿔: 면, 테두리 타원, 옆선 */
function cone(f: Frame, dir: 1 | -1): void {
  const N = 48;
  const rim: [number, number, number][] = [];
  for (let k = 0; k <= N; k++) {
    const a = (k / N) * 2 * Math.PI;
    rim.push([dir * R, R * Math.cos(a), R * Math.sin(a)]);
  }
  const shadow = hull([project(f, 0, 0, 0), ...rim.map(([t, x, y]) => project(f, t, x, y))]);
  f.svg.append(s("polygon", { points: shadow.map((q) => q.map((n) => n.toFixed(1)).join(",")).join(" "), class: "fill-light", "fill-opacity": 0.14 }));
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * 2 * Math.PI;
    const [x1, y1] = project(f, 0, 0, 0);
    const [x2, y2] = project(f, dir * R, R * Math.cos(a), R * Math.sin(a));
    f.svg.append(s("line", { x1, y1, x2, y2, class: "stroke-light", "stroke-width": 1, "stroke-opacity": 0.45 }));
  }
  f.svg.append(s("polyline", { points: pts(f, rim), class: "stroke-light", "stroke-width": 1, fill: "none" }));
}

/** '같은 순간' 면: t = u·x (u = 0이면 보는 사람 자신의 면) */
function plane(f: Frame, u: number, cls: "ground" | "train"): void {
  const c: [number, number, number][] = [
    [-u * R, -R, -R],
    [u * R, R, -R],
    [u * R, R, R],
    [-u * R, -R, R],
  ];
  f.svg.append(s("polygon", { points: pts(f, c), class: `fill-${cls} stroke-${cls}`, "fill-opacity": 0.16, "stroke-width": 1 }));
}

/** 시간축(제자리 시계의 길): x = u·t */
function timeAxis(f: Frame, u: number, cls: "ground" | "train", name: string): void {
  const [x1, y1] = project(f, -R, -u * R, 0);
  const [x2, y2] = project(f, R, u * R, 0);
  f.svg.append(line(x1, y1, x2, y2, `stroke-${cls}`, 2.5), put(f, x2 + 6, y2 + 16, name, "small", "start"));
}

function axes(f: Frame): void {
  const ax = (t: number, x: number, y: number, name: string) => {
    const [x1, y1] = project(f, -t, -x, -y);
    const [x2, y2] = project(f, t, x, y);
    f.svg.append(line(x1, y1, x2, y2, "stroke-muted", 1), label(x2 + 4, y2 - 4, name));
  };
  ax(0, R + 0.8, 0, "x");
  ax(0, 0, R + 0.8, "y");
  ax(R + 0.8, 0, 0, "ct");
}

function draw(f: Frame): void {
  const me = f.observer; // 보는 사람
  const other = me === "ground" ? "train" : "ground";
  const u = me === "ground" ? f.v : -f.v; // 다른 사람이 보는 사람에 대해 움직이는 속도
  cone(f, -1);
  plane(f, 0, me);
  plane(f, u, other);
  axes(f);
  cone(f, 1);
  const axisName = (who: "ground" | "train") => (who === "train" ? "기차의 시간축" : "땅의 시간축");
  timeAxis(f, 0, me, axisName(me));
  timeAxis(f, u, other, axisName(other));
  const [ox, oy] = project(f, 0, 0, 0);
  f.svg.append(label(ox + 6, oy + 14, "지금 여기", "small"));

  const p = shown(f);
  if ([p.t, p.x, p.y].every((n) => Math.abs(n) <= R + 1e-9)) {
    const [ex, ey] = project(f, p.t, p.x, p.y);
    const [fx, fy] = project(f, 0, p.x, p.y); // 바닥(t = 0)에 내린 발
    f.svg.append(
      s("line", { x1: ex, y1: ey, x2: fx, y2: fy, class: "stroke-muted", "stroke-width": 1, "stroke-dasharray": "2 3" }),
      s("line", { x1: ox, y1: oy, x2: ex, y2: ey, class: "stroke-accent", "stroke-width": 1.5, "stroke-dasharray": "4 3" }),
      s("circle", { cx: ex, cy: ey, r: 6, class: "fill-accent" }),
      label(ex + 9, ey - 8, "사건"),
    );
  }
  readout(f);
}

const ZONE = (e: Event3D): string => {
  const z = separation(interval3(e.t, e.x, e.y));
  if (z === "on") return "원뿔 면: 빛으로만 이어집니다";
  if (z === "outside") return "원뿔 밖: 무엇으로도 이어질 수 없습니다";
  return e.t > 0 ? "위 원뿔 안: 지금 여기에서 닿을 수 있습니다" : "아래 원뿔 안: 지금 여기에 닿을 수 있었습니다";
};

const ORDER = (t: number): string => (Math.abs(t) < 1e-9 ? "동시" : t > 0 ? "나중" : "먼저");

function readout(f: Frame): void {
  const g = groundEvent(f);
  const tr = lorentz3(g, f.v);
  const tri = (e: Event3D) => `(${fix(e.t, 2)}, ${fix(e.x, 2)}, ${fix(e.y, 2)})`;
  f.readout.replaceChildren(
    cell("땅이 잰 (시각, x, y)", tri(g)),
    cell("기차가 잰 (시각, x, y)", tri(tr)),
    cell("s² (누가 재도)", fix(interval3(g.t, g.x, g.y), 2)),
    cell("지금 여기보다", `땅에서 ${ORDER(g.t)} · 기차에서 ${ORDER(tr.t)}`),
    cell("구역", ZONE(g)),
    cell("γ", fix(gamma(f.v), 3)),
    h("span", { class: "muted" }, "그림을 끌어 돌려 보세요.", h("span", { class: "key-hint" }, " 그림을 누른 뒤 화살표 키로 사건을 옆으로, PageUp·PageDown으로 위아래로 옮깁니다.")),
  );
}

function setView(f: Frame, yaw: number, pitch: number): void {
  f.opt.yaw = yaw;
  f.opt.pitch = Math.max(0, Math.min(1.2, pitch));
  f.redraw();
}

function viewButtons(f: Frame): HTMLElement {
  const b = (text: string, aria: string, go: () => void) => h("button", { type: "button", class: "btn", "aria-label": aria, onclick: go }, text);
  return h(
    "div",
    { class: "btn-row", role: "group", "aria-label": "보는 방향" },
    b("⟲", "왼쪽으로 15도 돌리기", () => setView(f, Number(f.opt.yaw) - STEP, Number(f.opt.pitch))),
    b("⟳", "오른쪽으로 15도 돌리기", () => setView(f, Number(f.opt.yaw) + STEP, Number(f.opt.pitch))),
    b("옆에서 보기", "옆에서 보기: 5장 평면 그림과 같은 모양", () => setView(f, SIDE.yaw, SIDE.pitch)),
    b("비스듬히 보기", "비스듬히 보기", () => setView(f, TILT.yaw, TILT.pitch)),
  );
}

function exampleButtons(f: Frame): HTMLElement {
  return h(
    "div",
    { class: "btn-row", role: "group", "aria-label": "사건 고르기 (땅이 잰 시각, x, y)" },
    EXAMPLES.map(({ name, e }) =>
      h(
        "button",
        {
          type: "button",
          class: "btn",
          onclick: () => {
            f.opt.et = e.t;
            f.opt.ex = e.x;
            f.opt.ey = e.y;
            f.redraw();
          },
        },
        name,
      ),
    ),
  );
}

/** 끌어서 돌리기: 옆으로 끌면 돌리고, 위아래로 끌면 내려다보는 각도가 바뀐다 */
function enableRotate(f: Frame): void {
  // 세로 끌기는 페이지 스크롤에 남겨 둔다(손가락). 마우스는 두 방향 다 돌린다
  f.svg.style.touchAction = "pan-y";
  f.svg.style.cursor = "grab";
  let last: { x: number; y: number } | null = null;
  f.svg.addEventListener("pointerdown", (e) => {
    last = { x: e.clientX, y: e.clientY };
    f.svg.setPointerCapture(e.pointerId);
  });
  f.svg.addEventListener("pointermove", (e) => {
    if (!last) return;
    const dx = e.clientX - last.x;
    const dy = e.pointerType === "mouse" ? e.clientY - last.y : 0;
    last = { x: e.clientX, y: e.clientY };
    setView(f, Number(f.opt.yaw) + dx * 0.01, Number(f.opt.pitch) + dy * 0.01);
  });
  const end = () => (last = null);
  f.svg.addEventListener("pointerup", end);
  f.svg.addEventListener("pointercancel", end);
}

/** 키보드로 사건 옮기기 (FR-S-08) */
function enableKeys(f: Frame): void {
  f.svg.setAttribute("tabindex", "0");
  f.svg.addEventListener("keydown", (e) => {
    const step: Record<string, [string, number]> = {
      ArrowLeft: ["ex", -0.5],
      ArrowRight: ["ex", 0.5],
      ArrowUp: ["ey", 0.5],
      ArrowDown: ["ey", -0.5],
      PageUp: ["et", 0.5],
      PageDown: ["et", -0.5],
    };
    const d = step[e.key];
    if (!d) return;
    e.preventDefault();
    f.opt[d[0]] = Math.max(-R, Math.min(R, Number(f.opt[d[0]]) + d[1]));
    f.redraw();
  });
}
