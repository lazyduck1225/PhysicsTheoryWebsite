// SIM-3 기차와 터널 (formula-map 3절). 첫 화면 ④, 4장. 기차 100 m, 터널 80 m (4장).
// 장면은 보는 사람 기준의 "같은 순간 위치 기록"이다 (4장 단순화한 점). 움직이는 빠르기는 보기 좋게 고정.
import { gamma } from "../physics/special-relativity";
import { h, s } from "../ui/dom";
import { fix } from "../ui/num";
import { cell, type Frame, label, line, makeFrame, toggle } from "./frame";

const TRAIN = 100;
const TUNNEL = 80;

export function sim3(spec: string, simplified?: string[]): HTMLElement {
  const trainOnly = spec.includes("기차만");
  return makeFrame({
    title: trainOnly ? "달리는 기차의 길이 재기 (SIM-3)" : "기차와 터널 (SIM-3)",
    W: 640,
    H: 200,
    speed: { v0: 0.6 },
    observer: trainOnly ? undefined : { ground: "땅", train: "승객" },
    play: { rate: 1, tMax: 6 },
    legend: trainOnly ? ["train"] : ["ground", "train"],
    legendNames: { ground: "터널 (땅에 멈춰 있습니다)", train: "기차" },
    simplified,
    opt: { off: false },
    formula: (f) => {
      const g = f.opt.off ? 1 : gamma(f.v);
      return f.observer === "ground"
        ? `L = \\frac{L_0}{\\gamma} = \\frac{100\\,\\text{m}}{${fix(g, 3)}} = ${fix(TRAIN / g, 1)}\\,\\text{m}`
        : `L = \\frac{L_0}{\\gamma} = \\frac{80\\,\\text{m}}{${fix(g, 3)}} = ${fix(TUNNEL / g, 1)}\\,\\text{m}\\ (\\text{터널})`;
    },
    draw: (f) => (trainOnly ? drawTrainOnly(f) : drawTunnel(f)),
    extra: (f) => [h("div", { class: "btn-row" }, toggle("상대론 끄기 (비교)", f, "off"))],
  }).root;
}

const PX = 2; // 1 m = 2 px

function drawTrain(f: Frame, front: number, len: number, y: number): void {
  f.svg.append(
    s("rect", { x: front - len * PX, y, width: len * PX, height: 34, rx: 6, class: "fill-train", opacity: 0.85 }),
    s("polygon", { points: `${front},${y} ${front + 12},${y + 17} ${front},${y + 34}`, class: "fill-train" }),
    label(front - (len * PX) / 2, y + 22, `기차 ${fix(len, 1)} m`, "", "middle"),
  );
}

function drawTrainOnly(f: Frame): void {
  const g = f.opt.off ? 1 : gamma(f.v);
  const len = TRAIN / g;
  const front = 140 + len * PX + f.t * 40;
  f.svg.append(line(20, 150, 620, 150, "stroke-ink", 2));
  drawTrain(f, front, len, 100);
  // 같은 순간 표시한 두 끝
  for (const x of [front - len * PX, front]) f.svg.append(line(x, 60, x, 160, "stroke-ground", 1.5));
  f.svg.append(label((2 * front - len * PX) / 2, 52, `같은 순간 표시한 두 끝 사이 ${fix(len, 1)} m`, "small", "middle"));
  f.readout.replaceChildren(cell("γ", fix(g, 3)), cell("멈춰 있을 때", "100 m"), cell("땅에서 재면", `${fix(len, 1)} m`));
}

function drawTunnel(f: Frame): void {
  const g = f.opt.off ? 1 : gamma(f.v);
  const groundView = f.observer === "ground";
  const trainLen = groundView ? TRAIN / g : TRAIN;
  const tunnelLen = groundView ? TUNNEL : TUNNEL / g;
  const shift = f.t * 50; // 장면 이동 (px)
  const roadY = 150;
  f.svg.append(line(10, roadY, 630, roadY, "stroke-ink", 2));

  let entrance: number;
  let front: number;
  if (groundView) {
    entrance = 260;
    front = 60 + shift;
  } else {
    front = 380;
    entrance = 640 - shift;
  }
  const exit = entrance + tunnelLen * PX;
  f.svg.append(
    s("rect", { x: entrance, y: 70, width: tunnelLen * PX, height: 80, fill: "none", class: "stroke-ground", "stroke-width": 4 }),
    label(entrance + (tunnelLen * PX) / 2, 62, `터널 ${fix(tunnelLen, 1)} m`, "", "middle"),
    label(entrance, 166, "입구", "small", "middle"),
    label(exit, 166, "출구", "small", "middle"),
  );
  drawTrain(f, front, trainLen, 105);

  // 두 일의 순서: 앞끝이 출구에 닿는다 / 뒤끝이 입구를 지난다
  const order = trainLen > tunnelLen + 1e-9 ? "앞끝이 먼저 출구에 닿습니다. 다 들어가지 않습니다." : Math.abs(trainLen - tunnelLen) < 1e-9 ? "두 일이 동시입니다. 딱 한 순간 꽉 찹니다." : "뒤끝이 먼저 들어옵니다. 여유 있게 들어갑니다.";
  const inside = front <= exit + 0.5 && front - trainLen * PX >= entrance - 0.5;
  f.readout.replaceChildren(
    cell("기준", groundView ? "땅" : "승객"),
    cell("기차", `${fix(trainLen, 1)} m`),
    cell("터널", `${fix(tunnelLen, 1)} m`),
    cell("지금", inside ? "기차가 터널 안에 다 있습니다" : "—"),
    cell("두 일의 순서", order),
  );
}
