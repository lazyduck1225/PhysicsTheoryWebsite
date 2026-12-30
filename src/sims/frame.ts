// 시뮬레이터 틀 (R-5 FR-S, R-6 C-09~C-11). 순서: 제목 → 수식(값 대입) → 장면 → 숫자 → 조작 → 단순화한 점.
// 속도 슬라이더 + 프리셋(FR-S-04), c 이상 막기(FR-S-06), 땅/승객 전환(FR-S-10), 재생/정지/처음으로(FR-S-07), 키보드(FR-S-08).
import { h, NARROW, reducedMotion, s } from "../ui/dom";
import { mathEl } from "../ui/math";
import { fix, plain } from "../ui/num";
import { onV, setV, urlV } from "../ui/speed";

export const C_KMH = 299792.458 * 3600;
export const KTX = 300 / C_KMH;
// 프리셋 4개 (R-5 FR-S-04 0.20): 일상 속도 · 본문 예시 둘 · 빛 가까이
const PRESETS: [string, number][] = [
  ["KTX", KTX],
  ["0.6c", 0.6],
  ["0.8c", 0.8],
  ["0.99c", 0.99],
];

export type Observer = "ground" | "train";

export interface Frame {
  root: HTMLElement;
  svg: SVGSVGElement;
  readout: HTMLElement;
  v: number;
  observer: Observer;
  /** 장면 시각 (재생하면 늘어난다) */
  t: number;
  /** 시뮬레이터가 쓰는 자유 상태 */
  opt: Record<string, number | boolean | string>;
  W: number;
  H: number;
  /** 좁은 화면용 장면인가 (R-6 C-09). W·H도 좁은 값으로 바뀐다 */
  compact: boolean;
  redraw(): void;
  /** 이 장면의 시작 시각으로 돌아간다 */
  reset(): void;
  /** 속도·시각을 바깥(장면 끌기)에서 바꾼다. 범위를 벗어나면 끝값 */
  toV(v: number): void;
  toT(t: number): void;
}

/** 장면에서 직접 잡는 손잡이 (R-5 FR-S-16). 같은 값을 막대·단추로도 바꿀 수 있어야 한다 */
export interface Grab {
  /** 손잡이 중심 (장면 좌표) */
  at: (f: Frame) => [number, number];
  /** 손잡이를 (x, y)로 끌었을 때 */
  to: (f: Frame, x: number, y: number) => void;
  /** 끄는 방향 (기본 옆으로). 고리 양쪽 화살촉이 이 방향을 가리킨다 */
  axis?: "x" | "y";
  /** 장면 아래 한 줄 안내 */
  hint: string;
}

export interface FrameOpts {
  title: string;
  W?: number;
  H?: number;
  /** 좁은 화면(40rem 아래)의 장면 크기. 글씨가 12px 아래로 줄지 않게 폭은 340이 기본 (R-6 C-09) */
  compact: { W?: number; H: number };
  grab?: Grab;
  /** 장면 바로 아래 설명 한 줄 */
  note?: string;
  speed?: { v0: number; min?: number; max?: number; presets?: boolean; label?: string };
  /** start: 처음 고른 기준. 없으면 땅 */
  observer?: { ground: string; train: string; start?: Observer };
  /** start: 처음 보이는 시각. 멈춘 상태에서도 속도를 바꾸면 그림이 달라지는 시각을 고른다 (FR-S-15) */
  play?: { rate: number; tMax: number; start?: number };
  formula?: (f: Frame) => string | null;
  legend?: ("ground" | "train" | "light")[];
  legendNames?: Partial<Record<"ground" | "train" | "light", string>>;
  simplified?: string[];
  /** 장 맨 위 장면 (R-5 FR-C-07, R-6 C-50): 무대만 남기고, 속도는 다른 시뮬레이터와 따로 움직인다. who = 막대 이름 */
  lead?: { ask: string; who: string };
  opt?: Record<string, number | boolean | string>;
  draw: (f: Frame) => void;
  extra?: (f: Frame) => Node[];
}

