// 기호 팝오버(FR-T-04)와 용어집의 "이 사이트에서 쓰는 말"(FR-T-03) (A3-11, IUSK-71).
// 원본은 R-3 docs/rules/glossary.md 2절 기호 표와 1절 "용어로 세우지 않는 것" 표. 여기를 고치기 전에 R-3을 먼저 고친다.
// 용어(T-01~T-13) 자체는 조각·챕터 섹션의 term에서 모은다 (src/glossary.ts).
import type { PlainWord, SymbolEntry } from "../types";

export const symbols: SymbolEntry[] = [
  { sym: "c", read: "씨", plain: "빛의 속도, 초속 약 30만 km (정확히 299,792,458 m/s)", unit: "m/s" },
  { sym: "v", read: "브이", plain: "상대가 나에 대해 움직이는 속도", unit: "c의 몇 배 (0~1)" },
  { sym: "v/c", read: "브이 나누기 씨", plain: "빛 속도의 몇 배인지", unit: "없음" },
  { sym: "γ", read: "감마", plain: "1/√(1 − v²/c²). 항상 1 이상", unit: "없음" },
  { sym: "Δt", read: "델타 티", plain: "바깥(움직임을 보는 쪽)에서 잰 시간 간격", unit: "초, 년" },
  { sym: "Δt₀", read: "델타 티 영", plain: "움직이는 쪽이 자기 시계로 잰 시간 간격", unit: "초, 년" },
  { sym: "L", read: "엘", plain: "바깥에서 잰 길이", unit: "m, 광년" },
  { sym: "L₀", read: "엘 영", plain: "멈춰 있을 때 잰 길이", unit: "m, 광년" },
  { sym: "t, x", read: "티, 엑스", plain: "땅(첫 번째 관찰자)이 잰 사건의 시각과 위치", unit: "년, 광년" },
  { sym: "t′, x′", read: "티 프라임, 엑스 프라임", plain: "기차(두 번째 관찰자)가 잰 같은 사건의 시각과 위치", unit: "년, 광년" },
  { sym: "u", read: "유", plain: "기차 안에서 잰 물체의 속도", unit: "c의 몇 배" },
  { sym: "w", read: "더블유", plain: "땅에서 잰 합성 속도", unit: "c의 몇 배" },
  { sym: "m", read: "엠", plain: "질량. 속도에 따라 변하지 않습니다", unit: "kg" },
  { sym: "p", read: "피", plain: "운동량 = γmv", unit: "kg·m/s" },
  { sym: "E", read: "이", plain: "에너지 = γmc²", unit: "J" },
  { sym: "Δx", read: "델타 엑스", plain: "두 사건 사이의 거리 (같은 사람이 잰 값)", unit: "광년" },
  {
    sym: "s",
    read: "에스",
    plain: "시공간 간격. s² = (cΔt)² − (Δx)². 일정한 속도로 두 사건을 모두 지나는 시계가 잰 시간과 같습니다",
    unit: "년",
  },
  { sym: "y", read: "와이", plain: "x와 직각인 또 하나의 위치 방향", unit: "광년" },
];

export const plainWords: PlainWord[] = [
  {
    concept: "고유 시간 (Δt₀)",
    siteWord: "자기 시계로 잰 시간",
    why: "교과서에서 쓰는 이름입니다. 새 말은 한 번에 하나만 꺼내려고, 3장에서는 시간 지연에만 이름을 붙였습니다.",
  },
  {
    concept: "고유 길이 (L₀)",
    siteWord: "멈춰 있을 때 잰 길이",
    why: "같은 이유입니다. 4장에서는 길이 수축에만 이름을 붙였습니다.",
  },
  {
    concept: "좌표계",
    siteWord: "기준과 자와 시계 (이 사이트에서는 \"재는 사람(관찰자)\")",
    why: "관찰자와 같은 것을 가리킵니다. 이름이 둘이 되지 않게 1장 첫 절에서 한 번만 밝힙니다.",
  },
  {
    concept: "관성계",
    siteWord: "흔들림 없이 일정하게 움직이는 사람(관찰자)",
    why: "개요와 1장에서 이미 쉬운 말로 풀어 썼습니다. 교과서 이름은 1장 첫 절에서 한 번만 밝힙니다.",
  },
  {
    concept: "시간꼴·빛꼴·공간꼴",
    siteWord: "닿을 수 있는 곳 · 빛으로만 닿는 곳 · 닿을 수 없는 곳",
    why: "같은 이유입니다. 5장 광원뿔 절에서는 광원뿔에만 이름을 붙였습니다. 교과서 이름은 설명 중에 한 번만 밝힙니다.",
  },
  {
    concept: "정지 에너지",
    siteWord: "멈춰 있을 때의 에너지 (mc²)",
    why: "같은 이유입니다. 7장에서는 운동량에만 이름을 붙였습니다.",
  },
  {
    concept: "질량",
    siteWord: "질량 (멈춰 있을 때 잰 값, 속도에 따라 변하지 않습니다)",
    why: "질량은 하나뿐입니다. 빨라질 때 커지는 건 에너지와 운동량입니다.",
  },
];
