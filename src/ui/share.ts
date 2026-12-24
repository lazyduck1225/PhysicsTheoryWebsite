// 링크 보내기 (R-5 FR-W-13): 공유 창이 있으면 열고, 없으면 주소를 복사한다. 외부 서비스로는 아무것도 보내지 않는다.
import { h } from "./dom";

/** 주소를 복사하고 결과를 out에 적는다 */
export async function copyLink(href: string, out: HTMLElement): Promise<void> {
  try {
    await navigator.clipboard.writeText(href);
    out.textContent = "복사했습니다";
  } catch {
    out.textContent = "주소창의 링크를 복사하세요";
  }
}

/** 절 번호와 속도 값을 뺀 이 페이지 주소 */
export const pageLink = (loc: { origin: string; pathname: string }): string => loc.origin + loc.pathname;

export function shareButton(label: string): HTMLElement {
  const out = h("span", { class: "share-done", role: "status" });
  const b = h("button", { type: "button", class: "btn" }, label);
  b.addEventListener("click", async () => {
    const link = pageLink(location);
    const touch = matchMedia("(pointer: coarse)").matches;
    if (!touch || !navigator.share) return copyLink(link, out);
    try {
      await navigator.share({ title: document.title, url: link });
    } catch (e) {
      // 사람이 공유 창을 닫은 것은 실패가 아니다
      if ((e as Error).name !== "AbortError") await copyLink(link, out);
    }
  });
  return h("p", { class: "share-line" }, b, out);
}
