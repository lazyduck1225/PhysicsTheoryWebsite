// 공통 틀 (R-5 FR-W, R-6 C-12·C-17~C-20·DS-50~52, screens.md 3절):
// 상단바 / [왼쪽 메뉴 │ 본문 │ 오른쪽 보조 칸] / 푸터. 모바일은 왼쪽 메뉴가 서랍 (NFR-R-03).
// 화면 코드는 이론 이름을 모른다: 메뉴는 content/theories.ts의 theories·upcoming에서 만든다 (FR-X-01, FR-X-07).
import { readChapters } from "../progress";
import { site } from "../../content/site";
import { groups as groupDefs } from "../../content/groups";
import { theories, upcoming } from "../../content/theories";
import type { Theory } from "../../content/types";
import { h, s as svg, url } from "./dom";
import { getV, onV, setV, V_MAX, vLabel } from "./speed";
import { chapterIcon } from "./icons";

export const SITE_NAME = "물리이론 시뮬레이터 사이트";

export interface LayoutOpts {
  theory?: Theory;
  /** 상단바·왼쪽 메뉴에서 지금 페이지 */
  nav?: "formulas" | "glossary" | "intuitions" | "about" | "overview" | "group";
  /** 묶음 개요 페이지의 묶음 이름 (FR-X-08) */
  group?: string;
  /** 왼쪽 메뉴에서 지금 챕터 (1부터) */
  chapter?: number;
  /** 왼쪽 메뉴에서 강조할 챕터 (연결된 챕터, FR-H-06) */
  linked?: number[];
  /** 경로 표시의 마지막 항목 (FR-W-03). 없으면 경로를 이론까지만 */
  here?: string;
  wide?: boolean;
  /** 사이트 홈: 왼쪽 메뉴·보조 칸·경로 없이 전체 폭 (FR-X-05, FR-W-01) */
  home?: boolean;
}

export interface Frame {
  main: HTMLElement;
  /** 왼쪽 메뉴 (setLinked에 넘긴다) */
  map: HTMLElement | null;
  /** 오른쪽 보조 칸 (setRail에 넘긴다). 쓰지 않는 페이지는 비워 두면 숨는다 */
  rail: HTMLElement;
}

/** 페이지 틀을 만들고 본문·메뉴·보조 칸을 돌려준다 */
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
    o.home ? null : menuBtn,
    h("a", { class: "brand", href: url("") }, logo(), h("span", { class: "brand-name" }, SITE_NAME)),
    h(
      "nav",
      { "aria-label": "사이트" },
      // 사이트 메뉴 (FR-W-07 0.17): 장 목록 · 수식집 · 직관 모음 · 용어집. 대상은 지금 이론, 홈에서는 첫 이론
      // 검증 방식·소개는 S-50을 내린 동안 뺀다 (FR-W-07 0.13 [보류])
      ...siteMenu(o),
    ),
    vPill(),
  );
  const main = h("main", { id: "main", class: o.wide ? "wide" : null, tabindex: -1 });
  const crumbs = breadcrumb(o);
  const rail = h("aside", { class: "rail", "aria-label": "해설", hidden: true });
  const shade = h("div", { class: "shade", hidden: true });
  // 본문은 흰 판으로 양옆 칸과 구분한다 (R-6 DS-07, DS-50)
  // 해설 칸은 왼쪽 메뉴와 짝을 이루는 오른쪽 고정 칸이다 (R-6 DS-50, C-18 0.10)
  const page = o.home ? h("div", { class: "page home" }, main) : h("div", { class: "page" }, h("div", { class: "content" }, crumbs, main));
  const shell = o.home ? h("div", { class: "shell home" }, page) : h("div", { class: o.wide ? "shell wide" : "shell" }, side, page, rail);
  document.body.replaceChildren(top, shell, shade, footer());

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
  return { main, map: t ? side : null, rail };
}

