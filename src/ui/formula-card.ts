// 수식 카드 S-20 (R-5 FR-F, R-6 C-14·C-15, screens.md 7절). 탭: 읽기 · 따라가기 · 돌려보기 · 연결.
// 읽기는 기호 → 항 → 식 전체 세 층 (FR-F-02·08). 항 브래킷은 켜고 끌 수 있다 (가리고 말해 보기, R-7 V-10).
import type { Formula, Theory } from "../../content/types";
import { createSim } from "../sims";
import { h, url } from "./dom";
import { bracedTex, termLabel, exprEl, inlineMath, mathEl, toTex } from "./math";
import { rich } from "./terms";

/** 수식 페이지 주소 (sitemap.md). 속도 합성만 주소 이름이 다르다 */
export const formulaSlug = (id: string): string => (id === "add" ? "velocity-add" : id);
export const formulaHref = (theoryId: string, id: string): string => url(`${theoryId}/formulas/${formulaSlug(id)}/`);

const CH_SLUG = (t: Theory, n: number) => t.chapters[n - 1]?.slug;
export const chapterHref = (t: Theory, n: number): string => url(`${t.id}/ch/${CH_SLUG(t, n)}/`);

let uid = 0;

/** 탭 묶음 (WAI-ARIA tabs). 패널은 처음 열 때 만든다 */
function tabs(items: { name: string; make: () => Node }[]): HTMLElement {
  const id = `tabs-${++uid}`;
  const list = h("div", { class: "tabs", role: "tablist" });
  const panels: HTMLElement[] = [];
  const buttons = items.map((it, k) => {
    const b = h("button", { type: "button", role: "tab", id: `${id}-t${k}`, "aria-controls": `${id}-p${k}`, "aria-selected": String(k === 0), tabindex: k === 0 ? 0 : -1 }, it.name);
    const p = h("div", { role: "tabpanel", id: `${id}-p${k}`, "aria-labelledby": `${id}-t${k}`, hidden: k !== 0 });
    panels.push(p);
    return b;
  });
  const made = new Set<number>();
  const open = (k: number, focus = false) => {
    buttons.forEach((b, j) => {
      b.setAttribute("aria-selected", String(j === k));
      b.tabIndex = j === k ? 0 : -1;
      panels[j].hidden = j !== k;
    });
    if (!made.has(k)) {
      panels[k].append(items[k].make());
      made.add(k);
    }
    if (focus) buttons[k].focus();
  };
  buttons.forEach((b, k) => {
    b.addEventListener("click", () => open(k));
    b.addEventListener("keydown", (e) => {
      const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (d) open((k + d + items.length) % items.length, true);
    });
  });
  list.append(...buttons);
  open(0);
  return h("div", {}, list, panels);
}

/** 읽기: 기호 → 항 → 식 전체 */
function readTab(f: Formula): HTMLElement {
  const wrap = h("div", {});
  if (f.symbols?.length) {
    const items = f.symbols.map((s) => h("li", {}, inlineMath(toTex(s.sym)), " ", s.plain));
    let at = -1;
    const stepBtn = h("button", { type: "button", class: "btn" }, "한 기호씩 ▶");
    stepBtn.addEventListener("click", () => {
      at = (at + 1) % items.length;
      items.forEach((li, k) => li.classList.toggle("on", k === at));
    });
    wrap.append(h("h3", {}, "기호 하나씩"), h("ul", { class: "symbols" }, items), h("div", { class: "btn-row" }, stepBtn));
  }
  if (f.groups?.length) {
    // 묶음을 하나씩 골라 식 위에 브래킷 하나로 보인다. 전부 한꺼번에 두르면 분수·근호 안에서 서로 겹친다 (C-14)
    const parts = f.groups.map((g) => g.part);
    const { found } = bracedTex(f.expr, parts);
    let sel = Math.max(0, found.indexOf(true));
    let on = true;
    const shown = h("div", { class: "groups-shown" });
    const rows = f.groups.map((g, k) => {
      const btn = h(
        "button",
        { type: "button", class: "group-row", "aria-pressed": "false" },
        h("span", { class: "num" }, termLabel(k)),
        h("span", {}, inlineMath(toTex(g.part)), " ", h("span", { class: "plain" }, g.plain), " ", h("span", { class: "muted" }, `0.6c에서 ${g.at06}`), found[k] ? null : h("span", { class: "muted" }, " (식 안에서는 다른 꼴로 들어 있습니다)")),
      );
      btn.addEventListener("click", () => {
        sel = k;
        render();
      });
      return btn;
    });
    const list = h("ol", { class: "groups" }, rows.map((r) => h("li", {}, r)));
    const render = () => {
      shown.replaceChildren(on ? mathEl(bracedTex(f.expr, parts, sel).tex, { display: true, spoken: f.spoken, big: true }) : exprEl(f.expr, f.spoken, true));
      rows.forEach((r, k) => r.setAttribute("aria-pressed", String(k === sel)));
      list.querySelectorAll(".plain").forEach((el) => el.classList.toggle("hidden", !on));
    };
    const toggleBtn = h("button", { type: "button", class: "btn", "aria-pressed": "false" }, "뜻 가리고 말해 보기");
    toggleBtn.addEventListener("click", () => {
      on = !on;
      toggleBtn.setAttribute("aria-pressed", String(!on));
      render();
    });
    render();
    wrap.append(h("h3", {}, "묶음마다 뜻"), h("p", { class: "muted" }, "아래 묶음을 누르면 식 위에 그 부분이 표시됩니다."), shown, list, h("div", { class: "btn-row" }, toggleBtn));
  }
  wrap.append(h("h3", {}, "식 전체가 말하는 것"), h("p", { class: "meaning" }, rich(f.meaning)));
  return wrap;
}

