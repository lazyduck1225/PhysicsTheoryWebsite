// 비교 그림 5개 (1장 섹션 1·2·3, 2장 섹션 1, 4장 섹션 2). SIM 번호 없이 한 섹션의 실험 하나만 보여 주는 작은 그림이다.
// 1·2장 그림은 일상 속도라 상대론 효과가 보이지 않는다 (그림이 다루는 것도 그 점). 4장 그림만 γ를 쓴다 (src/physics).
import { contract, gamma } from "../physics/special-relativity";
import { h, s } from "../ui/dom";
import { fix } from "../ui/num";
import { cell, type Frame, label, line, makeFrame, put, slider, toggle } from "./frame";
import { trainNow, trainPath } from "./strobe";

/** 비교 그림 이름에 맞는 그림. 모르는 이름이면 null */
export function compare(spec: string): HTMLElement | null {
  if (spec.includes("두 자로 잰 컵의 자리")) return cupRulers();
  if (spec.includes("돌이 떨어지는 길")) return stoneDrop();
  if (spec.includes("공 던지기")) return ballToss();
  if (spec.includes("두 도시의 시계")) return twoCities();
  if (spec.includes("기차 바퀴")) return wheels();
  return null;
}

const kmh = (u: number) => (u === 0 ? "기차 멈춤" : `기차 시속 ${u} km`);

/** 기차 옆모습 (창문 하나) */
function train(f: Frame, x: number, y: number, w: number, hgt = 44): void {
  f.svg.append(
    trainNow(x, x + w, y, y + hgt, [{ x: x + w / 2 - 14, y: y + 8, w: 28, h: 16 }]),
  );
}

// 1장 섹션 1 (R-4 SR-S-52): 같은 컵의 자리를 승객의 자와 승강장의 자로 잰다. 0을 어디 두느냐만 다르다.
// 일상 속도(초속 10 m)라 상대론 효과는 없다. 숫자는 그냥 더하기(50 + 이동 거리 + 2)로 충분하다.
function cupRulers(): HTMLElement {
  const SEAT0 = 50; // 처음 승객 자리 (승강장 0에서 m)
  const CUP = 2; // 승객 자리에서 컵까지 (m)
  const RUN = 3; // 재생 한 번 = 3초
  const SPEED = 10; // 출발하면 초속 10 m
  return makeFrame({
    title: "두 자로 잰 컵의 자리: 승객의 자와 승강장의 자",
    W: 640,
    H: 250,
    compact: { H: 250 },
    play: { rate: 0.5, tMax: 1 },
    opt: { go: false },
    draw: (f) => {
      const [PX, X0] = f.compact ? [3.3, 20] : [6.5, 30]; // 1 m의 크기, 승강장 0의 자리
      const X = (m: number) => X0 + m * PX;
      const go = !!f.opt.go;
      const sec = f.t * RUN;
      const seat = SEAT0 + (go ? SPEED * sec : 0);
      const cupGround = seat + CUP;
      // 기차와 승객의 자 (기차에 붙어 같이 간다)
      const ty = 60;
      f.svg.append(s("path", { d: trainPath(X(seat - 12), X(seat + 14), ty, ty + 50), class: "fill-train", opacity: 0.25 }));
      f.svg.append(line(X(seat - 10), ty + 70, X(seat + 12), ty + 70, "stroke-train", 2));
      for (let m = -10; m <= 12; m += 2) {
        f.svg.append(line(X(seat + m), ty + 64, X(seat + m), ty + 76, "stroke-train", 2));
        if (m % 10 === 0 || m === CUP) f.svg.append(label(X(seat + m) + (f.compact ? (m === CUP ? 4 : m === 0 ? -4 : 0) : 0), ty + 92, `${m}`, "small", "middle"));
      }
      f.svg.append(
        put(f, X(seat - 12), ty - 12, "승객의 자 (0 = 승객 자리)", "small", "start"),
        s("circle", { cx: X(seat), cy: ty + 32, r: 9, class: "fill-muted" }),
        s("rect", { x: X(cupGround) - 6, y: ty + 26, width: 12, height: 16, rx: 2, class: "fill-accent" }),
      );
      // 승강장과 승강장의 자 (땅에 붙어 있다)
      const gy = 200;
      f.svg.append(line(4, gy, f.W - 4, gy, "stroke-ground", 3));
      for (let m = 0; m <= 90; m += 10) {
        f.svg.append(line(X(m), gy - 8, X(m), gy + 8, "stroke-ground", 2), label(X(m), gy + 26, `${m}`, "small", "middle"));
      }
      f.svg.append(
        label(X0 + 16, gy - 18, "승강장의 자 (0 = 서 있는 사람 발밑)", "small"),
        s("rect", { x: X0 - 6, y: gy - 44, width: 12, height: 34, rx: 4, class: "fill-ground" }),
        line(X(cupGround), ty + 44, X(cupGround), gy, "stroke-line", 1),
      );
      f.readout.replaceChildren(
        cell("시간", `${fix(sec, 1)}초`),
        cell("승객이 잰 컵 자리", `앞으로 ${CUP} m`),
        cell("승강장에서 잰 컵 자리", `앞으로 ${fix(cupGround, 0)} m`),
      );
    },
    extra: (f) => [
      h("div", { class: "btn-row" }, toggle("기차 출발 (초속 10 m)", f, "go", () => (f.t = 0))),
      h("p", { class: "muted" }, "두 숫자는 둘 다 맞습니다. 0을 어디에 두었는지만 다릅니다."),
    ],
  }).root;
}