/** 상단바 사이트 메뉴 (FR-W-07, R-6 C-38·DS-54) */
function siteMenu(o: LayoutOpts): Node[] {
  const t = o.theory ?? theories[0];
  if (!t) return [];
  const done = readChapters(t.id);
  const cur = (on: boolean) => (on ? "page" : null);
  const btn = h("button", { type: "button", class: "ch-menu-btn", "aria-expanded": "false", "aria-controls": "ch-menu" }, "장 목록", h("span", { "aria-hidden": "true" }, " ▾"));
  const row = (href: string, icon: string | undefined, num: string, title: string, on: boolean, read: boolean) =>
    h("li", {}, h("a", { href, "aria-current": cur(on) }, chapterIcon(icon, 20), h("span", { class: "num" }, num), title, read ? h("span", { class: "read-mark", "aria-label": "읽음" }, " ✓") : null));
  const panel = h(
    "div",
    { id: "ch-menu", class: "ch-menu", hidden: true },
    h(
      "ol",
      {},
      row(url(`${t.id}/`), "sentence", "", "첫 화면", o.theory?.id === t.id && !o.chapter && !o.nav, false),
      t.chapters.map((c, k) => row(url(`${t.id}/ch/${c.slug}/`), c.icon, String(k + 1), c.title, o.theory?.id === t.id && o.chapter === k + 1, done.has(k + 1))),
    ),
  );
  const wrap = h("div", { class: "ch-menu-wrap" }, btn, panel);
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
  const isThis = o.theory?.id === t.id;
  return [
    wrap,
    h("a", { class: "wide-only", href: url(`${t.id}/formulas/`), "aria-current": cur(isThis && o.nav === "formulas") }, "수식집"),
    h("a", { class: "wide-only", href: url(`${t.id}/intuitions/`), "aria-current": cur(isThis && o.nav === "intuitions") }, "직관 모음"),
    h("a", { class: "wide-only", href: url(`${t.id}/glossary/`), "aria-current": cur(isThis && o.nav === "glossary") }, "용어집"),
  ];
}

