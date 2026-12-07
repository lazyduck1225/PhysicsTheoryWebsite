// S-20 수식 카드 페이지와 S-30 수식 지도 (R-5 FR-F, FR-M, screens.md 7~8절).
// 수식 지도는 데이터의 mapRow(줄)와 links(선)만 보고 그린다 (화면 코드는 이론 이름을 모른다, FR-X-01). 공통 v 슬라이더로 모든 노드가 같이 바뀐다 (FR-M-04).
import type { Theory } from "../../content/types";
import { h, s, url } from "../ui/dom";
import { chapterHref, formulaCard, formulaHref, formulaSlug } from "../ui/formula-card";
import { layout, pager, setRail } from "../ui/layout";
import { collectionRail, railFor } from "../ui/rail";
import { exprStack } from "../ui/math";
import { fix } from "../ui/num";

export function formulaPage(t: Theory, slug: string): void {
  const k = t.formulas.findIndex((f) => formulaSlug(f.id) === slug);
  const f = t.formulas[k];
  const { main, rail } = layout({ theory: t, nav: "formulas", linked: f.chapters, here: `${f.code} ${f.name}` });
  setRail(rail, railFor(t, { formulas: (f.links ?? []).map((l) => l.to), chapters: f.chapters, chaptersTitle: "이 수식이 나오는 장" }));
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
  const { main, rail } = layout({ theory: t, nav: "formulas", wide: true, here: "수식 지도" });
  setRail(rail, collectionRail(t, "formulas"));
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

  const items = new Map<string, HTMLElement>();
  for (const f of t.formulas) {
    const val = h("div", { class: "val", "aria-live": "off" });
    vals.set(f.id, val);
    items.set(
      f.id,
      h(
        "div",
        { class: "item", "data-id": f.id },
        h("a", { class: "node", href: formulaHref(t.id, f.id) }, h("b", {}, `${f.code} ${f.name}`), exprStack(f.expr, f.spoken), h("div", {}, f.meaning), val),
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
      ),
    );
  }
  // 줄(mapRow)마다 나란히 놓는다. mapRow가 없으면 데이터 순서대로 한 줄에 하나씩
  const rows = new Map<number, HTMLElement[]>();
  t.formulas.forEach((f, k) => {
    const r = f.mapRow ?? 100 + k;
    rows.set(r, [...(rows.get(r) ?? []), items.get(f.id)!]);
  });
  const lines = s("svg", { class: "fmap-lines", "aria-hidden": "true" });
  const map = h(
    "div",
    { class: "fmap" },
    lines,
    [...rows.keys()].sort((a, b) => a - b).map((r) => h("div", { class: rows.get(r)!.length === 1 ? "tier solo" : "tier", style: `--n:${rows.get(r)!.length}` }, rows.get(r)!)),
  );
  // 이어진 두 수식 사이에 선을 긋는다 (한 쌍에 하나). 넓은 화면에서만 보인다
  const pairs: [string, string][] = [];
  const seen = new Set<string>();
  for (const f of t.formulas)
    for (const l of f.links ?? []) {
      const key = [f.id, l.to].sort().join("|");
      if (!byId.has(l.to) || seen.has(key)) continue;
      seen.add(key);
      pairs.push([f.id, l.to]);
    }
  // 바로 아래 줄로 이어지는 쌍과 같은 줄의 이웃만 선으로 긋는다. 두 줄 넘게 건너뛰는 연결은 카드 속 목록으로만 보인다
  const rowOf = new Map(t.formulas.map((f, k) => [f.id, f.mapRow ?? 100 + k]));
  const drawn = pairs.filter(([a, b]) => Math.abs(rowOf.get(a)! - rowOf.get(b)!) <= 1);
  const drawLines = () => {
    const box = map.getBoundingClientRect();
    lines.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
    lines.replaceChildren(
      ...drawn.map(([a, b]) => {
        const [up, down] = rowOf.get(a)! <= rowOf.get(b)! ? [a, b] : [b, a];
        // 위 카드는 목록까지 포함한 아래 끝에서, 아래 카드는 수식 상자 위 끝으로
        const ra = items.get(up)!.getBoundingClientRect();
        const na = items.get(up)!.querySelector(".node")!.getBoundingClientRect();
        const rb = items.get(down)!.querySelector(".node")!.getBoundingClientRect();
        const x1 = na.left + na.width / 2 - box.left;
        const x2 = rb.left + rb.width / 2 - box.left;
        const same = rowOf.get(a) === rowOf.get(b);
        const y1 = (same ? na.top + na.height / 2 : ra.bottom) - box.top;
        const y2 = (same ? rb.top + rb.height / 2 : rb.top) - box.top;
        const my = (y1 + y2) / 2;
        const d = same ? `M${x1},${y1} L${x2},${y2}` : `M${x1},${y1} C${x1},${my} ${x2},${my} ${x2},${y2}`;
        return s("path", { d, "data-a": a, "data-b": b, class: "stroke-line", fill: "none", "stroke-width": 2 });
      }),
    );
  };
  // 수식에 마우스를 올리거나 초점이 가면 이어진 선을 강조한다
  const hl = (id: string | null) => lines.querySelectorAll("path").forEach((p) => p.classList.toggle("on", !!id && (p.dataset.a === id || p.dataset.b === id)));
  for (const [id, el] of items) {
    el.addEventListener("mouseenter", () => hl(id));
    el.addEventListener("mouseleave", () => hl(null));
    el.addEventListener("focusin", () => hl(id));
    el.addEventListener("focusout", () => hl(null));
  }
  new ResizeObserver(drawLines).observe(map);

  main.append(
    h("h1", {}, "수식 지도"),
    h("p", {}, "이 이론의 수식은 이렇게 이어집니다. 속도를 바꾸면 모든 수식의 값이 같이 바뀝니다. 수식을 누르면 수식 카드가 열립니다."),
    h("div", { class: "controls" }, h("div", { class: "v-label" }, out), range),
    map,
  );
  update();
}