/** 속도 표시: KTX처럼 아주 느리면 자릿수를 풀어 쓴다 (FR-S-05) */
export const vText = (v: number): string => (v > 0 && v < 1e-3 ? `${plain(v, 3)}c` : `${fix(v, 3)}c`);

export function makeFrame(o: FrameOpts): Frame {
  const start = o.play?.start ?? 0;
  const narrow = window.matchMedia?.(NARROW);
  // 제목 끝의 "(SIM-n …)"은 문서용 번호라 화면에는 안 보이고 data-sim으로만 남긴다
  const code = o.title.match(/\s*\((SIM-\d)[^)]*\)$/);
  const title = code ? o.title.slice(0, code.index) : o.title;
  const svg = s("svg", { role: "img", "aria-label": title });
  const readout = h("div", { class: "readout", "aria-live": "polite" });
  const formulaBox = h("div", {});
  let lastTex = "";
  let raf = 0;
  let last = 0;
  let tween = 0; // 프리셋으로 미끄러지는 중

  const f: Frame = {
    root: h("div", { class: "sim", "data-sim": code?.[1] }),
    svg,
    readout,
    v: o.speed?.v0 ?? 0.6,
    observer: o.observer?.start ?? "ground",
    t: start,
    opt: { ...(o.opt ?? {}) },
    W: 640,
    H: 300,
    compact: false,
    redraw() {
      svg.replaceChildren();
      o.draw(f);
      if (o.grab) {
        const [cx, cy] = o.grab.at(f);
        svg.append(
          s("circle", { cx, cy, r: 16, class: "grab-ring" }),
          s("path", { d: "M-21,-4 L-26,0 L-21,4 M21,-4 L26,0 L21,4", transform: `translate(${cx} ${cy})${o.grab.axis === "y" ? " rotate(90)" : ""}`, class: "grab-ring" }),
        );
      }
      const tex = o.formula?.(f) ?? "";
      if (tex !== lastTex) {
        formulaBox.replaceChildren(tex ? mathEl(tex, { display: true }) : "");
        lastTex = tex;
      }
    },
    reset() {
      f.t = start;
      f.redraw();
    },
    toV(v) {
      cancelAnimationFrame(tween);
      applyV(v, true);
    },
    toT(t) {
      stop();
      f.t = Math.max(0, Math.min(o.play?.tMax ?? 0, t));
      f.redraw();
    },
  };
  let applyV = (_v: number, _share: boolean): void => {};
  let stop = (): void => {};

  // 좁은 화면은 장면을 따로 그린다 (R-6 C-09): 줄이거나 옆으로 밀지 않는다
  const size = () => {
    f.compact = narrow?.matches ?? false;
    f.W = f.compact ? (o.compact.W ?? 340) : (o.W ?? 640);
    f.H = f.compact ? o.compact.H : (o.H ?? 300);
    svg.setAttribute("viewBox", `0 0 ${f.W} ${f.H}`);
    svg.style.setProperty("--ar", String(f.W / f.H));
  };
  size();
  narrow?.addEventListener("change", () => {
    size();
    f.redraw();
  });

  const controls = h("div", { class: "controls" });

  if (o.speed) {
    const sp = o.speed;
    const min = sp.min ?? 0;
    const max = sp.max ?? 0.999;
    // 전역 속도 v (FR-S-14): 주소에 v가 있고 범위 안이면 그 값으로 시작한다
    const uv = o.lead ? null : urlV();
    if (uv !== null && uv >= min && uv <= max) f.v = uv;
    if (!o.lead) document.documentElement.classList.add("has-v");
    const label = h("span", {});
    const limit = h("div", { class: "limit", "aria-live": "polite" });
    const range = h("input", { type: "range", min, max, step: 0.001, value: f.v, "aria-label": sp.label ?? (o.lead ? `${o.lead.who} (빛 속도의 몇 배)` : "속도 (빛 속도의 몇 배)") });
    const sync = () => {
      label.textContent = o.lead ? `${o.lead.who}: 빛의 ${Math.round(f.v * 100)}%` : `${sp.label ?? "속도"} ${f.v === KTX ? `KTX 시속 300 km = ${vText(f.v)}` : vText(f.v)}`;
      limit.textContent = f.v >= 0.999 ? "여기가 끝입니다. 질량이 있는 물체는 빛의 속도에 닿을 수 없습니다." : "";
    };
    applyV = (v, share) => {
      f.v = Math.max(min, Math.min(max, v));
      range.value = String(f.v);
      sync();
      f.redraw();
      if (share && !o.lead) setV(f.v, f);
    };
    range.addEventListener("input", () => {
      cancelAnimationFrame(tween);
      applyV(Number(range.value), true);
    });
    if (!o.lead) {
      onV(f, (v) => {
        if (v >= min && v <= max) applyV(v, false);
      });
    }
    // 프리셋은 그 속도까지 짧게 미끄러진다: 무엇이 늘고 줄었는지 눈이 따라간다 (DS-44). 키보드로 누르면 바로 바뀐다
    const glide = (to: number) => {
      cancelAnimationFrame(tween);
      const from = f.v;
      const t0 = performance.now();
      const step = (now: number) => {
        const p = Math.min(1, (now - t0) / 320);
        if (p >= 1) return applyV(to, true);
        applyV(from + (to - from) * (1 - (1 - p) ** 3), false);
        tween = requestAnimationFrame(step);
      };
      tween = requestAnimationFrame(step);
    };
    controls.append(h("div", { class: "v-block" }, h("div", { class: "v-label" }, label), range, rangeEnds(...((o.lead ? [`${Math.round(min * 100)}%`, `${Math.round(max * 100)}%`] : [cText(min), cText(max)]) as [string, string])), limit));
    if (sp.presets !== false && !o.lead) {
      controls.append(
        h(
          "div",
          { class: "btn-row presets", role: "group", "aria-label": "속도 프리셋" },
          PRESETS.filter(([, v]) => v >= min && v <= max).map(([name, v]) =>
            h(
              "button",
              {
                type: "button",
                class: "btn",
                onclick: (e: Event) => {
                  if (reducedMotion() || (e as MouseEvent).detail === 0) applyV(v, true);
                  else glide(v);
                },
              },
              name,
            ),
          ),
        ),
      );
    }
    sync();
  }

  if (o.observer) {
    const btns = (["ground", "train"] as Observer[]).map((who) => {
      const b = h("button", { type: "button", class: "seg-btn", "aria-pressed": String(who === f.observer) }, `${o.observer![who]} 기준`);
      b.addEventListener("click", () => {
        f.observer = who;
        btns.forEach((x, k) => x.setAttribute("aria-pressed", String((k === 0 ? "ground" : "train") === who)));
        f.reset();
      });
      return b;
    });
    // 관찰자 토글은 세그먼트 (R-6 C-11)
    controls.append(h("div", { class: "seg", role: "group", "aria-label": "누구 기준으로 볼까요" }, btns));
  }

  if (o.play) {
    const pl = o.play;
    const playBtn = h("button", { type: "button", class: "btn primary", "aria-label": "재생" }, "▶ 재생");
    const stepBtn = h("button", { type: "button", class: "btn" }, "한 걸음 ▸");
    const resetBtn = h("button", { type: "button", class: "btn", "aria-label": "처음으로" }, "⟲ 처음으로");
    stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      readout.setAttribute("aria-live", "polite");
      playBtn.textContent = "▶ 재생";
      playBtn.setAttribute("aria-label", "재생");
    };
    const loop = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      f.t = Math.min(pl.tMax, f.t + dt * pl.rate);
      f.redraw();
      if (f.t >= pl.tMax) return stop();
      raf = requestAnimationFrame(loop);
    };
    playBtn.addEventListener("click", () => {
      if (raf) return stop();
      if (f.t >= pl.tMax) f.t = 0;
      last = 0;
      readout.setAttribute("aria-live", "off"); // 매 장면 바뀌는 숫자를 화면 읽기 프로그램이 다 읽지 않게
      playBtn.textContent = "❚❚ 멈춤";
      playBtn.setAttribute("aria-label", "멈춤");
      raf = requestAnimationFrame(loop);
    });
    stepBtn.addEventListener("click", () => {
      stop();
      f.t = f.t >= pl.tMax ? 0 : Math.min(pl.tMax, f.t + pl.tMax / 20);
      f.redraw();
    });
    resetBtn.addEventListener("click", () => {
      stop();
      f.t = 0;
      f.redraw();
    });
    controls.append(h("div", { class: "btn-row" }, reducedMotion() ? null : playBtn, o.lead && !reducedMotion() ? null : stepBtn, resetBtn));
  }

  const legend = o.legend?.length
    ? h(
        "div",
        { class: "legend" },
        o.legend.map((k) => h("span", { class: k }, o.legendNames?.[k] ?? { ground: "땅", train: "기차", light: "빛 (점선)" }[k])),
      )
    : null;

  if (o.lead) {
    f.root.classList.add("lead");
    f.root.append(
      h("div", { class: "stage" }, h("p", { class: "lead-say" }, title), h("div", { class: "scene" }, svg), o.grab ? h("p", { class: "scene-hint" }, o.grab.hint) : null, controls, h("p", { class: "lead-ask" }, o.lead.ask)),
    );
    if (o.grab) enableGrab(f, o.grab);
    f.redraw();
    return f;
  }

  const parts: (Node | null)[] = [
    h("div", { class: "sim-head" }, h("div", { class: "sim-title" }, title), formulaBox),
    // 어두운 무대 (R-6 C-09): 장면 → 안내 → 범례 → 조작 줄 → 이 시뮬레이터만의 조작 → 판독기. 막대가 그림 바로 밑에 있어야 둘을 같이 본다
    h(
      "div",
      { class: "stage" },
      h("div", { class: "scene" }, svg),
      o.grab ? h("p", { class: "scene-hint" }, o.grab.hint) : null,
      o.note ? h("p", { class: "scene-note" }, o.note) : null,
      legend,
      controls,
      // 이 시뮬레이터만의 조작도 무대 안 (R-6 C-09 0.38)
      ...(o.extra?.(f) ?? []),
      readout,
    ),
    o.simplified?.length
      ? h("details", {}, h("summary", {}, "단순화한 점"), h("ul", { class: "simplified" }, o.simplified.map((t) => h("li", {}, t))))
      : null,
  ];
  f.root.append(...parts.filter((n): n is Node => !!n));
  if (o.grab) enableGrab(f, o.grab);
  f.redraw();
  return f;
}

