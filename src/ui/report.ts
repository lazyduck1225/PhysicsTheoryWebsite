// 틀린 곳 알리기 (R-5 FR-W-12): 지금 페이지 이름과 주소를 미리 적은 GitHub 이슈 쓰기 주소. 창구는 content/site.ts report 한 곳.
// 읽는 사람의 정보(읽은 장, 브라우저 등)는 넣지 않는다.
import { SITE_NAME, site } from "../../content/site";
import { h } from "./dom";

/** 이슈 쓰기 주소. page = 페이지 이름, address = 페이지 주소 */
export function reportHref(page: string, address: string): string {
  const q = new URLSearchParams({ title: `틀린 곳: ${page}`, body: `페이지: ${address}\n\n${site.report.template}\n` });
  return `${site.report.href}?${q}`;
}

/** 링크. 누르는 순간의 절 주소(#)까지 담는다 */
export function reportLink(label: string = site.report.label): HTMLAnchorElement {
  const now = () => reportHref(document.title.replace(` · ${SITE_NAME}`, ""), location.origin + location.pathname + location.hash);
  const a = h("a", { href: now(), target: "_blank", rel: "noopener" }, label, h("span", { class: "visually-hidden" }, " (새 탭)"));
  const refresh = () => (a.href = now());
  a.addEventListener("pointerdown", refresh);
  a.addEventListener("focus", refresh);
  return a;
}