/** 따라가기: 계산 순서(내 숫자로) + 극한 + 어디서 나왔나 */
function followTab(f: Formula): HTMLElement {
  const wrap = h("div", {});
  if (f.calc?.length) {
    const list = h("ol", { class: "calc" });
    const fill = (steps = f.calc!) => list.replaceChildren(...steps.map((s) => h("li", {}, s.label, " → ", h("span", { class: "value" }, s.value))));
    fill();
    wrap.append(h("h3", {}, "계산 순서 (0.6c에서)"), list);
    if (f.calcAt) {
      const head = wrap.querySelector("h3")!;
      const input = h("input", { type: "number", min: 0, max: 0.999, step: 0.01, value: 0.6, inputmode: "decimal", "aria-label": "내 숫자로: 속도 (빛 속도의 몇 배)", style: "width:6rem" });
      const note = h("span", { class: "muted", "aria-live": "polite" });
      input.addEventListener("input", () => {
        const v = Number(input.value);
        if (!(v >= 0 && v < 1)) {
          note.textContent = v >= 1 ? " 빛의 속도 이상은 넣을 수 없습니다." : "";
          return;
        }
        note.textContent = "";
        head.textContent = `계산 순서 (${v}c에서)`;
        fill(f.calcAt!(v));
      });
      wrap.append(h("p", {}, h("label", {}, "내 숫자로: v = ", input, " c"), note));
    }
  }
  if (f.limits) wrap.append(h("h3", {}, "값을 끝까지 밀면"), h("p", {}, f.limits));
  if (f.steps?.length) {
    const n = f.steps.length;
    wrap.append(
      h(
        "details",
        {},
        h("summary", {}, `어디서 나왔나 (${n}단계)`),
        h(
          "div",
          { class: "steps" },
          f.steps.map((s, k) =>
            h(
              "section",
              { class: "step" },
              h("div", { class: "n" }, `${k + 1} / ${n}`, s.outOfScope ? h("span", { class: "badge" }, " ⊘ 이 사이트 범위 밖: 결과와 이유만") : null),
              exprEl(s.expr),
              h(
                "dl",
                {},
                h("div", {}, h("dt", {}, "무엇이 바뀌었나"), h("dd", {}, s.changed)),
                h("div", {}, h("dt", {}, "왜 그래도 되나"), h("dd", {}, s.why)),
                h("div", {}, h("dt", {}, "0.6c에서"), h("dd", {}, s.at06)),
              ),
            ),
          ),
        ),
      ),
    );
  }
  return wrap;
}

/** 연결: 어디서 오고 어디로 가나, 나오는 곳, 흔한 착각 */
function linkTab(f: Formula, t: Theory): HTMLElement {
  const byId = new Map(t.formulas.map((x) => [x.id, x]));
  return h(
    "div",
    {},
    f.links?.length
      ? [
          h("h3", {}, "이어지는 수식"),
          h(
            "ul",
            {},
            f.links.map((l) => {
              const to = byId.get(l.to);
              return h("li", {}, to ? h("a", { href: formulaHref(t.id, to.id) }, `${to.code} ${to.name}`) : l.to, ": ", l.relation);
            }),
          ),
          h("p", {}, h("a", { href: url(`${t.id}/formulas/`) }, "수식집에서 한눈에 보기")),
        ]
      : null,
    f.misconception ? [h("h3", {}, "가장 흔한 착각"), h("p", { class: "misconception" }, f.misconception)] : null,
  );
}

/** 수식 카드 하나. compact면 머리와 한 줄 의미, 열기 링크만 (챕터 끝 요약) */
export function formulaCard(f: Formula, t: Theory, o: { compact?: boolean } = {}): HTMLElement {
  const header = h(
    "header",
    {},
    h("span", { class: "code" }, f.code),
    h("h2", { class: "name" }, f.name),
    exprEl(f.expr, f.spoken, !o.compact),
    h("p", { class: "meaning" }, rich(f.meaning)),
  );
  if (o.compact) return h("article", { class: "formula-card compact" }, header, h("a", { class: "btn", href: formulaHref(t.id, f.id) }, "수식 카드 열기"));
  const items = [
    { name: "읽기", make: () => readTab(f) },
    { name: "따라가기", make: () => followTab(f) },
    ...(f.sim ? [{ name: "돌려보기", make: () => createSim(f.sim!) }] : []),
    { name: "연결", make: () => linkTab(f, t) },
  ];
  const where = f.chapters?.length
    ? h("footer", { class: "muted" }, "나오는 곳: ", f.chapters.map((n, k) => [k ? ", " : "", h("a", { href: chapterHref(t, n) }, `${n}장 ${t.chapters[n - 1]?.title ?? ""}`)]))
    : null;
  return h("article", { class: "formula-card" }, header, tabs(items), where);
}