/** 장면 좌표로 바꾼 포인터 자리 */
export function scenePoint(f: Frame, e: { clientX: number; clientY: number }): [number, number] {
  const r = f.svg.getBoundingClientRect();
  return [((e.clientX - r.left) / r.width) * f.W, ((e.clientY - r.top) / r.height) * f.H];
}

/** 손잡이 끌기: 잡은 자리의 어긋남을 지켜서 튀지 않고, 위아래 끌기는 페이지 스크롤에 남긴다 */
function enableGrab(f: Frame, g: Grab): void {
  const REACH = 34;
  let off: [number, number] | null = null;
  f.svg.style.touchAction = "pan-y";
  // 빠르게 두 번 누르면 장면 글자가 선택되고, 그 뒤의 끌기를 브라우저가 가로챈다
  f.svg.style.userSelect = "none";
  f.svg.style.setProperty("-webkit-user-select", "none");
  const near = (e: { clientX: number; clientY: number }) => {
    const [x, y] = scenePoint(f, e);
    const [ax, ay] = g.at(f);
    return Math.hypot(x - ax, y - ay) <= REACH ? ([ax - x, ay - y] as [number, number]) : null;
  };
  // 위아래로 끄는 손잡이는 손잡이를 잡은 손짓만 페이지 스크롤에서 뺀다
  if (g.axis === "y") {
    f.svg.addEventListener("touchstart", (e) => { if (near(e.touches[0])) e.preventDefault(); }, { passive: false });
  }
  f.svg.addEventListener("pointerdown", (e) => {
    if (!e.isPrimary) return;
    off = near(e);
    if (!off) return;
    f.svg.setPointerCapture(e.pointerId);
    f.svg.classList.add("grabbing");
  });
  f.svg.addEventListener("pointermove", (e) => {
    if (!off) {
      f.svg.classList.toggle("can-grab", e.pointerType === "mouse" && !!near(e));
      return;
    }
    const [x, y] = scenePoint(f, e);
    g.to(f, x + off[0], y + off[1]);
  });
  const end = () => {
    off = null;
    f.svg.classList.remove("grabbing");
  };
  f.svg.addEventListener("pointerup", end);
  f.svg.addEventListener("pointercancel", end);
}

