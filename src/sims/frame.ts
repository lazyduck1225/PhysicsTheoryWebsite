// 시뮬레이터 틀 (R-5 FR-S, R-6 C-09~C-11). 순서: 제목 → 수식(값 대입) → 장면 → 숫자 → 조작 → 단순화한 점.
// 속도 슬라이더 + 프리셋(FR-S-04), c 이상 막기(FR-S-06), 땅/승객 전환(FR-S-10), 재생/정지/처음으로(FR-S-07), 키보드(FR-S-08).
import { h, reducedMotion, s } from "../ui/dom";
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
  redraw(): void;
  reset(): void;
}

export interface FrameOpts {
  title: string;
  W?: number;
  H?: number;
  speed?: { v0: number; min?: number; max?: number; presets?: boolean; label?: string };
  observer?: { ground: string; train: string };
  play?: { rate: number; tMax: number };
  formula?: (f: Frame) => string | null;
  legend?: ("ground" | "train" | "light")[];
  legendNames?: Partial<Record<"ground" | "train" | "light", string>>;
  simplified?: string[];
  opt?: Record<string, number | boolean | string>;
  draw: (f: Frame) => void;
  extra?: (f: Frame) => Node[];
}

/** 속도 표시: KTX처럼 아주 느리면 자릿수를 풀어 쓴다 (FR-S-05) */
export const vText = (v: number): string => (v > 0 && v < 1e-3 ? `${plain(v, 3)}c` : `${fix(v, 3)}c`);

