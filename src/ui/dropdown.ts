// 상단 목록 버튼 (R-6 C-38): 누르면 아래로 흰 판이 펼쳐지고, Esc·바깥 누름으로 닫힌다. 초점은 버튼으로 돌아간다.
import { h } from "./dom";

let seq = 0;

export function dropdown(label: string, cls: string, panelKids: Node[]): HTMLElement {
  const id = `dd-${++seq}`;
  const btn = h("button", { type: "button", class: `dd-btn ${cls}-btn`, "aria-expanded": "false", "aria-controls": id }, label, h("span", { "aria-hidden": "true" }, " ▾"));
  const panel = h("div", { id, class: `dd-panel ${cls}`, hidden: true }, ...panelKids);
  const wrap = h("div", { class: `dd-wrap ${cls}-wrap` }, btn, panel);
  const open = (v: boolean) => {
    panel.hidden = !v;
    btn.setAttribute("aria-expanded", String(v));
  };
  btn.addEventListener("click", () => open(panel.hidden === true));
  document.addEventListener("click", (e) => {
    if (!panel.hidden && !wrap.contains(e.target as Node)) open(false);
  });
  wrap.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !panel.hidden) {
      open(false);
      btn.focus();
    }
  });
  return wrap;
}