/** 막대 양 끝의 최솟값·최댓값 (R-6 C-10 0.41). 화면 읽기 프로그램은 막대에서 바로 읽으므로 숨긴다 */
export const rangeEnds = (min: string, max: string): HTMLElement => h("div", { class: "range-ends", "aria-hidden": "true" }, h("span", {}, min), h("span", {}, max));

/** 끝값 표기: 0c, 0.95c, 0.999c */
const cText = (v: number): string => `${Number(v.toFixed(3))}c`;

/** 읽기 칸 하나: "이름 값" */
export const cell = (name: string, value: string): HTMLElement => h("span", {}, `${name} `, h("b", {}, value));

/** 토글 버튼 (aria-pressed) */
export function toggle(label: string, f: Frame, key: string, onChange?: () => void): HTMLButtonElement {
  const b = h("button", { type: "button", class: "btn", "aria-pressed": String(!!f.opt[key]) }, label);
  b.addEventListener("click", () => {
    f.opt[key] = !f.opt[key];
    b.setAttribute("aria-pressed", String(!!f.opt[key]));
    onChange?.();
    f.redraw();
  });
  return b;
}

/** 시뮬레이터 안의 두 번째 슬라이더 (거리, 공의 속도 등). f.opt[key]를 바꾸고 다시 그린다 */
export function slider(
  f: Frame,
  key: string,
  o: { min: number; max: number; step: number; text: (x: number) => string; /** 막대 양 끝에 적는 값 (R-6 C-10) */ end: (x: number) => string; aria: string; onChange?: () => void },
): HTMLElement {
  const out = h("span", {}, o.text(Number(f.opt[key])));
  const r = h("input", { type: "range", min: o.min, max: o.max, step: o.step, value: Number(f.opt[key]), "aria-label": o.aria });
  r.addEventListener("input", () => {
    f.opt[key] = Number(r.value);
    out.textContent = o.text(Number(f.opt[key]));
    o.onChange?.();
    f.redraw();
  });
  return h("div", { class: "controls" }, h("div", { class: "v-block" }, h("div", { class: "v-label" }, out), r, rangeEnds(o.end(o.min), o.end(o.max))));
}

