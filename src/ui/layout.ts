// 공통 틀 (R-5 FR-W, R-6 C-12·C-17~C-20·DS-50~54, screens.md 3절):
// 상단바 두 줄 / [왼쪽 메뉴 │ 본문 │ 이 페이지 목차] / 푸터. 모바일은 왼쪽 메뉴가 서랍 (NFR-R-03).
// 화면 코드는 이론 이름을 모른다: 메뉴는 content/theories.ts의 theories·upcoming에서 만든다 (FR-X-01, FR-X-07).
import { readChapters } from "../progress";
import { SITE_NAME, site } from "../../content/site";
import { groups as groupDefs } from "../../content/groups";
import { theories, upcoming } from "../../content/theories";
import type { Theory } from "../../content/types";
import { h, url } from "./dom";
import { dropdown } from "./dropdown";
import { logoMark, wordmark } from "./logo";
import { reportLink } from "./report";
import { searchBox } from "./search";
import { watchSections } from "./spy";

export { SITE_NAME };

/** 모음 세 가지의 이름 */
const COLLECTIONS = { formulas: "수식집", glossary: "용어집", intuitions: "직관 모음" } as const;

export interface LayoutOpts {
  theory?: Theory;
  /** 상단바·왼쪽 메뉴에서 지금 페이지 */
  nav?: "formulas" | "glossary" | "intuitions" | "about" | "overview" | "group";
  /** 사이트 층 모음 페이지 (R-5 FR-X-12): 이론 없이 nav만 */
  site?: boolean;
  /** 묶음 개요 페이지의 묶음 이름 (FR-X-08) */
  group?: string;
  /** 왼쪽 메뉴에서 지금 챕터 (1부터) */
  chapter?: number;
  /** 왼쪽 메뉴에서 강조할 챕터 (연결된 챕터, FR-H-06) */
  linked?: number[];
  /** 경로 표시의 마지막 항목 (FR-W-03). 없으면 경로를 이론까지만 */
  here?: string;
  /** 사이트 홈: 왼쪽 메뉴·목차·경로 없이 전체 폭 (FR-X-05, FR-W-01) */
  home?: boolean;
}

export interface Frame {
  main: HTMLElement;
  /** 왼쪽 메뉴 (setLinked에 넘긴다) */
  map: HTMLElement | null;
  /** 본문 오른쪽 목차 자리 (setToc에 넘긴다). 비워 두어도 자리는 남아 본문 시작선이 같다 (DS-50) */
  toc: HTMLElement;
}

/** 페이지 틀을 만들고 본문·메뉴·목차 자리를 돌려준다 */
export function layout(o: LayoutOpts): Frame {
  const t = o.theory;
  const side = sideNav(o);
  const menuBtn = h(
    "button",
    { type: "button", class: "menu-btn", "aria-expanded": "false", "aria-controls": "side-nav" },
    h("span", { "aria-hidden": "true" }, "☰"),
    h("span", { class: "visually-hidden" }, "메뉴"),
  );
  const top = h(
    "header",
    { class: "topbar" },
    h("a", { class: "visually-hidden", href: "#main" }, "본문으로 건너뛰기"),
    h(
      "div",
      { class: "top-row" },
      o.home ? null : menuBtn,
      // 로고 (R-6 C-44): 그림은 aria-hidden, 링크 이름이 사이트 이름을 읽는다
      h("a", { class: "brand", href: url(""), "aria-label": SITE_NAME }, logoMark(), wordmark()),
      searchBox(),
    ),
    // 메뉴 넷은 모든 페이지에서 같다 (FR-W-07 0.42)
    h("nav", { class: "site-nav", "aria-label": "사이트" }, ...siteMenu(o)),
  );
  const main = h("main", { id: "main", tabindex: -1 });
  const crumbs = breadcrumb(o);
  const toc = h("aside", { class: "toc", "aria-label": "이 페이지 목차" });
  const shade = h("div", { class: "shade", hidden: true });
  // 본문은 흰 판으로 양옆 칸과 구분한다 (R-6 DS-07, DS-50)
  // 목차 자리는 비어 있어도 남긴다: 본문 시작선이 모든 페이지에서 같다 (DS-50 0.40)
  const page = o.home ? h("div", { class: "page home" }, main) : h("div", { class: "page" }, h("div", { class: "content" }, crumbs, main), toc);
  const shell = o.home ? h("div", { class: "shell home" }, page) : h("div", { class: "shell" }, side, page);
  document.body.replaceChildren(h("div", { class: "top-stack" }, top), shell, shade, footer());

  // 모바일 서랍 (NFR-R-03): 메뉴 버튼으로 열고, Esc·막·링크로 닫는다
  const setOpen = (open: boolean) => {
    document.body.classList.toggle("nav-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    shade.hidden = !open;
    if (open) side.querySelector<HTMLElement>("a")?.focus();
  };
  menuBtn.addEventListener("click", () => setOpen(!document.body.classList.contains("nav-open")));
  shade.addEventListener("click", () => setOpen(false));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && document.body.classList.contains("nav-open")) {
      setOpen(false);
      menuBtn.focus();
    }
  });
  return { main, map: t ? side : null, toc };
}

