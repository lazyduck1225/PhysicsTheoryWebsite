// SIM-9 일상 속도로 재 보기 (R-5 3절, R-4 SR-S-57): 탈것과 기간을 고르면 그동안 시계가 얼마나 늦는지.
// 속도 때문에 생기는 차이만이다. 중력 효과는 빼고, 그 사실을 화면에 적는다.
import { behind, timeToFallBehind } from "../physics/special-relativity";
import { h } from "../ui/dom";
import { C_KMH } from "./frame";

export interface Ride {
  name: string;
  /** 기간을 넣은 말 */
  say: (span: string) => string;
  /** 빛 속도에 대한 비율 */
  v: number;
}

export const RIDES: Ride[] = [
  { name: "걷기", say: (d) => `시속 5 km로 ${d} 걸으면`, v: 5 / C_KMH },
  { name: "KTX", say: (d) => `시속 300 km의 KTX를 ${d} 타면`, v: 300 / C_KMH },
  { name: "여객기", say: (d) => `시속 900 km의 여객기를 ${d} 타면`, v: 900 / C_KMH },
  { name: "우주정거장", say: (d) => `시속 2만 8천 km의 국제우주정거장을 ${d} 타면`, v: 28000 / C_KMH },
  { name: "빛의 60%", say: (d) => `빛 속도의 60%로 ${d} 달리면`, v: 0.6 },
];

const DAY = 86400;
const YEAR = 365.25 * DAY;
export const SPANS: { name: string; say: string; sec: number }[] = [
  { name: "하루", say: "하루 내내", sec: DAY },
  { name: "1년", say: "1년 내내", sec: YEAR },
  { name: "80년", say: "80년 내내", sec: 80 * YEAR },
];

/** 유효숫자 두 자리 */
const two = (x: number): string => {
  const r = Number(x.toPrecision(2));
  return r >= 1000 ? r.toLocaleString("en-US") : String(r);
};

/** 짧은 시간을 분수로 읽는다: 0.0000012초 → "100만분의 1.2초" */
export function smallTime(sec: number): string {
  if (sec >= YEAR) return `${two(sec / YEAR)}년`;
  if (sec >= DAY) return `${two(sec / DAY)}일`;
  if (sec >= 3600) return `${two(sec / 3600)}시간`;
  if (sec >= 60) return `${two(sec / 60)}분`;
  if (sec >= 0.01) return `${two(sec)}초`;
  const units: [number, string][] = [
    [1e-3, "1000분의"],
    [1e-6, "100만분의"],
    [1e-9, "10억분의"],
    [1e-12, "1조분의"],
  ];
  const [u, name] = units.find(([x]) => sec >= x) ?? units[units.length - 1];
  return `${name} ${two(sec / u)}초`;
}

/** 긴 시간을 읽는다: 8.2e5년 → "82만 년" */
export function longTime(sec: number): string {
  const y = sec / YEAR;
  if (y >= 1e8) return `${two(y / 1e8)}억 년`;
  if (y >= 1e4) return `${Math.round(Number(two(y / 1e4)))}만 년`;
  return smallTime(sec);
}

export function sim9(): HTMLElement {
  let ride = RIDES[1];
  let span = SPANS[1];
  const say = h("p", { class: "ev-say" });
  const lag = h("p", { class: "ev-lag" });
  const until = h("p", { class: "ev-until" });

  const draw = () => {
    say.textContent = ride.say(span.say);
    lag.replaceChildren("땅의 시계보다 약 ", h("b", {}, smallTime(behind(span.sec, ride.v))), " 늦습니다");
    until.textContent = ride.v > 0.1 ? `1초 늦는 데 ${smallTime(timeToFallBehind(1, ride.v))}면 됩니다.` : `1초 늦으려면 쉬지 않고 약 ${longTime(timeToFallBehind(1, ride.v))}이 걸립니다.`;
  };
  const choose = <T extends { name: string }>(label: string, items: T[], now: () => T, set: (x: T) => void) => {
    const btns = items.map((x) => {
      const b = h("button", { type: "button", class: "seg-btn", "aria-pressed": String(x === now()) }, x.name);
      b.addEventListener("click", () => {
        set(x);
        btns.forEach((o, k) => o.setAttribute("aria-pressed", String(items[k] === x)));
        draw();
      });
      return b;
    });
    return h("div", { class: "seg", role: "group", "aria-label": label }, btns);
  };
  draw();
  return h(
    "div",
    { class: "sim everyday", "data-sim": "SIM-9" },
    h("div", { class: "sim-title" }, "일상 속도로 재 보기"),
    h(
      "div",
      { class: "stage" },
      h("div", { class: "ev-out", "aria-live": "polite" }, say, lag, until),
      h(
        "div",
        { class: "controls" },
        choose("무엇을 타고", RIDES, () => ride, (x) => (ride = x)),
        choose("얼마 동안", SPANS, () => span, (x) => (span = x)),
      ),
    ),
    h(
      "details",
      {},
      h("summary", {}, "단순화한 점"),
      h(
        "ul",
        { class: "simplified" },
        h("li", {}, "땅의 시계로 잰 기간 동안 같은 빠르기로 달린다고 보고, 속도 때문에 생기는 차이만 계산했습니다."),
        h("li", {}, "높은 곳에서는 중력 때문에 시계가 땅보다 조금 빨리 가는 효과도 있습니다. 여객기 높이에서는 이쪽이 더 큽니다. 여기서는 빼고 계산했고, 일반상대성이론에서 다룹니다."),
        h("li", {}, "지구가 자전하고 태양 둘레를 도는 움직임도 뺐습니다."),
      ),
    ),
  );
}
