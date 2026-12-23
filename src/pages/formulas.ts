// S-20 수식 카드 페이지와 S-30 수식 지도 (R-5 FR-F, FR-M, screens.md 7~8절).
// 수식 지도는 데이터의 mapRow(줄)와 links(선)만 보고 그린다 (화면 코드는 이론 이름을 모른다, FR-X-01). 전역 v로 모든 노드가 같이 바뀐다 (FR-M-04). 손잡이는 지도 바로 위 속도 막대 (FR-S-14·FR-M-07 0.21, R-6 C-31).
import type { Theory } from "../../content/types";
import { h, s, url } from "../ui/dom";
import { formulaCard } from "../ui/formula-card";
import { chapterHref, formulaHref, formulaSlug } from "../ui/hrefs";
import { still } from "../figures/stills";
import { layout, pager, setRail } from "../ui/layout";
import { basicsRail, railFor } from "../ui/rail";
import { circled, exprStack, inlineMath, toTex } from "../ui/math";
import { getV, onV, setV, V_MAX, vLabel } from "../ui/speed";
import { theories } from "../../content/theories";
import { theoryFilter } from "../ui/theory-filter";
import { rich } from "../ui/terms";
import { pieceHref } from "../ui/pieces";

export function formulaPage(t: Theory, slug: string): void {
  const k = t.formulas.findIndex((f) => formulaSlug(f.id) === slug);
  const f = t.formulas[k];
  const { main, rail } = layout({ theory: t, nav: "formulas", linked: f.chapters, here: `${f.code} ${f.name}` });
  setRail(rail, railFor(t, { formulas: (f.links ?? []).map((l) => l.to), formulasTitle: "이 식과 이어지는 수식" }), `${f.code} ${f.name}`);
  const prev = t.formulas[k - 1];
  const next = t.formulas[k + 1];
  main.append(
    h("p", {}, h("a", { href: url(`${t.id}/formulas/`) }, "← 수식집")),
    formulaCard(f, t),
    pager(
      prev ? { href: formulaHref(t.id, prev.id), label: `${prev.code} ${prev.name}` } : undefined,
      next ? { href: formulaHref(t.id, next.id), label: `${next.code} ${next.name}` } : undefined,
    ),
  );
}