// 1장 섹션 1: 같은 돌의 길을 승객과 땅이 따로 잰다.
function stoneDrop(): HTMLElement {
  const FALL = 92; // 떨어지는 높이 (px)
  return makeFrame({
    title: "돌이 떨어지는 길: 승객이 잰 길과 땅에서 잰 길",
    W: 640,
    H: 360,
    compact: { H: 360 },
    play: { rate: 0.6, tMax: 1, start: 1 },
    opt: { u: 200 },
    draw: (f) => {
      const u = Number(f.opt.u);
      const [x0, w] = f.compact ? [14, 110] : [70, 150]; // 기차 자리와 길이
      const D = (u / 300) * (f.compact ? 200 : 330); // 떨어지는 동안 기차가 가는 거리 (px, 보기용)
      const panels: { top: number; who: string; ground: boolean }[] = [
        { top: 0, who: "승객이 잰 길", ground: false },
        { top: 180, who: "땅에 선 사람이 잰 길", ground: true },
      ];
      for (const p of panels) {
        const y0 = p.top + 58;
        const floor = y0 + FALL + 18;
        f.svg.append(label(12, p.top + 16, p.who, "small"), line(0, floor, f.W, floor, "stroke-ink", 2));
        // 땅의 기둥: 승객 기준이면 뒤로 흘러간다
        const drift = p.ground ? 0 : -D * f.t;
        for (let k = -2; k < 12; k++) {
          const x = (((k * 80 + drift) % 960) + 960) % 960 - 80;
          f.svg.append(line(x, floor, x, floor - 26, "stroke-ground", 3));
        }
        const trainX = p.ground ? x0 + D * f.t : x0;
        train(f, trainX, y0 - 30, w);
        // 돌의 자취: 같은 시간 간격으로 찍은 점
        const pos = (t: number) => ({ x: x0 + w / 2 + (p.ground ? D * t : 0), y: y0 + FALL * t * t });
        for (let k = 0; k <= 10; k++) {
          const t = k / 10;
          if (t > f.t + 1e-9) break;
          const q = pos(t);
          f.svg.append(s("circle", { cx: q.x, cy: q.y, r: 3, class: "fill-muted" }));
        }
        const q = pos(f.t);
        f.svg.append(s("circle", { cx: q.x, cy: q.y, r: 7, class: "fill-ink" }));
      }
      f.readout.replaceChildren(
        cell("기차", u === 0 ? "멈춤" : `시속 ${u} km`),
        cell("승객이 잰 길", "곧게 아래로"),
        cell("땅에서 잰 길", u === 0 ? "곧게 아래로" : "앞쪽으로 휘어집니다"),
      );
    },
    extra: (f) => [
      slider(f, "u", { min: 0, max: 300, step: 10, text: kmh, end: (x) => `시속 ${x} km`, aria: "기차 빠르기 (시속 km)", onChange: () => f.reset() }),
      h("p", { class: "muted" }, "작은 점은 같은 시간 간격마다 찍은 돌의 자리입니다."),
    ],
  }).root;
}

