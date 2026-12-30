// 사이트에 실린 이론 목록. 새 이론은 여기 한 줄 추가.
import { specialRelativity } from "./special-relativity";
import type { Theory, UpcomingTheory } from "./types";

export const theories: Theory[] = [specialRelativity];

/** 준비 중인 이론: 홈 장 목록 아래 한 줄과 묶음 개요에만 (R-5 FR-X-07 0.44, FR-G). 만들기 시작하면 여기서 빼고 theories에 넣는다 */
// teaser: R-4 특수상대론 6절 일반상대론 뼈대 문장 초안 (A6-1) [물리 검증]
export const upcoming: UpcomingTheory[] = [
  { group: "상대성이론", title: "일반상대성이론", teaser: "중력은 끌어당기는 힘이 아니라, 질량이 시공간을 휘게 만든 결과입니다. 특수상대성이론을 읽고 나면 이어서 볼 수 있습니다." },
];
