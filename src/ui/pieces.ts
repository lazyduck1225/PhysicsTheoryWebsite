// 뼈대 문장 조각의 주소 (R-5 FR-X-09 ② 0.24): 조각은 이론 개요 페이지에 있다. #piece-n은 그 조각의 실험을 펼친 채 연다.
import type { Theory } from "../../content/types";
import { url } from "./dom";

/** k는 1부터 */
export const pieceHref = (t: Theory, k: number): string => url(`${t.id}/overview/#piece-${k}`);