// 1장 섹션 2: 창문 없는 기차. 일정한 속도면 몇이든 공은 손으로 돌아온다. 속도가 바뀌는 동안에만 쏠린다.
function ballToss(): HTMLElement {
  return makeFrame({
    title: "창문 없는 기차 안에서 공 던지기",
    W: 640,
    H: 230,
    compact: { H: 230 },
    play: { rate: 0.7, tMax: 1, start: 1 },
    opt: { u: 200, brake: false },
    draw: (f) => {
      const u = Number(f.opt.u);
      const braking = !!f.opt.brake && u > 0;
      // 기차 안 (승객 기준). 바깥은 안 보인다
      f.svg.append(
        s("rect", { x: 8, y: 20, width: f.W - 16, height: 190, rx: 10, class: "stroke-train", fill: "none", "stroke-width": 4 }),
        line(8, 190, f.W - 8, 190, "stroke-ink", 2),
        label(20, 44, "기차 안 (창문 없음)", "small"),
        label(f.W - 20, 44, "앞 →", "small", "end"),
      );
      // 던지는 사람의 손 자리
      const handX = f.compact ? 140 : 320;
      const handY = 150;
      f.svg.append(s("rect", { x: handX - 10, y: handY, width: 20, height: 40, rx: 4, class: "fill-muted" }));
      // 공: 위로 던졌다 받는다. 브레이크를 밟으면 그동안 앞쪽으로 쏠린다
      const ball = (t: number) => ({ x: handX + (braking ? 150 * t * t : 0), y: handY - 4 * 100 * t * (1 - t) });
      for (let k = 0; k <= 10; k++) {
        const t = k / 10;
        if (t > f.t + 1e-9) break;
        const q = ball(t);
        f.svg.append(s("circle", { cx: q.x, cy: q.y, r: 3, class: "fill-muted" }));
      }
      const q = ball(f.t);
      f.svg.append(s("circle", { cx: q.x, cy: q.y, r: 8, class: "fill-accent" }));
      const landed = f.t >= 1;
      f.readout.replaceChildren(
        cell("기차", u === 0 ? "멈춤" : `시속 ${u} km`),
        cell("속도", braking ? "던지는 동안 줄어듭니다 (브레이크)" : "일정합니다"),
        cell("공이 떨어진 곳", !landed ? "—" : braking ? "앞쪽으로 쏠렸습니다" : "던진 손"),
      );
    },
    extra: (f) => [
      slider(f, "u", { min: 0, max: 300, step: 10, text: kmh, end: (x) => `시속 ${x} km`, aria: "기차 빠르기 (시속 km)", onChange: () => f.reset() }),
      h("div", { class: "btn-row" }, toggle("던지는 동안 브레이크 밟기", f, "brake", () => (f.t = 0))),
      h("p", { class: "muted" }, "멈춘 기차에서는 브레이크를 밟아도 속도가 안 바뀌니 공도 그대로입니다."),
    ],
  }).root;
}

// 2장 섹션 1: 빛을 보낸 자리에서 두 도시까지의 거리가 다르면, 빛이 닿는 순간 12시로 맞춘 두 시계가 어긋난다.
function twoCities(): HTMLElement {
  return makeFrame({
    title: "두 도시의 시계를 빛으로 맞추기",
    W: 640,
    H: 200,
    compact: { H: 200 },
    play: { rate: 0.5, tMax: 1, start: 1 },
    opt: { p: 0.5 },
    draw: (f) => {
      const [X0, X1] = f.compact ? [50, 290] : [60, 580];
      const p = Number(f.opt.p); // 빛을 보낸 자리 (서울 0 ~ 부산 1)
      const dS = p; // 서울까지 거리 (서울–부산 = 1)
      const dB = 1 - p;
      const tEnd = Math.max(dS, dB);
      const now = f.t * tEnd; // 지금까지 빛이 간 거리 = 흐른 시간
      const X = (x: number) => X0 + x * (X1 - X0);
      const y = 110;
      f.svg.append(line(X0, y, X1, y, "stroke-line", 3));
      const cities: [string, number, number][] = [
        ["서울", 0, dS],
        ["부산", 1, dB],
      ];
      for (const [name, x, d] of cities) {
        const set = now >= d - 1e-9;
        f.svg.append(
          s("circle", { cx: X(x), cy: y, r: 9, class: set ? "fill-ground" : "fill-muted" }),
          label(X(x), y + 34, name, "", "middle"),
          put(f, X(x), y - 30, set ? `12시 + ${fix(now - d, 2)}` : "아직 안 맞춤", "small", "middle"),
        );
      }
      // 빛을 보낸 자리와 양쪽으로 가는 빛
      f.svg.append(s("polygon", { points: `${X(p) - 8},${y + 22} ${X(p) + 8},${y + 22} ${X(p)},${y + 8}`, class: "fill-light" }));
      f.svg.append(put(f, X(p), y + 62, "빛을 보낸 곳"));
      const left = Math.max(0, p - now);
      const right = Math.min(1, p + now);
      f.svg.append(line(X(left), y, X(right), y, "stroke-light", 4));
      if (now < dS) f.svg.append(s("circle", { cx: X(left), cy: y, r: 5, class: "fill-light" }));
      if (now < dB) f.svg.append(s("circle", { cx: X(right), cy: y, r: 5, class: "fill-light" }));
      const done = now >= tEnd - 1e-9;
      const gap = Math.abs(dS - dB);
      const early = dS < dB ? "서울" : "부산";
      f.readout.replaceChildren(
        cell("빛을 보낸 곳", p === 0 ? "서울" : p === 1 ? "부산" : Math.abs(p - 0.5) < 1e-9 ? "한가운데" : `서울에서 ${fix(p * 100, 0)}% 지점`),
        cell(
          "두 시계",
          !done ? "—" : gap < 1e-9 ? "같은 시각입니다" : `${early} 시계가 ${fix(gap, 2)}만큼 앞섭니다`,
        ),
      );
    },
    extra: (f) => [
      slider(f, "p", {
        min: 0,
        max: 1,
        step: 0.05,
        text: (p) => (p === 0 ? "빛을 서울에서 보냅니다" : p === 1 ? "빛을 부산에서 보냅니다" : Math.abs(p - 0.5) < 1e-9 ? "빛을 한가운데서 보냅니다" : `빛을 서울에서 ${fix(p * 100, 0)}% 지점에서 보냅니다`),
        end: (p) => (p ? "부산" : "서울"),
        aria: "빛을 보내는 자리 (서울 0 ~ 부산 1)",
        onChange: () => f.reset(),
      }),
      h("p", { class: "muted" }, "빛이 서울에서 부산까지 가는 시간을 1로 놓고 잽니다. 빛이 닿는 순간 그 도시 시계를 12시로 맞춥니다."),
    ],
  }).root;
}