/** 상단바 사이트 메뉴 (FR-W-07 0.42, R-6 C-38·DS-54): 물리이론 ▾ · 수식집 · 용어집 · 직관 모음 */
function siteMenu(o: LayoutOpts): Node[] {
  const cur = (on: boolean) => (on ? "page" : null);
  const names = [...new Set([...theories.map((t) => t.group), ...upcoming.map((u) => u.group)])];
  const panel = names.map((g) => {
    const gr = groupDefs.find((x) => x.name === g);
    return h(
      "div",
      { class: "th-group" },
      h("p", { class: "th-group-name" }, g),
      h(
        "ul",
        {},
        // 묶음 개요가 맨 위 (FR-W-07 0.24)
        gr ? h("li", {}, h("a", { class: "th-group-link", href: url(`${gr.id}/`), "aria-current": cur(o.nav === "group" && o.group === g) }, `${g} 개요`)) : null,
        theories
          .filter((t) => t.group === g)
          .map((t) => h("li", {}, h("a", { href: url(`${t.id}/`), "aria-current": cur(o.theory?.id === t.id) }, h("span", {}, t.title), h("span", { class: "th-meta" }, `${t.chapters.length}장`)))),
        upcoming.filter((u) => u.group === g).map((u) => h("li", {}, h("span", { class: "th-soon" }, h("span", {}, u.title), h("span", { class: "badge" }, "준비 중")))),
      ),
    );
  });
  const siteLink = (key: "formulas" | "glossary" | "intuitions", label: string) =>
    // 이론별 모음·수식 카드에서는 그 모음에 속한다는 표시만 한다
    h("a", { href: url(`${key}/`), "aria-current": o.nav === key ? (o.site ? "page" : "true") : null }, label);
  const theoriesMenu = dropdown(site.theoriesHeading, "th-menu", panel);
  return [theoriesMenu, siteLink("formulas", "수식집"), siteLink("glossary", "용어집"), siteLink("intuitions", "직관 모음")];
}

/** 왼쪽 메뉴 (FR-W-02 0.42): 묶음 › 이론 › 배경, 개요, 챕터 */
function sideNav(o: LayoutOpts): HTMLElement {
  const linked = new Set(o.linked ?? []);
  const groups = [...new Set([...theories.map((t) => t.group), ...upcoming.map((u) => u.group)])];
  const item = (href: string, label: Node | string, current: boolean, cls?: string) =>
    h("li", {}, h("a", { href, class: cls ?? null, "aria-current": current ? "page" : null }, label));
  const tree = groups.map((g, gi) => {
    // 묶음 이름을 누르면 접고 편다 (FR-W-02). 접힘은 이 브라우저에만 기억한다
    const key = `nav-collapsed:${g}`;
    let collapsed = false;
    try {
      collapsed = localStorage.getItem(key) === "1";
    } catch {
      /* 저장소를 못 쓰면 늘 펼침 */
    }
    const listId = `nav-group-${gi}`;
    const arrow = h("span", { class: "arrow", "aria-hidden": "true" }, collapsed ? "▸" : "▾");
    const btn = h("button", { type: "button", class: "group-name", "aria-expanded": String(!collapsed), "aria-controls": listId }, arrow, g);
    const gr = groupDefs.find((x) => x.name === g);
    const list = h(
        "ul",
        { id: listId, hidden: collapsed },
        // 묶음 개요 (FR-X-08)
        gr ? h("li", { class: "theory-item" }, h("ul", { class: "pages" }, item(url(`${gr.id}/`), `${g} 개요`, o.nav === "group" && o.group === g))) : null,
        theories
          .filter((t) => t.group === g)
          .map((t) => {
            const isThis = o.theory?.id === t.id;
            const done = readChapters(t.id);
            return h(
              "li",
              { class: "theory-item" },
              h("a", { class: "theory-name", href: url(`${t.id}/`) }, t.title),
              h(
                "ul",
                { class: "pages" },
                // 배경·개요가 1장 위 두 항목 (FR-W-02 0.24, PC-06 맥락 먼저)
                item(url(`${t.id}/`), `${t.title} 배경`, isThis && !o.chapter && !o.nav),
                item(url(`${t.id}/overview/`), `${t.title} 개요`, isThis && o.nav === "overview"),
                t.chapters.map((c, k) =>
                  item(
                    url(`${t.id}/ch/${c.slug}/`),
                    h("span", {}, h("span", { class: "num" }, String(k + 1)), c.title, done.has(k + 1) ? h("span", { class: "read-mark", "aria-label": "읽음" }, " ✓") : null),
                    isThis && o.chapter === k + 1,
                    isThis && linked.has(k + 1) ? "chapter linked" : "chapter",
                  ),
                ),
              ),
            );
          }),
        upcoming
          .filter((u) => u.group === g)
          .map((u) => h("li", { class: "theory-item soon" }, h("span", { class: "theory-name" }, u.title), h("span", { class: "badge" }, "준비 중"))),
      );
    btn.addEventListener("click", () => {
      const open = list.hidden;
      list.hidden = !open;
      btn.setAttribute("aria-expanded", String(open));
      arrow.textContent = open ? "▾" : "▸";
      try {
        localStorage.setItem(key, open ? "0" : "1");
      } catch {
        /* 기억 못 해도 접기는 된다 */
      }
    });
    return h("li", { class: "group" }, btn, list);
  });
  return h("nav", { class: "side", id: "side-nav", "aria-label": "이론과 챕터" }, h("ul", {}, tree));
}