export function formulaMapPage(t: Theory): void {
  const { main, rail } = layout({ theory: t, nav: "formulas", wide: true, here: "수식집" });
  setRail(rail, basicsRail(t, "formulas"));
  const byId = new Map(t.formulas.map((f) => [f.id, f]));
  // 지도 값은 전역 v를 따르고, 지도 위 속도 막대로 바꾼다 (FR-S-14 0.21, C-31)
  let v = getV();
  const vals = new Map<string, HTMLElement>();
  const update = () => {
    for (const f of t.formulas) vals.get(f.id)!.textContent = f.valueAt?.(v) ?? "";
  };
  const bar = speedBar(vals, (nv) => {
    v = nv;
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
        h("a", { class: "node", href: `#f-${f.id}` }, f.still ? still(f.still, { v }) : null, h("b", {}, `${f.code} ${f.name}`), exprStack(f.expr, f.spoken), h("div", {}, rich(f.meaning)), val),
        f.links?.length
          ? h(
              "ul",
              { class: "edge" },
              f.links.map((l) => {
                const to = byId.get(l.to);
                return h("li", {}, "→ ", to ? h("a", { href: `#f-${to.id}` }, to.code) : l.to, ` ${l.relation}`);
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

  // 수식마다 항목 (FR-M-07, C-25): 한 줄 뜻 / 답하는 질문 / 기호 / 첫 화면 문장 / 나오는 장 / 0.6c / 카드 링크
  const entry = (f: Theory["formulas"][number]) => {
    const pieces = t.pieces.map((p, k) => [p, k] as const).filter(([p]) => p.formulas.includes(f.id));
    const rows: [string, Node | (Node | string)[] | string][] = [
      ["답하는 질문", f.answers],
      ["기호", f.symbols?.length ? f.symbols.map((y, i) => [i ? " · " : "", inlineMath(toTex(y.sym)), " ", y.plain]).flat() : "식 안의 기호는 수식 카드에서 봅니다"],
      ["한 문장에서", pieces.length ? pieces.map(([p, k], i) => [i ? ", " : "", h("a", { href: pieceHref(t, k + 1) }, `${circled(k)} "${p.text.trim()}"`)]).flat() : "문장에 직접 나오지 않고, 장에서 이어집니다"],
      ["나오는 장", f.chapters?.length ? f.chapters.map((n, i) => [i ? ", " : "", h("a", { href: chapterHref(t, n) }, `${n}장 ${t.chapters[n - 1].title}`)]).flat() : "—"],
      ["0.6c에서", f.valueAt ? f.valueAt(0.6) : "—"],
    ];
    return h(
      "article",
      { class: "fentry", id: `f-${f.id}` },
      h("h3", {}, h("span", { class: "code" }, f.code), ` ${f.name}`),
      exprStack(f.expr, f.spoken),
      h("p", { class: "mean" }, rich(f.meaning)),
      h("dl", {}, rows.map(([dt, dd]) => [h("dt", {}, dt), h("dd", {}, dd)])),
      h("a", { href: formulaHref(t.id, f.id) }, `${f.code} 수식 카드에서 읽기·따라가기·돌려보기 →`),
    );
  };
  // 핵심 수식(F1~F5, 홈 숫자와 같은 기준)과 함께 보는 식을 나눈다 (FR-M-07 0.20)
  const isCore = (f: Theory["formulas"][number]) => /^F\d$/.test(f.code);
  const core = t.formulas.filter(isCore);
  const extra = t.formulas.filter((f) => !isCore(f));

  main.append(
    h("h1", {}, "수식집"),
    h(
      "p",
      {},
      `핵심 수식 ${core.length}개와, 그 수식을 이해하는 데 함께 보는 식 ${extra.length}개를 모았습니다. 위 지도는 수식이 서로 어떻게 이어지는지, 아래 항목은 수식마다 무슨 질문에 답하는지 보여 줍니다. 지도 속 값은 바로 위 속도 막대의 v를 따릅니다.`,
    ),
    bar,
    clockNote(),
    map,
    h("h2", { id: "entries" }, `핵심 수식 ${core.length}개`),
    ...core.map(entry),
    ...(extra.length ? [h("h2", { id: "entries-extra" }, `함께 보는 식 ${extra.length}개`)] : []),
    ...extra.map(entry),
  );
  update();
}

/** 시계 그림의 단순화 (R-5 FR-S-12 0.36) */
const clockNote = (): HTMLElement => h("p", { class: "still-note" }, "막대를 밀면 그림이 모두 같이 바뀝니다. 움직이는 시계는 폭도 짧게 재지지만 그림에서는 그대로 그렸습니다.");

/** 속도 막대 (R-6 C-31, FR-S-14 0.21): 지금 v + 슬라이더 + 이 속도로 링크 복사 */
function speedBar(self: object, onChange: (v: number) => void): HTMLElement {
  const num = h("output", { class: "sb-num" }, vLabel(getV()));
  const range = h("input", { type: "range", min: 0, max: V_MAX, step: 0.01, value: getV(), "aria-label": "속도 v (빛 속도의 몇 배)" });
  const copied = h("span", { class: "sb-copied", "aria-live": "polite" });
  const copy = h("button", { type: "button", class: "text-btn" }, "이 속도로 링크 복사");
  range.addEventListener("input", () => {
    const nv = Number(range.value);
    num.textContent = vLabel(nv);
    setV(nv, self);
    onChange(nv);
  });
  onV(self, (nv) => {
    num.textContent = vLabel(nv);
    range.value = String(nv);
    onChange(nv);
  });
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      copied.textContent = "복사했습니다";
    } catch {
      copied.textContent = "주소창의 링크를 복사하세요";
    }
  });
  return h("div", { class: "speed-bar" }, h("span", { class: "sb-head" }, h("i", { class: "v-sym" }, "v"), " = ", num), range, h("span", { class: "sb-foot" }, copy, copied));
}

/** 사이트 전체 수식집 (R-5 FR-X-12): 이론마다 수식 목록과 그 이론 수식 지도 링크, 맨 위 이론 거르개 */
export function siteFormulasPage(): void {
  const { main } = layout({ site: true, nav: "formulas", here: "수식집" });
  const sections = new Map<string, HTMLElement>();
  for (const t of theories) {
    sections.set(
      t.id,
      h(
        "section",
        { class: "collection-theory", "aria-labelledby": `th-${t.id}` },
        h("div", { class: "collection-head" }, h("h2", { id: `th-${t.id}` }, t.title), h("a", { class: "btn", href: url(`${t.id}/formulas/`) }, "수식 지도와 항목 보기")),
        h(
          "ul",
          { class: "f-list" },
          t.formulas.map((f) =>
            h(
              "li",
              {},
              h(
                "a",
                { class: "f-item", href: formulaHref(t.id, f.id) },
                f.still ? still(f.still, { v: getV() }) : null,
                h("span", { class: "f-item-head" }, h("span", { class: "code" }, f.code), ` ${f.name}`),
                exprStack(f.expr, f.spoken),
                h("span", { class: "f-item-mean" }, rich(f.meaning)),
              ),
            ),
          ),
        ),
      ),
    );
  }
  main.append(
    h("h1", {}, "수식집"),
    h("p", { class: "opening" }, "사이트의 모든 이론에서 수식을 모았습니다. 이론을 고르면 그 이론의 수식만 보입니다. 수식이 서로 어떻게 이어지는지는 이론마다 수식 지도에서 봅니다."),
    theoryFilter(sections),
    speedBar({}, () => {}),
    clockNote(),
    ...sections.values(),
  );
}
