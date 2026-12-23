// 오른쪽 해설 칸 (R-5 FR-W-04, R-6 C-18). 이동하는 곳이 아니라 읽는 곳: 링크 목록을 두지 않고 내용을 바로 보인다.
// 카드 순서: 이 절에 적용되는 원리 → 수식 읽기(브래킷 + 0.6c) → 용어 풀이 → 주석.
import type { Formula, Term, Theory } from "../../content/types";
import { h } from "./dom";
import { bracedTex, exprStack, inlineMath, mathEl, termLabel, toTex } from "./math";
import { rich } from "./terms";

export interface RailCard {
  title: string;
  body: Node[];
}

export interface RailFor {
  /** 이 절의 수식 (앞 두 개까지 보인다) */
  formulas?: string[];
  /** 이 절에서 새로 세운 용어 */
  term?: Term;
  /** 이 절에 나온, 앞에서 세운 용어 */
  terms?: Term[];
  /** 이 절이 기대는 R-4 진술 ID (앞 세 개까지 보인다) */
  claims?: string[];
  /** 이 절에 붙은 주석. n은 장 안 번호 */
  notes?: { n: number; text: string }[];
  /** 원리 카드 제목 ("이 절에 적용되는 원리" 대신) */
  claimsTitle?: string;
  /** 절 끝에 접힌 해설 (FR-W-04 0.37): 오른쪽 칸과 주석 id가 겹치지 않게 id를 달지 않는다 */
  inline?: boolean;
  /** 수식 카드 제목 ("이 절의 수식" 대신) */
  formulasTitle?: string;
}

/** R-4 진술 몇 개를 "전제 / 결과" 표시와 함께 문장으로 */
export function principleList(t: Theory, ids: string[]): Node[] {
  // 전제를 앞에: 전제 → 결과 순으로 읽힌다
  const items = [...ids.filter((id) => /-P-/.test(id)), ...ids.filter((id) => !/-P-/.test(id))]
    .filter((id) => t.principles[id])
    .map((id) => {
      const tag = id.startsWith("SR-P") ? "전제" : id.startsWith("SR-S") ? "결과" : null;
      return h("li", { class: tag === "전제" ? "premise" : "" }, tag ? h("span", { class: "tag" }, tag) : null, t.principles[id]);
    });
  return items.length ? [h("ol", { class: "rail-principles" }, items)] : [];
}

/** 수식 하나를 해설 칸 크기로: 묶음을 고르면 식 위에 브래킷 하나 (C-14), 묶음마다 뜻과 0.6c 값 */
export function railFormula(f: Formula): HTMLElement {
  const box = h("div", { class: "rail-formula" }, h("p", { class: "rf-head" }, h("b", {}, f.code), ` ${f.name}`));
  const groups = f.groups ?? [];
  if (!groups.length) {
    box.append(exprStack(f.expr, f.spoken), h("p", { class: "rf-mean" }, rich(f.meaning)));
    if (f.valueAt) box.append(h("p", { class: "rf-val" }, `0.6c에서 ${f.valueAt(0.6)}`));
    return box;
  }
  const parts = groups.map((g) => g.part);
  const { found } = bracedTex(f.expr, parts);
  let sel = found.lastIndexOf(true);
  if (sel < 0) sel = 0;
  const shown = h("div", { class: "rf-shown" });
  const rows = groups.map((g, k) => {
    const b = h(
      "button",
      { type: "button", class: "rf-row", "aria-pressed": "false", disabled: found[k] ? undefined : true },
      h("span", { class: "num" }, termLabel(k)),
      h("span", { class: "rf-part" }, inlineMath(toTex(g.part))),
      h("span", { class: "rf-plain" }, g.plain),
      h("span", { class: "rf-at" }, `0.6c에서 ${g.at06}`),
    );
    b.addEventListener("click", () => {
      sel = k;
      render();
    });
    return b;
  });
  const render = () => {
    shown.replaceChildren(mathEl(bracedTex(f.expr, parts, sel).tex, { display: true, spoken: f.spoken }));
    rows.forEach((r, k) => r.setAttribute("aria-pressed", String(k === sel)));
  };
  render();
  box.append(shown, h("p", { class: "rf-hint" }, "묶음을 누르면 식 위에 표시됩니다."), h("ol", { class: "rf-rows" }, rows.map((r) => h("li", {}, r))), h("p", { class: "rf-mean" }, rich(f.meaning)));
  return box;
}