export function makeFrame(o: FrameOpts): Frame {
  const W = o.W ?? 640;
  const H = o.H ?? 300;
  // 제목 끝의 "(SIM-n …)"은 문서용 번호라 화면에는 안 보이고 data-sim으로만 남긴다
  const code = o.title.match(/\s*\((SIM-\d)[^)]*\)$/);
  const title = code ? o.title.slice(0, code.index) : o.title;
  const svg = s("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": title });
  const readout = h("div", { class: "readout", "aria-live": "polite" });
  const formulaBox = h("div", {});
  let lastTex = "";
  let raf = 0;
  let last = 0;

  const f: Frame = {
    root: h("div", { class: "sim", "data-sim": code?.[1] }),
    svg,
    readout,
    v: o.speed?.v0 ?? 0.6,
    observer: "ground",
    t: 0,
    opt: { ...(o.opt ?? {}) },
    W,
    H,
    redraw() {
      svg.replaceChildren();
      o.draw(f);
      const tex = o.formula?.(f) ?? "";
      if (tex !== lastTex) {
        formulaBox.replaceChildren(tex ? mathEl(tex, { display: true }) : "");
        lastTex = tex;
      }
    },
    reset() {
      f.t = 0;
      f.redraw();
    },
  };

  const controls = h("div", { class: "controls" });

  if (o.speed) {
    const sp = o.speed;
    const min = sp.min ?? 0;
    const max = sp.max ?? 0.999;
    // 전역 속도 v (FR-S-14): 주소에 v가 있고 범위 안이면 그 값으로 시작한다
    const uv = urlV();
    if (uv !== null && uv >= min && uv <= max) f.v = uv;
    document.documentElement.classList.add("has-v");
    const label = h("span", {});
    const limit = h("div", { class: "limit", "aria-live": "polite" });
    const range = h("input", { type: "range", min, max, step: 0.001, value: f.v, "aria-label": sp.label ?? "속도 (빛 속도의 몇 배)" });
    const sync = () => {
      label.textContent = `${sp.label ?? "속도"} ${f.v === KTX ? `KTX 시속 300 km = ${vText(f.v)}` : vText(f.v)}`;
      limit.textContent = f.v >= 0.999 ? "여기가 끝입니다. 질량이 있는 물체는 빛의 속도에 닿을 수 없습니다." : "";
    };
    range.addEventListener("input", () => {
      f.v = Number(range.value);
      sync();
      f.redraw();
      setV(f.v, f);
    });
    onV(f, (v) => {
      if (v < min || v > max) return;
      f.v = v;
      range.value = String(v);
      sync();
      f.redraw();
    });
    controls.append(h("div", { class: "v-label" }, label), range, limit);
    if (sp.presets !== false) {
      controls.append(
        h(
          "div",
          { class: "btn-row", role: "group", "aria-label": "속도 프리셋" },
          PRESETS.filter(([, v]) => v >= min && v <= max).map(([name, v]) =>
            h(
              "button",
              {
                type: "button",
                class: "btn",
                onclick: () => {
                  f.v = v;
                  range.value = String(v);
                  sync();
                  f.redraw();
                  setV(v, f);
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
    const playBtn = h("button", { type: "button", class: "btn", "aria-label": "재생" }, "▶ 재생");
    const stepBtn = h("button", { type: "button", class: "btn" }, "한 걸음 ▸");
    const resetBtn = h("button", { type: "button", class: "btn", "aria-label": "처음으로" }, "⟲ 처음으로");
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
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
      playBtn.textContent = "❚❚ 멈춤";
      playBtn.setAttribute("aria-label", "멈춤");
      raf = requestAnimationFrame(loop);
    });
    stepBtn.addEventListener("click", () => {
      stop();
      f.t = Math.min(pl.tMax, f.t + pl.tMax / 20);
      f.redraw();
    });
    resetBtn.addEventListener("click", () => {
      stop();
      f.reset();
    });
    controls.append(h("div", { class: "btn-row" }, reducedMotion() ? null : playBtn, stepBtn, resetBtn));
  }

  const legend = o.legend?.length
    ? h(
        "div",
        { class: "legend" },
        o.legend.map((k) => h("span", { class: k }, o.legendNames?.[k] ?? { ground: "땅", train: "기차", light: "빛 (점선)" }[k])),
      )
    : null;

  const parts: (Node | null)[] = [
    h("div", { class: "sim-title" }, title),
    formulaBox,
    // 좁은 화면에서는 그림이 너무 작아지지 않게 최소 폭을 두고 옆으로 밀어 보게 한다 (NFR-R-01, B7-1)
    // 어두운 무대 (R-6 C-09): 장면 → 범례 → 판독기 → 조작 줄
    h(
      "div",
      { class: "stage" },
      h("div", { class: "scene" }, svg),
      h("p", { class: "scene-hint" }, "그림을 옆으로 밀어 볼 수 있습니다."),
      legend,
      readout,
      controls,
    ),
    ...(o.extra?.(f) ?? []),
    o.simplified?.length
      ? h("details", {}, h("summary", {}, "단순화한 점"), h("ul", { class: "simplified" }, o.simplified.map((t) => h("li", {}, t))))
      : null,
  ];
  f.root.append(...parts.filter((n): n is Node => !!n));
  f.redraw();
  return f;
}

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
  o: { min: number; max: number; step: number; text: (x: number) => string; aria: string; onChange?: () => void },
): HTMLElement {
  const out = h("span", {}, o.text(Number(f.opt[key])));
  const r = h("input", { type: "range", min: o.min, max: o.max, step: o.step, value: Number(f.opt[key]), "aria-label": o.aria });
  r.addEventListener("input", () => {
    f.opt[key] = Number(r.value);
    out.textContent = o.text(Number(f.opt[key]));
    o.onChange?.();
    f.redraw();
  });
  return h("div", { class: "controls" }, h("div", { class: "v-label" }, out), r);
}

/** SVG 글자 */
export const label = (x: number, y: number, text: string, cls = "", anchor = "start"): SVGTextElement =>
  s("text", { x, y, class: cls, "text-anchor": anchor }, text);

/** SVG 선 */
export const line = (x1: number, y1: number, x2: number, y2: number, cls: string, width = 2): SVGLineElement =>
  s("line", { x1, y1, x2, y2, class: cls, "stroke-width": width });
