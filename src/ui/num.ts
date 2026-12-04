// 화면 숫자 표기 (R-5 FR-S-05, R-6 DS-37). 아주 작은 수도 지수 대신 자릿수가 보이게.

/** 유효숫자 digits 자리로 반올림해 일반 표기. 1e-13 같은 값은 0.0000000000001 꼴 */
export function plain(x: number, digits = 3): string {
  if (!Number.isFinite(x)) return "—";
  if (x === 0) return "0";
  const r = Number(x.toPrecision(digits));
  const abs = Math.abs(r);
  if (abs >= 1e-6 && abs < 1e15) return String(r).replace(/e.*$/, "");
  // 아주 작은 수: toFixed로 자릿수를 풀어 쓴다
  const exp = Math.floor(Math.log10(abs));
  const decimals = Math.min(100, -exp + digits - 1);
  return r.toFixed(decimals).replace(/(\.\d*?[1-9])0+$/, "$1");
}

/** 소수 자리 고정 후 끝의 0 제거: fix(0.80, 2) → "0.8" */
export const fix = (x: number, d = 2): string => String(Number(x.toFixed(d)));

/** 0.6 → "0.6c", 아주 느린 속도는 KTX 같은 이름 대신 숫자 */
export const speed = (v: number): string => `${fix(v, 3)}c`;
