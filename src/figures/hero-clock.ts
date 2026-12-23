// 홈 체험 무대 (R-5 FR-X-11, R-6 C-30, R-4 FIG-05). 움직이는 빛시계 하나를 열자마자 보여 준다.
// 기차 안에서 재면 빛은 위로 8칸, 땅에서 재면 기차가 옆으로 8γv칸 가는 동안 빛은 비스듬히 8γ칸.
// 숫자는 src/physics/의 gamma(v)에서 나온다. 화면 시간은 땅의 시간에 비례한다(이징 없음, DS-44).
// 판독기(R-4 FIG-05 0.10, R-5 FR-X-11 0.20): 빛이 거울 사이를 한 번 건너는 것(8칸)을 시계의 1초로 친다.
// 땅의 시계 초 = 땅의 시간 ÷ 8, 기차의 시계 초 = 땅의 시계 초 ÷ γ. 재생하는 동안 쌓이고 속도를 바꾸면 0부터.
import { gamma } from "../physics/special-relativity";
import { h, NARROW, reducedMotion, s } from "../ui/dom";
import { getV, onV, setV, V_MAX } from "../ui/speed";

const UNITS = 8; // 기차 안에서 빛이 가는 길 (칸)
const RATE = 5; // 땅의 시간으로 1초에 5칸
const HOLD = 1.2; // 한 번 끝나고 멈춰 있는 시간(초)