/** 경로 표시 (FR-W-03) */
function breadcrumb(o: LayoutOpts): HTMLElement | null {
  const t = o.theory;
  if (!t && !o.here) return null;
  const parts: Node[] = [];
  if (!t && o.group) parts.push(h("li", {}, o.group));
  if (t) {
    parts.push(h("li", {}, t.group));
    parts.push(h("li", {}, o.here ? h("a", { href: url(`${t.id}/`) }, t.title) : h("b", { "aria-current": "page" }, t.title)));
  }
  if (o.here) parts.push(h("li", {}, h("b", { "aria-current": "page" }, o.here)));
  return h("nav", { class: "crumbs", "aria-label": "지금 위치" }, h("ol", {}, parts));
}

/** 푸터 (FR-W-05). 한 줄 소개는 content/site.ts footerLead (0.20, 지금 목적) */
function footer(): HTMLElement {
  const year = new Date().getFullYear();
  return h(
    "footer",
    { class: "footer" },
    h(
      "div",
      { class: "footer-inner" },
      h(
        "div",
        { class: "footer-top" },
        h(
          "div",
          { class: "about" },
          // 사이트 이름도 워드마크로 (R-6 C-44): 그림은 aria-hidden, 읽는 이름은 숨긴 글자
          h("p", { class: "name" }, wordmark(), h("span", { class: "visually-hidden" }, SITE_NAME), h("span", { class: "badge" }, "시험판")),
          h("p", { class: "lead" }, site.footerLead),
        ),
        h(
          "nav",
          { "aria-label": "이론" },
          h("p", { class: "head" }, "이론"),
          h(
            "ul",
            {},
            theories.map((t) => h("li", {}, h("a", { href: url(`${t.id}/`) }, t.title))),
            upcoming.map((u) => h("li", {}, h("span", { class: "soon" }, `${u.title} (준비 중)`))),
          ),
        ),
        // 모아 보기: 이론 안에서도 사이트 전체 모음으로 가는 길 (FR-W-05 0.33)
        h(
          "nav",
          { "aria-label": "모아 보기" },
          h("p", { class: "head" }, "모아 보기"),
          h("ul", {}, (["formulas", "glossary", "intuitions"] as const).map((key) => h("li", {}, h("a", { href: url(`${key}/`) }, COLLECTIONS[key])))),
        ),
        // 틀린 곳 알리기 (FR-W-12). 소개·검증 방식 링크는 S-50을 내린 동안 뺀다 (FR-W-05 0.13 [보류])
        h("div", { class: "report" }, h("p", { class: "head" }, "이상한 데가 있습니까?"), h("p", {}, reportLink()), h("p", { class: "lead" }, site.report.note)),
      ),
      h(
        "div",
        { class: "footer-bottom" },
        h("p", {}, `© ${year} ${SITE_NAME} · 비영리 사이트입니다`),
        h("p", {}, site.reviewStatus),
      ),
    ),
  );
}

