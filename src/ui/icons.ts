// 장 아이콘 (R-6 C-34): 장마다 하나인 단순한 선 그림. 장식이라 aria-hidden. 물리 그림(FIG)이 아니다.
// 24×24 격자, 선 1.75 둥근 끝, currentColor. 장 데이터의 icon 이름으로 고른다.
import { s } from "./dom";

const P: Record<string, string[]> = {
  // 1 빛: 점선 화살표
  light: ["M3 12h3", "M8.5 12h3", "M14 12h3", "M16 8l4 4-4 4"],
  // 2 번개 둘
  bolts: ["M7 3 4 11h4l-2 7 6-9H8l2-6Z", "M17 6l-2 5h3l-1.5 5 4-6h-3l1.5-4Z"],
  // 3 시계
  clock: ["M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z", "M12 7v5l3 2"],
  // 4 자
  ruler: ["M3 15 15 3l6 6L9 21Z", "M7 11l2 2", "M10 8l1.5 1.5", "M13 5l2 2"],
  // 5 모눈과 45° 선
  grid: ["M4 4v16h16", "M4 12h16", "M12 4v16", "M4 20 20 4"],
  // 6 두 사람
  twins: ["M8 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z", "M16 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z", "M4 21v-6a4 4 0 0 1 8 0v6", "M12 21v-6a4 4 0 0 1 8 0v6"],
  // 7 돌멩이와 반짝임
  stone: ["M4 18c0-4 3-7 7-7s8 2 8 5-3 4-7 4-8-.5-8-2Z", "M17 3v4", "M15 5h4", "M8 5l1 2", "M5 9l2 1"],
  // 첫 화면: 형광펜 문장
  sentence: ["M4 7h16", "M4 12h10", "M4 17h13", "M16 10h5v4h-5Z"],
};

export function chapterIcon(name: string | undefined, size = 24): SVGSVGElement {
  return s(
    "svg",
    { class: "ch-icon", viewBox: "0 0 24 24", width: size, height: size, "aria-hidden": "true", focusable: "false" },
    (P[name ?? ""] ?? P.sentence).map((d) => s("path", { d })),
  );
}
