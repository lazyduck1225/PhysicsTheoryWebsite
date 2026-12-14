// 장 아이콘 (R-6 C-34 0.19): 장마다 하나인 "작은 무대". 어두운 정사각 타일 위 32×32 격자 그림.
// 색은 무대 짝 토큰만(CSS 클래스로 칠한다). 장식이라 aria-hidden. 물리 그림(FIG)은 아니지만
// 틀린 물리를 암시하지 않는다: 빛 선은 늘 45°, 움직이는 것의 세계선은 그보다 가파르다.
import { s } from "./dom";

/** [모양, 색, 경로]. 모양: line 선 / dash 점선 / fill 채움 / bar 굵은 막대 / mark 형광펜 */
type Part = ["line" | "dash" | "fill" | "bar" | "mark", "lime" | "light" | "moving" | "text" | "text2" | "ground", string];

const P: Record<string, Part[]> = {
  // 1 빛: 광원과 점선 화살표
  light: [
    ["fill", "lime", "M7 16m-2.6 0a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0-5.2 0"],
    ["dash", "light", "M12 16H22"],
    ["line", "light", "M20 11.5 25 16l-5 4.5"],
  ],
  // 2 번개 둘과 가운데서 만나는 빛
  bolts: [
    ["fill", "lime", "M8 4 5 11h3l-2 6 5.5-8.5H8.5L10.5 4Z"],
    ["fill", "lime", "M24 4l3 7h-3l2 6-5.5-8.5h3L21.5 4Z"],
    ["dash", "light", "M7 23h6"],
    ["dash", "light", "M25 23h-6"],
    ["fill", "moving", "M16 23m-2.4 0a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0-4.8 0"],
  ],
  // 3 시계: 주황 바늘
  clock: [
    ["line", "text", "M16 5.5a10.5 10.5 0 1 0 0 21 10.5 10.5 0 0 0 0-21Z"],
    ["line", "moving", "M16 16V9.5"],
    ["line", "moving", "M16 16l4.5 2.5"],
  ],
  // 4 자 위의 짧아진 주황 막대 (움직이는 것)
  ruler: [
    ["line", "ground", "M5 20h22v6H5Z"],
    ["line", "ground", "M9 20v2.5M13 20v3.5M17 20v2.5M21 20v3.5M25 20v2.5"],
    ["bar", "moving", "M11 12h11"],
    ["line", "text2", "M4 10h3M5 14h3"],
  ],
  // 5 시공간: 축, 빛 45° 점선, 그보다 가파른 주황 세계선
  grid: [
    ["line", "ground", "M7 5v20h20"],
    ["dash", "light", "M7 25 25 7"],
    ["line", "moving", "M7 25 14 5"],
  ],
  // 6 두 사람: 땅에 남은 쪽(회색), 떠난 쪽(주황)
  twins: [
    ["line", "ground", "M10.5 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z"],
    ["line", "ground", "M5.5 26v-4.5a5 5 0 0 1 10 0V26"],
    ["line", "moving", "M21.5 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z"],
    ["line", "moving", "M16.5 26v-4.5a5 5 0 0 1 10 0V26"],
  ],
  // 7 돌멩이와 반짝임
  stone: [
    ["line", "ground", "M6 23c0-4.5 3.5-7.5 8-7.5s9 2 9 5.5-3.5 4.5-8 4.5-9-.5-9-2.5Z"],
    ["line", "lime", "M22 5v5M19.5 7.5h5M10 6l1.5 3M27 13l-3 1.5M6 12l2.5 1"],
  ],
  // 첫 화면: 형광펜 친 문장
  sentence: [
    ["line", "text", "M6 9h20M6 23h17"],
    ["mark", "lime", "M6 16h15"],
  ],
};

export function chapterIcon(name: string | undefined, size = 24): SVGSVGElement {
  const parts = P[name ?? ""] ?? P.sentence;
  return s(
    "svg",
    { class: "ch-icon", viewBox: "0 0 32 32", width: size, height: size, "aria-hidden": "true", focusable: "false" },
    s("rect", { class: "ch-icon-bg", width: 32, height: 32 }),
    s(
      "g",
      { transform: "translate(2.4 2.4) scale(.85)" },
      parts.map(([kind, color, d]) => s("path", { d, class: `ci-${kind} ci-${color}` })),
    ),
  );
}