/** 왼쪽 메뉴의 연결 강조를 바꾼다 (첫 화면에서 조각을 고를 때) */
export function setLinked(map: HTMLElement | null, chapters: number[]): void {
  if (!map) return;
  const set = new Set(chapters);
  map.querySelectorAll("a.chapter").forEach((a, k) => a.classList.toggle("linked", set.has(k + 1)));
}

/** 이 페이지 목차 (FR-W-04 ①, C-18). 넓으면 본문 오른쪽, 좁으면 after 바로 뒤의 접힌 줄.
 * 항목은 절 제목만. 절이 둘보다 적으면 만들지 않는다 */
export function setToc(toc: HTMLElement, after: Element, items: { head: HTMLElement; label: string }[], onChange?: (i: number) => void): void {
  if (items.length < 2) return;
  const list = () => h("ol", {}, items.map((x) => h("li", {}, h("a", { href: `#${x.head.id}` }, x.label))));
  const side = list();
  const folded = list();
  const box = h("details", { class: "toc-inline" }, h("summary", {}, "이 페이지 목차"), h("nav", { "aria-label": "이 페이지 목차" }, folded));
  folded.addEventListener("click", (e) => {
    if ((e.target as Element).closest("a")) box.open = false;
  });
  toc.replaceChildren(h("p", { class: "toc-title", "aria-hidden": "true" }, "이 페이지 목차"), h("nav", { "aria-label": "이 페이지 목차" }, side));
  after.after(box);
  const mark = (k: number) => {
    for (const l of [side, folded]) l.querySelectorAll("a").forEach((a, i) => (i === k ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
  };
  mark(0);
  watchSections(
    items.map((x) => x.head),
    0,
    (k) => {
      mark(k);
      onChange?.(k);
    },
  );
}

/** 본문의 h2[id]로 목차를 만든다 (장이 아닌 페이지) */
export function tocFromHeads(f: Frame, after: Element, sel = "h2[id]"): void {
  setToc(f.toc, after, [...f.main.querySelectorAll<HTMLElement>(sel)].filter((e) => !e.closest("[hidden], .first-guide")).map((head) => ({ head, label: head.textContent ?? "" })));
}

/** 접힌 해설 (FR-W-04 ②, C-18): 절이나 실험 끝, 첫머리 아래의 접힌 줄 하나. 내용은 처음 펼칠 때 만든다 */
export function inlineRail(title: string, cards: () => { title: string; body: Node[] }[]): HTMLDetailsElement {
  const body = h("div", { class: "rail-body" });
  const box = h("details", { class: "rail-inline" }, h("summary", {}, title), body);
  box.addEventListener("toggle", () => {
    if (!box.open || body.childElementCount) return;
    body.append(
      ...cards()
        .filter((s) => s.body.length)
        .map((s) => h("section", { class: "rail-card" }, h("h3", {}, s.title), ...s.body)),
    );
  });
  return box;
}

/** 장 페이지 진행 막대 (FR-C-06, C-28): 상단바 아래쪽 안, 본문을 얼마나 읽었나 */
export function progressBar(main: HTMLElement): void {
  const bar = h("div", { class: "read-progress", role: "progressbar", "aria-label": "이 장을 읽은 정도", "aria-valuemin": "0", "aria-valuemax": "100" });
  document.body.append(bar);
  const update = () => {
    const r = main.getBoundingClientRect();
    const total = r.height - innerHeight;
    const p = total <= 0 ? 1 : Math.min(1, Math.max(0, -r.top / total));
    bar.style.setProperty("--p", `${p * 100}%`);
    bar.setAttribute("aria-valuenow", String(Math.round(p * 100)));
  };
  addEventListener("scroll", update, { passive: true });
  addEventListener("resize", update);
  update();
}

/** 이전 / 다음 */
export function pager(prev?: { href: string; label: string }, next?: { href: string; label: string }, middle?: Node): HTMLElement {
  return h(
    "nav",
    { class: "next-prev", "aria-label": "이전과 다음" },
    prev ? h("a", { class: "btn", href: prev.href, rel: "prev" }, `◀ ${prev.label}`) : h("span", {}),
    middle ?? null,
    next ? h("a", { class: "btn primary", href: next.href, rel: "next" }, `${next.label} ▶`) : h("span", {}),
  );
}

