// 이론 거르개 (R-5 FR-X-12, R-6 C-43): 사이트 전체 모음 페이지 맨 위 알약 칩 줄. "전체" + 이론마다, 준비 중은 누를 수 없음.
// 칩을 누르면 그 이론의 묶음만 보이고 나머지는 숨는다.
import { theories, upcoming } from "../../content/theories";
import { h } from "./dom";

export function theoryFilter(sections: Map<string, HTMLElement>): HTMLElement {
  const chips: HTMLButtonElement[] = [];
  const pick = (id: string) => {
    sections.forEach((el, key) => (el.hidden = id !== "all" && key !== id));
    chips.forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.id === id)));
  };
  const chip = (id: string, label: string) => {
    const b = h("button", { type: "button", class: "tf-chip", "aria-pressed": String(id === "all"), "data-id": id }, label);
    b.addEventListener("click", () => pick(id));
    chips.push(b);
    return b;
  };
  return h(
    "div",
    { class: "theory-filter", role: "group", "aria-label": "이론 고르기" },
    chip("all", "전체"),
    theories.map((t) => chip(t.id, t.title)),
    upcoming.map((u) => h("button", { type: "button", class: "tf-chip", disabled: true }, u.title, h("span", { class: "tf-soon" }, " 준비 중"))),
  );
}