// 4장 섹션 2: 길이는 움직이는 방향으로만 짧게 측정된다. 옆으로도 줄어든다고 치면 땅과 승객이 서로 다른 일을 말하게 된다.
function wheels(): HTMLElement {
  const G = 70; // 레일 간격 = 바퀴 간격 (px)
  return makeFrame({
    title: "레일 위 기차 바퀴: 위에서 본 모습",
    W: 640,
    H: 230,
    compact: { H: 230 },
    speed: { v0: 0.6, max: 0.99 },
    observer: { ground: "땅", train: "승객" },
    legend: ["ground", "train"],
    legendNames: { ground: "레일 (땅에 붙어 있습니다)", train: "기차와 바퀴" },
    opt: { wrong: false },
    draw: (f) => {
      const g = gamma(f.v);
      const L0 = f.compact ? 250 : 300; // 멈춰 있을 때 기차 길이 (px)
      const cx = f.W / 2;
      const groundView = f.observer === "ground";
      const wrong = !!f.opt.wrong;
      const mid = 115;
      // 땅 기준이면 기차가, 승객 기준이면 레일(침목 간격)이 줄어든다. "틀린 가정"이면 옆 간격도 같이 준다
      const trainLen = groundView ? contract(L0, f.v) : L0;
      const sleeper = groundView ? 40 : contract(40, f.v);
      const railGap = wrong && !groundView ? G / g : G;
      const wheelGap = wrong && groundView ? G / g : G;
      for (let x = 10; x < f.W; x += sleeper) f.svg.append(line(x, mid - railGap / 2 - 10, x, mid + railGap / 2 + 10, "stroke-line", 3));
      f.svg.append(
        line(0, mid - railGap / 2, f.W, mid - railGap / 2, "stroke-ground", 4),
        line(0, mid + railGap / 2, f.W, mid + railGap / 2, "stroke-ground", 4),
      );
      const x0 = cx - trainLen / 2;
      f.svg.append(s("rect", { x: x0, y: mid - wheelGap / 2 - 4, width: trainLen, height: wheelGap + 8, rx: 6, class: "fill-train", opacity: 0.35 }));
      for (const fx of [0.12, 0.88]) {
        for (const side of [-1, 1]) {
          const wx = x0 + trainLen * fx;
          const wy = mid + (side * wheelGap) / 2;
          f.svg.append(s("rect", { x: wx - 10, y: wy - 5, width: 20, height: 10, rx: 2, class: "fill-train" }));
        }
      }
      const off = Math.abs(railGap - wheelGap) > 0.5;
      if (off) {
        f.svg.append(
          label(cx, 30, groundView ? "바퀴가 레일 안쪽으로 빠집니다" : "바퀴가 레일 바깥쪽으로 빠집니다", "", "middle"),
        );
      }
      f.svg.append(label(cx, 215, `길이 ${fix(trainLen / L0, 3)}배 · 폭 ${fix(wheelGap / G, 3)}배 (멈춰 있을 때와 비교)`, "small", "middle"));
      f.readout.replaceChildren(
        cell("기준", groundView ? "땅" : "승객"),
        cell("γ", fix(g, 3)),
        cell(groundView ? "기차 길이" : "침목 간격", `${fix(1 / g, 3)}배`),
        cell(groundView ? "옆 방향 폭 (기차)" : "옆 방향 폭 (레일 간격)", wrong ? `${fix(1 / g, 3)}배 (틀린 가정)` : "그대로"),
      );
    },
    extra: (f) => [h("div", { class: "btn-row" }, toggle("옆으로도 줄어든다면? (틀린 가정)", f, "wrong"))],
  }).root;
}