function termItem(x: Term, isNew: boolean): HTMLElement {
  return h(
    "div",
    { class: "rail-term" },
    h("p", { class: "rt-name" }, h("b", {}, x.name), isNew ? h("span", { class: "tag" }, "이 절에서 처음") : null),
    h("p", {}, x.plain),
    x.more ? h("p", { class: "rt-more" }, x.more) : null,
  );
}

export function railFor(t: Theory, r: RailFor): RailCard[] {
  const byId = new Map(t.formulas.map((f) => [f.id, f]));
  const formulas = (r.formulas ?? [])
    .map((id) => byId.get(id))
    .filter((f) => f !== undefined)
    .slice(0, 2)
    .map(railFormula);
  const terms = [...(r.term ? [termItem(r.term, true)] : []), ...(r.terms ?? []).filter((x) => x.name !== r.term?.name).map((x) => termItem(x, false))];
  const notes = (r.notes ?? []).map((n) =>
    h("p", { class: "rail-note", id: r.inline ? null : `fn-${n.n}`, "data-note": n.n, tabindex: "-1" }, h("span", { class: "num" }, String(n.n)), n.text, " ", h("a", { href: `#fnref-${n.n}`, "aria-label": "본문으로 돌아가기" }, "↩")),
  );
  return [
    { title: r.claimsTitle ?? "이 절에 적용되는 원리", body: principleList(t, (r.claims ?? []).slice(0, 3)) },
    { title: r.formulasTitle ?? "이 절의 수식", body: formulas },
    { title: "용어 풀이", body: terms },
    { title: "주석", body: notes },
  ];
}

/** 모음·안내 페이지의 해설 칸: 이 이론의 출발점(두 전제)과 그 페이지를 읽는 요령 */
export function basicsRail(t: Theory, page: "glossary" | "formulas" | "intuitions" | "overview"): RailCard[] {
  const start = { title: "이 이론의 출발점", body: principleList(t, Object.keys(t.principles).filter((id) => /-P-\d+$/.test(id))) };
  if (page === "formulas") {
    const g = t.formulas.find((f) => f.groups?.length);
    return [
      {
        title: "수식을 읽는 순서",
        body: [
          h(
            "ol",
            { class: "rail-steps" },
            h("li", {}, h("b", {}, "기호"), " 글자 하나하나가 무엇을 재는지 봅니다."),
            h("li", {}, h("b", {}, "묶음"), " 몇 글자씩 묶어 그 묶음의 뜻을 위에 답니다."),
            h("li", {}, h("b", {}, "식 전체"), " 식이 한 문장으로 무엇을 말하는지 읽습니다."),
          ),
          ...(g ? [railFormula(g)] : []),
        ],
      },
      start,
    ];
  }
  if (page === "intuitions") return [{ title: "직관이 어긋나는 이유", body: principleList(t, ["SR-S-01", "SR-H-08"]) }, start];
  return [start, { title: "읽는 요령", body: principleList(t, ["SR-H-11"]) }];
}

/** 글 안에 이름이 나온 용어들 (해설 칸 "용어 풀이"). known은 이 자리까지 세운 용어 */
export function termsIn(text: unknown, known: Term[]): Term[] {
  const s = JSON.stringify(text);
  return known.filter((k) => s.includes(k.name.replace(/\(.*\)$/, "").trim()));
}
