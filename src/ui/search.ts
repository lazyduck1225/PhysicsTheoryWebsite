// 사이트 검색 (R-5 FR-W-14, R-6 DS-54): 장 제목 · 수식 · 용어. 서버도 라이브러리도 쓰지 않고, 찾은 말을 저장하거나 보내지 않는다.
import { theories } from "../../content/theories";
import type { Theory } from "../../content/types";
import { glossary } from "../glossary";
import { h, url } from "./dom";
import { chapterHref, formulaHref } from "./hrefs";

export interface Hit {
  kind: "장" | "수식" | "용어";
  title: string;
  sub: string;
  href: string;
}

const MAX = 8;
/** 강조 표시(R-2 CW-37)를 뺀 글 */
const plainText = (s: string): string => s.replace(/==|\*\*|[_[\]{}]/g, "");
/** 띄어쓰기와 대소문자, 강조 표시는 보지 않는다 */
const norm = (s: string): string => plainText(s).toLowerCase().replace(/\s/g, "");

export function searchIndex(list: readonly Theory[]): Hit[] {
  return list.flatMap((t) => [
    ...t.chapters.map((c, i): Hit => ({ kind: "장", title: `${i + 1}장 ${c.title}`, sub: c.sections[0]?.blocks.question ?? "", href: chapterHref(t, i + 1) })),
    ...t.formulas.map((f): Hit => ({ kind: "수식", title: `${f.code} ${f.name}`, sub: f.meaning, href: formulaHref(t.id, f.id) })),
    ...glossary(t).map((e): Hit => ({ kind: "용어", title: e.name, sub: e.plain, href: `${url(`${t.id}/glossary/`)}#${encodeURIComponent(e.name)}` })),
  ]);
}

/** 이름이 맞는 것을 먼저, 그다음 설명이 맞는 것 */
export function findHits(index: readonly Hit[], query: string): Hit[] {
  const q = norm(query);
  if (!q) return [];
  const byName = index.filter((x) => norm(x.title).includes(q));
  const bySub = index.filter((x) => !byName.includes(x) && norm(x.sub).includes(q));
  return [...byName, ...bySub].slice(0, MAX);
}

export function searchBox(): HTMLElement {
  let index: Hit[] | null = null;
  const input = h("input", { type: "search", class: "s-input", placeholder: "장, 수식, 용어 찾기", "aria-label": "장, 수식, 용어 찾기", autocomplete: "off", "aria-controls": "s-panel", "aria-expanded": "false", role: "combobox", "aria-haspopup": "true" });
  const panel = h("nav", { id: "s-panel", class: "s-panel", "aria-label": "검색 결과", hidden: true });
  const status = h("span", { class: "visually-hidden", role: "status" });
  const box = h("div", { class: "s-box", role: "search" }, input, panel, status);
  const show = (on: boolean) => {
    panel.hidden = !on;
    input.setAttribute("aria-expanded", String(on));
  };
  const render = () => {
    const q = input.value.trim();
    if (!q) {
      status.textContent = "";
      return show(false);
    }
    index ??= searchIndex(theories);
    const hits = findHits(index, q);
    status.textContent = hits.length ? `결과 ${hits.length}개` : "결과가 없습니다.";
    panel.replaceChildren(
      hits.length
        ? h("ul", {}, hits.map((x) => h("li", {}, h("a", { href: x.href }, h("span", { class: "s-kind" }, x.kind), h("span", { class: "s-title" }, x.title), h("span", { class: "s-sub" }, plainText(x.sub))))))
        : h("p", { class: "s-none" }, "결과가 없습니다. 더 짧은 낱말로 찾아보세요."),
    );
    show(true);
  };
  input.addEventListener("input", render);
  input.addEventListener("focus", render);
  // 같은 페이지의 다른 자리로 가는 결과도 있어서 누르면 닫는다
  panel.addEventListener("click", (e) => {
    if ((e.target as Element).closest("a")) show(false);
  });
  box.addEventListener("keydown", (e) => {
    const links = [...panel.querySelectorAll<HTMLElement>("a")];
    const at = links.indexOf(document.activeElement as HTMLElement);
    if (e.key === "Escape" && !panel.hidden) {
      e.preventDefault();
      input.focus();
      show(false);
    } else if (e.key === "ArrowDown" && links.length) {
      e.preventDefault();
      links[Math.min(at + 1, links.length - 1)].focus();
    } else if (e.key === "ArrowUp" && at >= 0) {
      e.preventDefault();
      (at === 0 ? input : links[at - 1]).focus();
    } else if (e.key === "Enter" && at < 0 && !e.isComposing) {
      links[0]?.click();
    }
  });
  document.addEventListener("click", (e) => {
    if (!box.contains(e.target as Node)) show(false);
  });
  box.addEventListener("focusout", (e) => {
    const to = e.relatedTarget as Node | null;
    if (to && !box.contains(to)) show(false);
  });
  return box;
}
