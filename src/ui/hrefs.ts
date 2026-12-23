// 페이지 주소 (sitemap.md). 화면 부품 없이 주소만 쓰는 곳에서도 불러올 수 있게 따로 둔다.
import type { Theory } from "../../content/types";
import { url } from "./dom";

/** 수식 페이지 주소. 속도 합성만 주소 이름이 다르다 */
export const formulaSlug = (id: string): string => (id === "add" ? "velocity-add" : id);
export const formulaHref = (theoryId: string, id: string): string => url(`${theoryId}/formulas/${formulaSlug(id)}/`);
/** 장 주소. n은 1부터 */
export const chapterHref = (t: Theory, n: number): string => url(`${t.id}/ch/${t.chapters[n - 1]?.slug}/`);