/** 왼쪽 메뉴 (FR-W-02): 묶음 › 이론 › 첫 화면, 챕터, 수식 지도, 용어집 */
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
                item(url(`${t.id}/overview/`), `${t.title} 개요`, isThis && o.nav === "overview"),
                item(url(`${t.id}/`), "첫 화면", isThis && !o.chapter && !o.nav),
                t.chapters.map((c, k) =>
                  item(
                    url(`${t.id}/ch/${c.slug}/`),
                    h("span", {}, h("span", { class: "num" }, String(k + 1)), c.title, done.has(k + 1) ? h("span", { class: "read-mark", "aria-label": "읽음" }, " ✓") : null),
                    isThis && o.chapter === k + 1,
                    isThis && linked.has(k + 1) ? "chapter linked" : "chapter",
                  ),
                ),
                item(url(`${t.id}/formulas/`), "수식집", isThis && o.nav === "formulas"),
                item(url(`${t.id}/glossary/`), "용어집", isThis && o.nav === "glossary"),
                item(url(`${t.id}/intuitions/`), "직관 모음", isThis && o.nav === "intuitions"),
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
          h("p", { class: "name" }, `${SITE_NAME}(가제)`, h("span", { class: "badge" }, "시험판")),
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
        // 사이트 링크 칸은 S-50을 내린 동안 뺀다 (FR-W-05 0.13 [보류])
      ),
      h(
        "div",
        { class: "footer-bottom" },
        h("p", {}, `© ${year} ${SITE_NAME}(가제) · 돈을 받지 않고 만듭니다`),
        h("p", {}, "전공자 감수 전입니다."),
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

/** 넓은 화면(64rem 이상)에서는 해설 칸이 늘 펼쳐져 있고, 좁으면 본문 끝 접힌 상자다 (R-5 FR-W-04, R-6 C-18) */
const WIDE = typeof matchMedia === "function" ? matchMedia("(min-width: 64rem)") : null;

/** 오른쪽 해설 칸 내용을 바꾼다 (FR-W-04). 흰 카드 묶음으로 보인다 (C-18). 빈 목록이면 숨긴다.
 * about은 지금 해설하는 자리(예: "3. 빛시계로 재 보기"). 접힘 상태는 바꿀 때마다 유지한다 */
export function setRail(rail: HTMLElement, cards: { title: string; body: Node[] }[], about?: string): void {
  const shown = cards.filter((s) => s.body.length);
  let box = rail.querySelector<HTMLDetailsElement>("details.rail-box");
  if (!box) {
    box = h("details", { class: "rail-box" }, h("summary", {}, "이 부분 해설"), h("p", { class: "rail-about" }), h("div", { class: "rail-body" })) as HTMLDetailsElement;
    rail.replaceChildren(h("p", { class: "rail-title" }, "해설"), box);
    const sync = () => {
      if (WIDE?.matches) box!.open = true;
    };
    sync();
    WIDE?.addEventListener("change", sync);
  }
  const ab = box.querySelector<HTMLElement>(".rail-about")!;
  ab.textContent = about ?? "";
  ab.hidden = !about;
  box.querySelector(".rail-body")!.replaceChildren(...shown.map((s) => h("section", { class: "rail-card" }, h("h2", {}, s.title), ...s.body)));
  rail.hidden = shown.length === 0;
  rail.parentElement?.classList.toggle("has-rail", !rail.hidden);
}

/** 해설 칸 주석을 연다: 좁은 화면에서는 접힌 상자를 펼치고 그 주석으로 간다 */
export function openRailNote(rail: HTMLElement, n: number): void {
  const box = rail.querySelector<HTMLDetailsElement>("details.rail-box");
  if (box) box.open = true;
  const el = rail.querySelector<HTMLElement>(`#fn-${n}`);
  if (!el) return;
  el.scrollIntoView({ block: "nearest" });
  el.focus({ preventScroll: true });
}

/** 장 페이지 진행 막대 (FR-C-06, C-28): 상단바 바로 아래, 본문을 얼마나 읽었나 */
export function progressBar(main: HTMLElement): void {
  const bar = h("div", { class: "read-progress", role: "progressbar", "aria-label": "이 장을 읽은 정도", "aria-valuemin": "0", "aria-valuemax": "100" });
  document.body.append(bar);
  const update = () => {
    const r = main.getBoundingClientRect();
    const total = r.height - innerHeight;
    const p = total <= 0 ? 1 : Math.min(1, Math.max(0, -r.top / total));
    bar.style.transform = `scaleX(${p})`;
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

/** 표지 (R-6 DS-54): 정사각 안에 세로 세계선(먹), 빛의 45° 점선(보라), 움직이는 점(주황) */
function logo(): SVGSVGElement {
  return svg(
    "svg",
    { class: "logo", viewBox: "0 0 24 24", width: 24, height: 24, "aria-hidden": "true", focusable: "false" },
    svg("rect", { x: 1, y: 1, width: 22, height: 22, rx: 4, class: "logo-frame" }),
    svg("line", { x1: 8, y1: 4, x2: 8, y2: 20, class: "logo-world" }),
    svg("line", { x1: 8, y1: 20, x2: 20, y2: 8, class: "logo-light" }),
    svg("circle", { cx: 15, cy: 11, r: 2.2, class: "logo-dot" }),
  );
}


/** v 알약 (R-6 C-31, R-5 FR-S-14): 지금 전역 속도. 누르면 슬라이더 팝오버. 시뮬레이터가 있는 페이지에서만 보인다(.has-v) */
function vPill(): HTMLElement {
  const self = {};
  const num = h("span", { class: "v-num" }, vLabel(getV()));
  const btn = h(
    "button",
    { type: "button", class: "v-pill", "aria-expanded": "false", "aria-controls": "v-pop" },
    h("i", { class: "v-sym" }, "v"),
    " ",
    num,
    h("span", { class: "visually-hidden" }, " 속도 바꾸기"),
  );
  const range = h("input", { type: "range", min: 0, max: V_MAX, step: 0.01, value: getV(), "aria-label": "이 페이지의 속도 (빛 속도의 몇 배)" });
  const copied = h("span", { class: "v-copied", "aria-live": "polite" });
  const copy = h("button", { type: "button", class: "text-btn" }, "링크 복사");
  const pop = h(
    "div",
    { id: "v-pop", class: "v-pop", hidden: true },
    h("p", {}, "이 페이지의 시뮬레이터가 같은 속도를 씁니다."),
    range,
    h("p", { class: "v-pop-foot" }, copy, copied),
  );
  const open = (on: boolean) => {
    pop.hidden = !on;
    btn.setAttribute("aria-expanded", String(on));
    if (on) range.focus();
  };
  btn.addEventListener("click", () => open(pop.hidden === true));
  pop.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      open(false);
      btn.focus();
    }
  });
  document.addEventListener("click", (e) => {
    if (!pop.hidden && !wrap.contains(e.target as Node)) open(false);
  });
  range.addEventListener("input", () => {
    num.textContent = vLabel(Number(range.value));
    setV(Number(range.value), self);
  });
  onV(self, (v) => {
    num.textContent = vLabel(v);
    range.value = String(v);
  });
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      copied.textContent = "복사했습니다";
    } catch {
      copied.textContent = "주소창의 링크를 복사하세요";
    }
  });
  const wrap = h("div", { class: "v-wrap" }, btn, pop);
  return wrap;
}
