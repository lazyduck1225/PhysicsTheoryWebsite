// 공통 틀 (R-5 FR-W, R-6 C-12·C-17~C-20·DS-50~52, screens.md 3절):
// 상단바 / [왼쪽 메뉴 │ 본문 │ 오른쪽 보조 칸] / 푸터. 모바일은 왼쪽 메뉴가 서랍 (NFR-R-03).
// 화면 코드는 이론 이름을 모른다: 메뉴는 content/theories.ts의 theories·upcoming에서 만든다 (FR-X-01, FR-X-07).
import { readChapters } from "../progress";
import { SITE_NAME, site } from "../../content/site";
import { groups as groupDefs } from "../../content/groups";
import { theories, upcoming } from "../../content/theories";
import type { Theory } from "../../content/types";
import { h, url } from "./dom";
import { dropdown } from "./dropdown";
import { chapterIcon } from "./icons";
import { logoMark, wordmark } from "./logo";
import { reportLink } from "./report";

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
    // 로고 (R-6 C-44): 그림은 aria-hidden, 링크 이름이 사이트 이름을 읽는다
    h("a", { class: "brand", href: url(""), "aria-label": SITE_NAME }, logoMark(), wordmark()),
    h(
      "nav",
      { "aria-label": "사이트" },
      // 사이트 층 (FR-W-07 0.21): 이론 ▾ · 수식집 · 용어집 · 직관 모음(사이트 전체 모음, FR-X-12)
      // 검증 방식·소개는 S-50을 내린 동안 뺀다 (FR-W-07 0.13 [보류]). 상단바 v 알약은 없앴다 (FR-S-14 0.21)
      ...siteMenu(o),
    ),
  );
  // 이론 층 (FR-W-09): 이론에 속한 페이지에서만 상단바 아래 이론 줄
  const bar = t ? theoryBar(t, o) : null;
  document.documentElement.classList.toggle("has-tbar", !!bar);
  const main = h("main", { id: "main", class: o.wide ? "wide" : null, tabindex: -1 });
  const crumbs = breadcrumb(o);
  const rail = h("aside", { class: "rail", "aria-label": "해설", hidden: true });
  const shade = h("div", { class: "shade", hidden: true });
  // 본문은 흰 판으로 양옆 칸과 구분한다 (R-6 DS-07, DS-50)
  // 해설 칸은 왼쪽 메뉴와 짝을 이루는 오른쪽 고정 칸이다 (R-6 DS-50, C-18 0.10)
  const page = o.home ? h("div", { class: "page home" }, main) : h("div", { class: "page" }, h("div", { class: "content" }, crumbs, main));
  const shell = o.home ? h("div", { class: "shell home" }, page) : h("div", { class: o.wide ? "shell wide" : "shell" }, side, page, rail);
  document.body.replaceChildren(h("div", { class: "top-stack" }, top, bar), shell, shade, footer());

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

/** 상단바 사이트 메뉴 (FR-W-07 0.24, R-6 C-38·DS-54): 물리이론 ▾ · 수식집 · 용어집 · 직관 모음 */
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
    h("a", { class: "wide-only", href: url(`${key}/`), "aria-current": cur(!!o.site && o.nav === key) }, label);
  const theoriesMenu = dropdown(site.theoriesHeading, "th-menu", panel);
  // 같은 이름은 한 화면에 한 번 (FR-W-07 0.33): 이론 안에서는 왼쪽 메뉴·이론 줄이 그 이론 것을 맡는다
  if (o.theory) return [theoriesMenu];
  return [theoriesMenu, siteLink("formulas", "수식집"), siteLink("glossary", "용어집"), siteLink("intuitions", "직관 모음")];
}

