// 캐릭터 둘 (R-6 C-40, 0.20 시범): 땅 사람(회색 모자)과 기차 사람(주황 모자). 먹 2px 선 그림, 장식(aria-hidden).
// 뺄 때는 이 파일과 부르는 곳(blocks.ts, chapter.ts, notfound.ts)의 character(...)만 지우면 된다.
// 길이 수축을 "눈에 보이게 납작한 모습"으로 그리지 않는다 (R-4 SR-S-11): 두 사람은 늘 같은 비율이다.
import { s } from "./dom";

export type Who = "ground" | "train";
export type Mood = "think" | "wow" | "smile";

const MOUTH: Record<Mood, string> = {
  think: "M21 21.5 L26.5 20.5",
  wow: "M23.6 21.6 a1.4 1.6 0 1 0 0.01 0",
  smile: "M20.5 20.5 Q24 23.5 27.5 20.5",
};

export function character(who: Who, mood: Mood, size = 40): SVGSVGElement {
  // 땅 사람: 납작한 챙 모자 / 기차 사람: 앞챙이 있는 차장 모자
  const hat =
    who === "ground"
      ? s("path", { class: "chr-hat", d: "M14.5 12.5 Q24 3 33.5 12.5 Z M12.5 12.5 H35.5" })
      : s("path", { class: "chr-hat", d: "M15.5 11.5 V7 H32.5 V11.5 Z M15.5 11.5 H37" });
  return s(
    "svg",
    { class: `chr chr-${who}`, viewBox: "0 0 48 48", width: size, height: size, "aria-hidden": "true", focusable: "false" },
    // 몸통
    s("path", { class: "chr-body", d: "M13 46 Q13 30 24 30 Q35 30 35 46" }),
    // 목도리 (그림 색)
    s("path", { class: "chr-scarf", d: "M18.5 31.5 Q24 35 29.5 31.5" }),
    // 머리
    s("circle", { class: "chr-head", cx: 24, cy: 18, r: 9 }),
    s("circle", { class: "chr-eye", cx: 20.6, cy: 17, r: 1.3 }),
    s("circle", { class: "chr-eye", cx: 27.4, cy: 17, r: 1.3 }),
    s("path", { class: "chr-mouth", d: MOUTH[mood] }),
    hat,
  );
}
