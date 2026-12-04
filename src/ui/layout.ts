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
  return h(
    "nav",
    { class: "chapter-map", "aria-label": "챕터 지도" },
    h(
      "ol",
      {},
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
    ),
  );
}

/** 챕터 지도의 강조를 바꾼다 (첫 화면에서 조각을 고를 때) */
export function setLinked(map: HTMLElement | null, chapters: number[]): void {
  if (!map) return;
  const set = new Set(chapters);
  map.querySelectorAll("a").forEach((a, k) => a.classList.toggle("linked", set.has(k + 1)));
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