/** 이론 줄 (FR-W-09, R-6 C-41): 이론 이름 · 장 목록 ▾ · 수식집 · 용어집 · 직관 모음 (모두 그 이론 범위) */
function theoryBar(t: Theory, o: LayoutOpts): HTMLElement {
  const done = readChapters(t.id);
  const cur = (on: boolean) => (on ? "page" : null);
  const row = (href: string, icon: string | undefined, num: string, title: string, on: boolean, read: boolean) =>
    h("li", {}, h("a", { href, "aria-current": cur(on) }, chapterIcon(icon, 20), h("span", { class: "num" }, num), title, read ? h("span", { class: "read-mark", "aria-label": "읽음" }, " ✓") : null));
  const chapters = dropdown("장 목록", "ch-menu", [
    h(
      "ol",
      {},
      row(url(`${t.id}/`), "sentence", "", `${t.title} 배경`, !o.chapter && !o.nav, false),
      row(url(`${t.id}/overview/`), "sentence", "", `${t.title} 개요`, o.nav === "overview", false),
      t.chapters.map((c, k) => row(url(`${t.id}/ch/${c.slug}/`), c.icon, String(k + 1), c.title, o.chapter === k + 1, done.has(k + 1))),
    ),
  ]);
  const link = (key: "formulas" | "glossary" | "intuitions", label: string) => h("a", { href: url(`${t.id}/${key}/`), "aria-current": cur(o.nav === key) }, label);
  return h(
    "nav",
    { class: "theory-bar", "aria-label": `${t.title} 메뉴` },
    h(
      "div",
      { class: "theory-bar-inner" },
      h("a", { class: "tb-name", href: url(`${t.id}/`), "aria-current": cur(!o.chapter && !o.nav) }, h("span", { class: "tb-group" }, t.group), t.title),
      h("div", { class: "tb-links" }, chapters, link("formulas", "수식집"), link("glossary", "용어집"), link("intuitions", "직관 모음")),
    ),
  );
}

/** 왼쪽 메뉴 (FR-W-02 0.24): 묶음 › 이론 › 배경, 개요, 챕터, 수식집, 용어집, 직관 모음 */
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
                // 이론 밖 페이지에서는 상단바에 있는 이름이라 상단바가 줄어드는 폭에서만 보인다 (FR-W-07 0.33)
                (["formulas", "glossary", "intuitions"] as const).map((key) => {
                  const li = item(url(`${t.id}/${key}/`), COLLECTIONS[key], isThis && o.nav === key);
                  if (!o.theory) li.classList.add("narrow-only");
                  return li;
                }),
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

/** 좁은 화면(64rem 아래)의 해설 (FR-W-04 0.37): 절이나 실험 끝에 접힌 줄 하나. 넓은 화면에서는 오른쪽 칸이 있으니 숨는다.
 * 내용은 처음 펼칠 때 만든다 */
export function inlineRail(title: string, cards: () => { title: string; body: Node[] }[]): HTMLDetailsElement {
  document.body.classList.add("has-inline-rail");
  const body = h("div", { class: "rail-body" });
  const box = h("details", { class: "rail-inline" }, h("summary", {}, title), body);
  const fill = () => {
    if (body.childElementCount) return;
    body.append(...cards().filter((s) => s.body.length).map((s) => h("section", { class: "rail-card" }, h("h3", {}, s.title), ...s.body)));
  };
  box.addEventListener("toggle", () => {
    if (box.open) fill();
  });
  return box;
}

/** 접힌 해설을 펼치고 주석 n으로 간다 */
export function openInlineNote(box: HTMLDetailsElement, n: number): void {
  const go = () => {
    const el = box.querySelector<HTMLElement>(`[data-note="${n}"]`);
    el?.scrollIntoView({ block: "center" });
    el?.focus({ preventScroll: true });
  };
  if (box.open) return go();
  // 내용은 toggle 때 채워진다. 그 다음에 찾아간다
  box.addEventListener("toggle", go, { once: true });
  box.open = true;
}

/** 해설 칸이 오른쪽에 나와 있는 폭인가 */
export const railBeside = (): boolean => WIDE?.matches ?? true;

/** 해설 칸 주석을 연다: 좁은 화면에서는 접힌 상자를 펼치고 그 주석으로 간다 */
export function openRailNote(rail: HTMLElement, n: number): void {
  const box = rail.querySelector<HTMLDetailsElement>("details.rail-box");
  if (box) box.open = true;
  const el = rail.querySelector<HTMLElement>(`#fn-${n}`);
  if (!el) return;
  el.scrollIntoView({ block: "nearest" });
  el.focus({ preventScroll: true });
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

