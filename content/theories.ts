// 사이트에 실린 이론 목록. 새 이론은 여기 한 줄 추가.
import { specialRelativity } from "./special-relativity";
import type { Theory, UpcomingTheory } from "./types";

export const theories: Theory[] = [specialRelativity];

/** 준비 중인 이론: 왼쪽 메뉴에 이름만 (R-5 FR-X-07, FR-G). 만들기 시작하면 여기서 빼고 theories에 넣는다 */
export const upcoming: UpcomingTheory[] = [{ group: "상대성이론", title: "일반상대성이론" }];