/** SVG 글자 */
export const label = (x: number, y: number, text: string, cls = "", anchor = "start"): SVGTextElement =>
  s("text", { x, y, class: cls, "text-anchor": anchor }, text);

/** 글자 폭 어림 (px): 한글·기호는 넓고 숫자·로마자는 좁다 */
const textWidth = (text: string, size: number): number => [...text].reduce((w, c) => w + (c.charCodeAt(0) > 0x2000 ? 0.92 : c === " " ? 0.28 : 0.6), 0) * size;

/** 장면 밖으로 나가지 않게 자리를 당긴 글자 */
export function put(f: Frame, x: number, y: number, text: string, cls = "small", anchor: "start" | "middle" | "end" = "middle"): SVGTextElement {
  const w = textWidth(text, cls.includes("small") ? 12.5 : 14);
  const left = anchor === "middle" ? w / 2 : anchor === "end" ? w : 0;
  const lo = 6 + left;
  const hi = f.W - 6 - (w - left);
  return label(Math.max(lo, Math.min(hi, x)), y, text, cls, anchor);
}

/** SVG 선 */
export const line = (x1: number, y1: number, x2: number, y2: number, cls: string, width = 2): SVGLineElement =>
  s("line", { x1, y1, x2, y2, class: cls, "stroke-width": width });
