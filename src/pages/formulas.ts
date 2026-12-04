// S-20 수식 카드 페이지와 S-30 수식 지도 (R-5 FR-F, FR-M, screens.md 7~8절).
// 수식 지도는 데이터의 links만 보고 그린다 (화면 코드는 이론 이름을 모른다, FR-X-01). 공통 v 슬라이더로 모든 노드가 같이 바뀐다 (FR-M-04).
import type { Theory } from "../../content/types";
import { h, url } from "../ui/dom";
import { chapterHref, formulaCard, formulaHref, formulaSlug } from "../ui/formula-card";
import { layout, pager } from "../ui/layout";
import { exprEl } from "../ui/math";
import { fix } from "../ui/num";

export function formulaPage(t: Theory, slug: string): void {
  const k = t.formulas.findIndex((f) => formulaSlug(f.id) === slug);
  const f = t.formulas[k];
  const { main } = layout({ theory: t, nav: "formulas", linked: f.chapters });
  const prev = t.formulas[k - 1];
  const next = t.formulas[k + 1];
  main.append(
    h("p", {}, h("a", { href: url(`${t.id}/formulas/`) }, "← 수식 지도")),
    formulaCard(f, t),
    pager(
      prev ? { href: formulaHref(t.id, prev.id), label: `${prev.code} ${prev.name}` } : undefined,
      next ? { href: formulaHref(t.id, next.id), label: `${next.code} ${next.name}` } : undefined,
    ),
  );
}

export function formulaMapPage(t: Theory): void {
  const { main } = layout({ theory: t, nav: "formulas", wide: true });
  const byId = new Map(t.formulas.map((f) => [f.id, f]));
  let v = 0.6;
  const vals = new Map<string, HTMLElement>();
  const out = h("span", {}, `공통 속도 ${fix(v, 3)}c`);
  const range = h("input", { type: "range", min: 0, max: 0.99, step: 0.01, value: v, "aria-label": "모든 수식에 넣는 속도 (빛 속도의 몇 배)" });
  const update = () => {
    out.textContent = `공통 속도 ${fix(v, 3)}c`;
    for (const f of t.formulas) vals.get(f.id)!.textContent = f.valueAt?.(v) ?? "";
  };
  range.addEventListener("input", () => {
    v = Number(range.value);
    update();
  });

  const nodes = t.formulas.map((f) => {
    const val = h("div", { class: "val", "aria-live": "off" });
    vals.set(f.id, val);
    return h(
      "div",
      { class: "row" },
      h("a", { class: "node", href: formulaHref(t.id, f.id) }, h("b", {}, `${f.code} ${f.name}`), exprEl(f.expr, f.spoken), h("div", {}, f.meaning), val),
      f.links?.length
        ? h(
            "ul",
            { class: "edge" },
            f.links.map((l) => {
              const to = byId.get(l.to);
              return h("li", {}, "→ ", to ? h("a", { href: formulaHref(t.id, to.id) }, to.code) : l.to, ` ${l.relation}`);
            }),
          )
        : null,
      f.chapters?.length ? h("div", { class: "muted" }, "나오는 곳: ", f.chapters.map((n, i) => [i ? ", " : "", h("a", { href: chapterHref(t, n) }, `${n}장`)])) : null,
    );
  });
  main.append(
    h("h1", {}, "수식 지도"),
    h("p", {}, "이 이론의 수식은 이렇게 이어져요. 속도를 바꾸면 모든 수식의 값이 같이 바뀌어요. 수식을 누르면 수식 카드가 열려요."),
    h("div", { class: "controls" }, h("div", { class: "v-label" }, out), range),
    h("div", { class: "fmap" }, nodes),
  );
  update();
}
