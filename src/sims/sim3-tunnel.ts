// SIM-3 기차와 터널 (formula-map 3절). 첫 화면 ④, 4장. 기차 100 m, 터널 80 m (4장).
// 장면은 보는 사람 기준의 "같은 순간 위치 기록"이다 (4장 단순화한 점). 움직이는 빠르기는 보기 좋게 고정.
import { gamma } from "../physics/special-relativity";
import { h, s } from "../ui/dom";
import { fix } from "../ui/num";
import { cell, type Frame, label, line, makeFrame, put, toggle } from "./frame";
import { type Hole, trainNow, trainPast } from "./strobe";

const TRAIN = 100;
const TUNNEL = 80;

export function sim3(spec: string, simplified?: string[]): HTMLElement {
  const trainOnly = spec.includes("기차만");
  return makeFrame({
    title: trainOnly ? "달리는 기차의 길이 재기 (SIM-3)" : "기차와 터널 (SIM-3)",
    W: 640,
    H: 190,
    compact: { H: 190 },
    speed: { v0: 0.6 },
    observer: trainOnly ? undefined : { ground: "땅", train: "승객" },
    play: { rate: 1, tMax: 6, start: ((112 + 80 - 105) / 185) * 6 },
    grab: {
      at: (f) => {
        const p = trainOnly ? onlyPlace(f) : tunnelPlace(f);
        return [PX(f) * p.handle, 122];
      },
      to: (f, x) => f.toT((trainOnly ? onlyPlace(f) : tunnelPlace(f)).time(x / PX(f))),
      hint: trainOnly ? "기차를 옆으로 끌어 보세요." : "움직이는 쪽을 옆으로 끌면 장면이 앞뒤로 움직입니다.",
    },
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

const PX = (f: Frame) => (f.compact ? 1.1 : 2); // 1 m의 화면 크기. 장면 폭은 약 310~320 m
const T = 6;
const factor = (f: Frame) => (f.opt.off ? 1 : gamma(f.v));

/** 장면의 자리는 모두 m. handle = 끄는 손잡이의 자리, time = 손잡이 자리 → 장면 시각 */
function onlyPlace(f: Frame): { rear: number; len: number; handle: number; time: (m: number) => number } {
  const len = TRAIN / factor(f);
  const RUN = 180;
  const rear = 14 + (f.t / T) * RUN;
  return { rear, len, handle: rear + len / 2, time: (m) => ((m - len / 2 - 14) / RUN) * T };
}

function tunnelPlace(f: Frame): { front: number; trainLen: number; entrance: number; tunnelLen: number; handle: number; time: (m: number) => number } {
  const g = factor(f);
  if (f.observer === "ground") {
    // 터널이 멈춰 있고 기차가 지나간다: 앞끝 105 m → 290 m
    const [a, b] = [105, 290];
    const front = a + (f.t / T) * (b - a);
    const trainLen = TRAIN / g;
    return { front, trainLen, entrance: 112, tunnelLen: TUNNEL, handle: front - trainLen / 2, time: (m) => ((m + trainLen / 2 - a) / (b - a)) * T };
  }
  // 기차가 멈춰 있고 터널이 다가온다: 입구 205 m → 12 m
  const [a, b] = [205, 12];
  const entrance = a + (f.t / T) * (b - a);
  const tunnelLen = TUNNEL / g;
  return { front: 200, trainLen: TRAIN, entrance, tunnelLen, handle: entrance + tunnelLen / 2, time: (m) => ((m - tunnelLen / 2 - a) / (b - a)) * T };
}

/** 앞코까지가 기차 길이다: 앞코 끝 = front. 창문과 앞코도 같은 비율로 짧아진다. past = 지난 자리의 앞코 끝들 (R-6 DS-46) */
function drawTrain(f: Frame, front: number, len: number, past: number[] = []): void {
  const k = PX(f);
  const [y1, y2] = [96, 148];
  for (const p of past) f.svg.append(trainPast((p - len) * k, p * k, y1, y2, (front - p) / 185, TRAIN * k));
  const x = (r: number) => (front - len + len * r) * k;
  const holes: Hole[] = [0.07, 0.24, 0.41, 0.58].map((r) => ({ x: x(r), y: y1 + 12, w: len * 0.11 * k, h: 16 }));
  f.svg.append(trainNow((front - len) * k, front * k, y1, y2, holes, TRAIN * k));
}

/** 재생 시작부터 지금까지 같은 간격(장면 시간 1)으로 찍은 시각들 */
const shots = (f: Frame): number[] => Array.from({ length: Math.max(0, Math.ceil(f.t - 0.15)) }, (_, k) => k);

function drawTrainOnly(f: Frame): void {
  const { rear, len } = onlyPlace(f);
  const k = PX(f);
  const front = rear + len;
  f.svg.append(line(6, 150, f.W - 6, 150, "stroke-ink", 2));
  drawTrain(f, front, len, shots(f).map((t) => 14 + (t / T) * 180 + len));
  // 같은 순간 표시한 두 끝
  for (const x of [rear * k, front * k]) f.svg.append(line(x, 64, x, 160, "stroke-ground", 1.5));
  f.svg.append(line(rear * k, 72, front * k, 72, "stroke-ground", 1.5), put(f, ((rear + front) / 2) * k, 52, `같은 순간 표시한 두 끝 사이 ${fix(len, 1)} m`));
  f.readout.replaceChildren(cell("γ", fix(factor(f), 3)), cell("멈춰 있을 때", "100 m"), cell("땅에서 재면", `${fix(len, 1)} m`));
}

function drawTunnel(f: Frame): void {
  const { front, trainLen, entrance, tunnelLen } = tunnelPlace(f);
  const k = PX(f);
  const groundView = f.observer === "ground";
  const roadY = 150;
  const exit = entrance + tunnelLen;
  f.svg.append(
    line(6, roadY, f.W - 6, roadY, "stroke-ink", 2),
    // 승객이 재면 움직이는 쪽은 터널이다
    ...(groundView ? [] : shots(f).map((t) => s("rect", { x: (205 - (t / T) * 193) * k, y: 70, width: tunnelLen * k, height: 80, fill: "none", class: "stroke-ground", "stroke-width": 1.5, opacity: 0.2 + 0.3 * (t / Math.max(1, f.t)) }))),
    s("rect", { x: entrance * k, y: 70, width: tunnelLen * k, height: 80, fill: "none", class: "stroke-ground", "stroke-width": 4 }),
    put(f, (entrance + tunnelLen / 2) * k, 58, `터널 ${fix(tunnelLen, 1)} m`, ""),
    label(entrance * k, 168, "입구", "small", "middle"),
    label(exit * k, 168, "출구", "small", "middle"),
  );
  drawTrain(f, front, trainLen, groundView ? shots(f).map((t) => 105 + (t / T) * 185) : []);
  f.svg.append(put(f, (front - trainLen / 2) * k, 22, `기차 ${fix(trainLen, 1)} m`, ""), line((front - trainLen) * k, 32, front * k, 32, "stroke-train", 2));

  // 두 일의 순서: 앞끝이 출구에 닿는다 / 뒤끝이 입구를 지난다
  const order = trainLen > tunnelLen + 1e-9 ? "앞끝이 먼저 출구에 닿습니다. 다 들어가지 않습니다." : Math.abs(trainLen - tunnelLen) < 1e-9 ? "두 일이 동시입니다. 딱 한 순간 꽉 찹니다." : "뒤끝이 먼저 들어옵니다. 여유 있게 들어갑니다.";
  const inside = front <= exit + 0.3 && front - trainLen >= entrance - 0.3;
  f.readout.replaceChildren(
    cell("기준", groundView ? "땅" : "승객"),
    cell("기차", `${fix(trainLen, 1)} m`),
    cell("터널", `${fix(tunnelLen, 1)} m`),
    cell("지금", inside ? "기차가 터널 안에 다 있습니다" : "—"),
    cell("두 일의 순서", order),
  );
}
