// 시뮬레이터 고르기: 데이터의 sim 문자열("SIM-2 (뮤온 프리셋)" 등)을 읽어 알맞은 시뮬레이터를 만든다 (R-5 FR-S).
// "SIM-2 … + SIM-1 …"처럼 둘이면 둘 다 만든다. SIM 번호가 없는 "비교 그림"은 compare.ts가 그린다.
import { h } from "../ui/dom";
import { compare } from "./compare";
import { sim1 } from "./sim1-gamma";
import { sim2 } from "./sim2-clock";
import { sim3 } from "./sim3-tunnel";
import { sim4 } from "./sim4-spacetime";
import { sim5 } from "./sim5-energy";
import { sim6 } from "./sim6-light";
import { sim7 } from "./sim7-add";
import { sim8 } from "./sim8-twins";
import { sim9 } from "./sim9-everyday";

type Make = (spec: string, simplified?: string[]) => HTMLElement;
const SIMS: Record<string, Make> = { 1: sim1, 2: sim2, 3: sim3, 4: sim4, 5: sim5, 6: sim6, 7: sim7, 8: sim8, 9: sim9 };

export function createSim(spec: string, o: { simplified?: string[] } = {}): HTMLElement {
  if (spec.includes("속도 더하기 계산기")) return sim7("계산기", o.simplified);
  if (spec.startsWith("공 실험")) return sim6("공 실험", o.simplified);
  if (spec.startsWith("비교 그림")) return compare(spec) ?? placeholder(spec);
  const parts = spec.split(/\+\s*(?=SIM-)/).map((p) => p.trim());
  const made = parts
    .map((p, k) => {
      const n = p.match(/SIM-(\d)/)?.[1];
      return n && SIMS[n] ? SIMS[n](p, k === parts.length - 1 ? o.simplified : undefined) : null;
    })
    .filter((x): x is HTMLElement => !!x);
  if (made.length === 1) return made[0];
  if (made.length > 1) return h("div", { class: "sim-group" }, made);
  return placeholder(spec);
}

/** 아직 그리지 않은 그림 자리 */
function placeholder(spec: string): HTMLElement {
  return h("div", { class: "sim" }, h("div", { class: "sim-title" }, spec.replace(/^비교 그림:\s*/, "비교 그림: ")), h("p", { class: "placeholder" }, "그림을 준비하고 있습니다."));
}
