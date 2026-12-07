// SIM-6 기차 안팎에서 빛 속도 재기 (formula-map 0절 광속 불변, R-4 SR-P-02). 조각 ②, 1장.
// 단위: 광초(빛이 1초에 가는 거리)와 초, c = 1. 장면은 보는 사람 기준이고, 시각은 그 사람의 시계다.
// 빛은 누가 재도 c. 공은 속도 합성 add(u, v)로 계산한 값 그대로 보여 준다 (R-4 SR-S-30, 1장 끝).
import { add, gamma } from "../physics/special-relativity";
import { h, s } from "../ui/dom";
import { fix, plain } from "../ui/num";
import { cell, type Frame, label, line, makeFrame } from "./frame";

const BALL = 0.2; // 기차 안에서 잰 공의 속도 (c의 몇 배)
const D = 10; // 마주 달릴 때 처음 떨어진 거리 (광초)
const PX = (x: number) => 40 + x * 55;

export function sim6(spec: string, simplified?: string[]): HTMLElement {
  const withBall = spec.includes("공");
  return makeFrame({
    title: withBall ? "공을 던지면, 손전등을 켜면 (SIM-6)" : "기차 안팎에서 빛 속도 재기 (SIM-6)",
    W: 640,
    H: 220,
    speed: { v0: 0.5, max: 0.9 },
    observer: { ground: "땅", train: "승객" },
    play: { rate: 2, tMax: 10 },
    legend: ["ground", "train", "light"],
    legendNames: { ground: "땅 (손전등, 기둥)", train: "승객", light: withBall ? "빛 또는 공" : "빛" },
    simplified,
    opt: { thing: withBall ? "ball" : "light", toward: false },
    formula: () => null,
    draw: (f) => draw(f, withBall),
    extra: (f) => {
      const row = h("div", { class: "btn-row" });
      if (withBall) {
        for (const [key, name] of [
          ["ball", "공 던지기"],
          ["light", "손전등 켜기"],
        ] as const) {
          const b = h("button", { type: "button", class: "btn", "aria-pressed": String(f.opt.thing === key) }, name);
          b.addEventListener("click", () => {
            f.opt.thing = key;
            row.querySelectorAll("button[data-thing]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
            f.reset();
          });
          b.dataset.thing = key;
          row.append(b);
        }
      } else {
        const b = h("button", { type: "button", class: "btn", "aria-pressed": "false" }, "빛과 마주 달리기");
        b.addEventListener("click", () => {
          f.opt.toward = !f.opt.toward;
          b.setAttribute("aria-pressed", String(!!f.opt.toward));
          f.reset();
        });
        row.append(b);
      }
      return [row];
    },
  }).root;
}

function draw(f: Frame, withBall: boolean): void {
  const v = f.v;
  const g = gamma(v);
  const t = f.t;
  const ball = f.opt.thing === "ball";
  const toward = !withBall && !!f.opt.toward;
  const groundView = f.observer === "ground";
  const y = 150;

  // 이 장면에서의 위치 (광초)
  let lamp: number;
  let rider: number;
  let pulse: number;
  let poleAt: (k: number) => number;
  if (groundView) {
    lamp = 0;
    rider = toward ? D - v * t : v * t;
    pulse = (ball ? add(BALL, v) : 1) * t; // 공·빛 모두 0에서 출발 (승객이 손전등 옆을 지나는 곳)
    poleAt = (k) => k * 2;
  } else {
    // 승객 기준: 승객은 멈춰 있고 땅이 움직인다. 땅의 기둥 사이는 1/γ로 재진다 (4장)
    const groundMove = toward ? v : -v;
    rider = toward ? D : 0;
    lamp = groundMove * t;
    pulse = ball ? BALL * t : t;
    poleAt = (k) => lamp + (k * 2) / g;
  }

  f.svg.append(line(10, y, 630, y, "stroke-ink", 2));
  for (let k = -20; k <= 20; k++) {
    const x = PX(poleAt(k));
    if (x < 10 || x > 630) continue;
    f.svg.append(line(x, y, x, y + 10, "stroke-ground", 2));
  }
  // 손전등 (땅에 서 있다). 공 실험에서는 승객 손에 있다
  if (!withBall) {
    const lx = PX(lamp);
    if (lx > -20 && lx < 660) f.svg.append(s("rect", { x: lx - 6, y: y - 40, width: 12, height: 40, class: "fill-ground" }), label(lx, y + 26, "땅의 손전등", "small", "middle"));
  }
  // 승객
  const rx = PX(rider);
  f.svg.append(
    s("circle", { cx: rx, cy: y - 22, r: 10, class: "fill-train" }),
    line(rx, y - 12, rx, y, "stroke-train", 4),
    label(rx, y - 40, "승객", "small", "middle"),
  );
  // 빛 또는 공
  const px = PX(pulse);
  if (px < 640) {
    f.svg.append(
      line(PX(0), y - 22, px, y - 22, ball ? "stroke-train" : "stroke-light", 1),
      s("circle", { cx: px, cy: y - 22, r: ball ? 7 : 6, class: ball ? "fill-train" : "fill-light" }),
    );
  }

  const naive = toward ? 1 + v : 1 - v;
  if (ball) {
    const w = add(BALL, v);
    f.readout.replaceChildren(
      cell("승객이 잰 공", `${fix(BALL, 2)}c`),
      cell("땅에서 잰 공", `${plain(w, 3)}c`),
      cell("그냥 더하면", `${fix(BALL + v, 3)}c`),
      h("span", { class: "muted" }, "공은 기차 속도가 얹힙니다. 빠를 때 조금 덜 얹히는 이야기는 1장 끝에서 합니다."),
    );
  } else {
    f.readout.replaceChildren(
      cell("땅에서 잰 빛", "c"),
      cell("승객이 잰 빛", "c"),
      cell(toward ? "일상의 더하기로 치면 승객이 잴 값" : "일상의 빼기로 치면 승객이 잴 값", `${fix(naive, 3)}c`),
    );
  }
}