export function heroClock(): HTMLElement {
  const mq = window.matchMedia?.(NARROW);
  let narrow = false;
  const svg = s("svg", { role: "img", "aria-label": "움직이는 빛시계" });
  const vals = { ground: h("b", {}), train: h("b", {}), ratio: h("b", {}) };
  const readout = h(
    "dl",
    { class: "hero-readout" }, // 매 장면 바뀌는 숫자라 aria-live를 달지 않는다
    h("div", {}, h("dt", {}, "땅의 시계"), h("dd", {}, vals.ground, h("span", {}, "초"))),
    h("div", {}, h("dt", {}, "기차의 시계"), h("dd", {}, vals.train, h("span", {}, "초"))),
    h("div", {}, h("dt", {}, "γ (두 시계의 비)"), h("dd", {}, vals.ratio)),
  );
  const vText = h("span", { class: "hero-v" });
  const range = h("input", { type: "range", min: 0, max: V_MAX, step: 0.01, value: getV(), "aria-label": "기차 속도 (빛 속도의 몇 배)" });
  const still = reducedMotion();
  const pauseBtn = h("button", { type: "button", class: "icon-btn", "aria-label": "멈춤", "aria-pressed": "false", hidden: still });

  document.documentElement.classList.add("has-v");
  let v = getV();
  let t = still ? Infinity : 0; // 땅의 시간 (칸)
  let run = 0; // 판독기용으로 쌓인 땅의 시간 (칸). 장면이 처음으로 돌아가도 계속 쌓인다
  let playing = !still;
  let raf = 0;
  let last = 0;
  const self = {};

  const icon = (paused: boolean) =>
    s(
      "svg",
      { viewBox: "0 0 20 20", width: 20, height: 20, "aria-hidden": "true" },
      s("path", { d: paused ? "M6 4l10 6-10 6z" : "M7 4v12M13 4v12", class: "icon-line" }),
    );

  function draw(): void {
    const g = gamma(v);
    const T = UNITS * g; // 땅에서 잰 시간 = 빛의 비스듬한 길
    const side = T * v; // 기차가 옆으로 간 거리
    const k = Math.min(24, (narrow ? 216 : 360) / Math.max(1, side)); // 한 칸의 픽셀. 비스듬한 길이 무대에 들어오게 같은 배율로 줄인다
    const bottom = 250;
    const top = bottom - UNITS * k;
    const gx = narrow ? 40 : 56; // 땅의 시계
    const x0 = narrow ? 104 : 150; // 기차 시계 출발
    const tt = Math.min(t, T);
    const p = tt / T;
    const tx = x0 + side * k * p;
    svg.replaceChildren(
      // 땅의 시계: 빛이 위아래로 오간다 (땅의 시간 tt)
      clock(gx, top, bottom, "ground"),
      s("circle", { cx: gx, cy: bottom - bounce(tt) * (bottom - top), r: 5, class: "fill-light" }),
      text(gx, bottom + 22, "땅의 시계", "small", "middle"),
      // 기차 시계의 빛이 지나간 길 (땅에서 본 모습): 비스듬한 점선
      s("line", { x1: x0, y1: bottom, x2: x0 + side * k, y2: top, class: "stroke-light ghost", "stroke-width": 1.5 }),
      s("line", { x1: x0, y1: bottom, x2: tx, y2: bottom - (bottom - top) * p, class: "stroke-light", "stroke-width": 2 }),
      // 옆으로 간 거리
      s("line", { x1: x0, y1: bottom + 8, x2: x0 + side * k, y2: bottom + 8, class: "stroke-train ghost", "stroke-width": 1 }),
      clock(tx, top, bottom, "train"),
      s("circle", { cx: tx, cy: bottom - (bottom - top) * p, r: 5, class: "fill-light" }),
      text(tx, top - 12, "기차의 시계", "small", "middle"),
      text(x0 + (side * k) / 2, bottom + 26, `옆으로 ${fix(side, 2)}칸`, "small", "middle"),
    );
    // 멈춘 그림(줄이기 설정)은 한 번 왕복 끝 장면: 땅 γ초, 기차 1초
    const sec = clockSeconds(still && !playing ? T : run, v);
    vals.ground.textContent = fix(sec.ground, 1);
    vals.train.textContent = fix(sec.train, 1);
    vals.ratio.textContent = fix(g, 2);
    vText.textContent = `v = ${v.toFixed(2)}c`;
  }

  function loop(now: number): void {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    const T = UNITS * gamma(v);
    t += dt * RATE;
    run += dt * RATE;
    if (t > T + HOLD * RATE) t = 0;
    draw();
    raf = requestAnimationFrame(loop);
  }

  function setPlaying(on: boolean): void {
    playing = on;
    pauseBtn.replaceChildren(icon(!on));
    pauseBtn.setAttribute("aria-label", on ? "멈춤" : "재생");
    pauseBtn.setAttribute("aria-pressed", String(!on));
    cancelAnimationFrame(raf);
    if (on) {
      last = 0;
      raf = requestAnimationFrame(loop);
    }
  }

  pauseBtn.addEventListener("click", () => setPlaying(!playing));
  range.addEventListener("input", () => {
    v = Number(range.value);
    run = 0;
    if (!playing) t = Infinity;
    draw();
    setV(v, self);
  });
  onV(self, (nv) => {
    v = nv;
    run = 0;
    range.value = String(nv);
    draw();
  });

  // 좁은 화면은 폭 340으로 따로 그린다 (R-6 C-09 0.30)
  const size = () => {
    narrow = mq?.matches ?? false;
    svg.setAttribute("viewBox", narrow ? "0 0 340 290" : "0 0 560 300");
    draw();
  };
  mq?.addEventListener("change", size);
  pauseBtn.replaceChildren(icon(false));
  size();
  if (playing) setPlaying(true);

  return h(
    "figure",
    { class: "hero-stage stage" },
    // 도장 하나 (R-6 C-32): 행동을 권하는 짧은 말
    h("span", { class: "stamp" }, "속도를 바꿔 보세요"),
    h("figcaption", { class: "hero-stage-head" }, h("span", {}, "직접 보기 · 움직이는 빛시계"), pauseBtn),
    svg,
    readout,
    h("div", { class: "hero-control" }, vText, range),
  );
}

/** 판독기 초 (R-4 FIG-05 0.10): 빛이 한 번 건너는 길(8칸)을 시계의 1초로 친다. groundUnits는 땅의 시간(칸) */
export function clockSeconds(groundUnits: number, v: number): { ground: number; train: number } {
  const ground = groundUnits / UNITS;
  return { ground, train: ground / gamma(v) };
}

/** 빛이 위아래로 오가는 높이 (0~1), 시간 τ(칸)에서 */
function bounce(tau: number): number {
  const q = (tau / UNITS) % 2;
  return q < 1 ? q : 2 - q;
}

function clock(x: number, top: number, bottom: number, who: "ground" | "train"): SVGGElement {
  const cls = who === "ground" ? "stroke-ground" : "stroke-train";
  return s(
    "g",
    {},
    s("line", { x1: x - 16, y1: top, x2: x + 16, y2: top, class: cls, "stroke-width": 3 }),
    s("line", { x1: x - 16, y1: bottom, x2: x + 16, y2: bottom, class: cls, "stroke-width": 3 }),
  );
}

const fix = (n: number, d: number): string => n.toFixed(d);
const text = (x: number, y: number, str: string, cls: string, anchor: string): SVGTextElement => s("text", { x, y, class: cls, "text-anchor": anchor }, str);
