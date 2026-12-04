// 공통 틀 (screens.md 3절, R-6 C-07·C-08): 상단바 + 본문 + 하단 챕터 지도. 모바일은 챕터 지도만 상시 (D-18).
import type { Theory } from "../../content/types";
import { h, url } from "./dom";

export const SITE_NAME = "물리이론 시뮬레이터 사이트";

export interface LayoutOpts {
  theory?: Theory;
  /** 상단바에서 지금 페이지 */
  nav?: "formulas" | "glossary" | "about";
  /** 챕터 지도에서 지금 챕터 (1부터) */
  chapter?: number;
  /** 챕터 지도에서 강조할 챕터 (연결된 챕터, FR-N) */
  linked?: number[];
  wide?: boolean;
}

/** 페이지 틀을 만들고 본문 요소(main)를 돌려준다 */
export function layout(o: LayoutOpts): { main: HTMLElement; map: HTMLElement | null } {
  const t = o.theory;
  const navLink = (key: LayoutOpts["nav"], href: string, name: string) => h("a", { href, "aria-current": o.nav === key ? "page" : null }, name);
  const top = h(
    "header",
    { class: "topbar" },
    h("a", { class: "visually-hidden", href: "#main" }, "본문으로 건너뛰기"),
    h("a", { class: "brand", href: url("") }, SITE_NAME),
    t ? h("a", { class: "theory", href: url(`${t.id}/`) }, t.title) : null,
    h(
      "nav",
      { "aria-label": "사이트" },
      t ? navLink("formulas", url(`${t.id}/formulas/`), "수식 지도") : null,
      t ? navLink("glossary", url(`${t.id}/glossary/`), "용어집") : null,
      navLink("about", url("about/"), "검증 방식"),
    ),
  );
  const main = h("main", { id: "main", class: o.wide ? "wide" : null, tabindex: -1 });
  const map = t ? chapterMap(t, o) : null;
  document.body.replaceChildren(top, main, ...(map ? [map] : []));
  return { main, map };
}

function chapterMap(t: Theory, o: LayoutOpts): HTMLElement {
  const linked = new Set(o.linked ?? []);
  const list = h(
    "ol",
    { id: "chapter-map-list" },
    h("li", { class: "label", "aria-hidden": "true" }, "챕터"),
    t.chapters.map((c, k) =>
      h(
        "li",
        {},
        h(
          "a",
          {
            href: url(`${t.id}/ch/${c.slug}/`),
            class: linked.has(k + 1) ? "linked" : null,
            "aria-current": o.chapter === k + 1 ? "page" : null,
            title: c.title,
          },
          `${k + 1} ${c.title}`,
        ),
      ),
    ),
  );
  // 모바일 (D-18, NFR-R-03): 접힌 한 줄로 두고 누르면 펼친다. 넓은 화면에서는 버튼이 안 보이고 목록이 늘 펼쳐져 있다
  const here = o.chapter ? `${o.chapter}장 ${t.chapters[o.chapter - 1].title}` : "";
  const toggle = h(
    "button",
    { type: "button", class: "map-toggle", "aria-expanded": "false", "aria-controls": "chapter-map-list" },
    h("span", {}, `챕터 지도 (${t.chapters.length}장)`, here ? ` · 지금 ${here}` : ""),
    h("span", { class: "linked-count" }),
  );
  const arrow = h("span", { "aria-hidden": "true" }, " ▴");
  toggle.append(arrow);
  const nav = h("nav", { class: "chapter-map", "aria-label": "챕터 지도" }, toggle, list);
  const setOpen = (open: boolean) => {
    nav.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    arrow.textContent = open ? " ▾" : " ▴";
  };
  toggle.addEventListener("click", () => setOpen(!nav.classList.contains("open")));
  nav.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("open")) {
      setOpen(false);
      toggle.focus();
    }
  });
  countLinked(nav);
  return nav;
}

/** 접힌 바에 "이어진 장 n개"를 적는다 */
function countLinked(map: HTMLElement): void {
  const n = map.querySelectorAll("a.linked").length;
  const out = map.querySelector(".linked-count");
  if (out) out.textContent = n ? ` · 이어진 장 ${n}개` : "";
}

/** 챕터 지도의 강조를 바꾼다 (첫 화면에서 조각을 고를 때) */
export function setLinked(map: HTMLElement | null, chapters: number[]): void {
  if (!map) return;
  const set = new Set(chapters);
  map.querySelectorAll("a").forEach((a, k) => a.classList.toggle("linked", set.has(k + 1)));
  countLinked(map);
}

/** 이전 / 다음 */
export function pager(prev?: { href: string; label: string }, next?: { href: string; label: string }, middle?: Node): HTMLElement {
  return h(
    "nav",
    { class: "next-prev", "aria-label": "이전과 다음" },
    prev ? h("a", { class: "btn", href: prev.href, rel: "prev" }, `◀ ${prev.label}`) : h("span", {}),
    middle ?? null,
    next ? h("a", { class: "btn", href: next.href, rel: "next" }, `${next.label} ▶`) : h("span", {}),
  );
}
