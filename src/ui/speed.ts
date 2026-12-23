// 전역 속도 v (R-5 FR-S-14, R-6 C-31). 한 페이지의 시뮬레이터·홈 체험 무대가 같은 v를 쓴다.
// 주소 ?v=0.6 으로 공유된다. 범위 0~0.99, 소수 셋째 자리.
export const V_MAX = 0.99;
export const V_DEFAULT = 0.6;
const EVENT = "pts:v";

const clamp = (v: number): number => Math.round(Math.min(V_MAX, Math.max(0, v)) * 1000) / 1000;

let current: number | null = null;
let urlTimer: ReturnType<typeof setTimeout> | undefined;

/** 주소에 v가 있으면 그 값, 없으면 null */
export function urlV(): number | null {
  const q = new URLSearchParams(location.search).get("v");
  if (q === null || q.trim() === "") return null;
  const n = Number(q);
  return Number.isFinite(n) ? clamp(n) : null;
}

/** 지금 전역 v (주소 → 마지막으로 고른 값 → 0.6) */
export function getV(): number {
  if (current === null) current = urlV() ?? V_DEFAULT;
  return current;
}

/** v를 바꾸고 주소에 남긴 뒤, 같은 페이지의 다른 부품에 알린다 */
export function setV(v: number, source?: unknown): void {
  const next = clamp(v);
  if (next === current) return;
  current = next;
  // 끄는 동안 주소를 매번 고치면 브라우저가 막는다(사파리: 30초에 100번). 멈춘 뒤 한 번만 적는다
  clearTimeout(urlTimer);
  urlTimer = setTimeout(() => {
    const u = new URL(location.href);
    u.searchParams.set("v", String(next));
    history.replaceState(history.state, "", u);
  }, 200);
  window.dispatchEvent(new CustomEvent(EVENT, { detail: { v: next, source } }));
}

/** v가 바뀔 때 부른다. source가 자기 자신이면 건너뛴다 */
export function onV(self: unknown, cb: (v: number) => void): void {
  window.addEventListener(EVENT, (e) => {
    const d = (e as CustomEvent<{ v: number; source?: unknown }>).detail;
    if (d.source !== self) cb(d.v);
  });
}

/** "0.60c" */
export const vLabel = (v: number): string => `${v.toFixed(2)}c`;
