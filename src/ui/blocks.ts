// 6블록 카드 (R-2 3절·CW-26, R-5 FR-P, R-6 C-02~C-05, C-13). 화면에는 블록 번호를 찍지 않는다. 조각과 챕터 섹션이 같이 쓴다 (FR-C-02).
import { figure } from "../figures";
import type { Blocks, Term, Unknown } from "../../content/types";
import { createSim } from "../sims";
import { h, url } from "./dom";
import { para, rich, type TermCtx } from "./terms";
import { colorWords } from "./wordcolor";
import { character } from "./characters";

export interface BlockOpts {
  /** 화면 안 고유 id (라디오 이름, 제목 연결) */
  id: string;
  theoryId: string;
  ctx?: TermCtx;
  /** ⑥ 새로 나온 말 */
  term?: Term;
  /** 조각 끝 "문장으로 돌아가기" */
  back?: string;
  /** 시뮬레이터 아래 "단순화한 점" (CW-41, FR-S-12) */
  simplified?: string[];
  /** 맨 아래 링크 버튼 (이 조각 더 보기, 수식 카드) */
  links?: { href: string; label: string }[];
}

const KIND: Record<Unknown["kind"], { icon: string; label: string; cls: string }> = {
  "later-chapter": { icon: "→", label: "뒤에서 다룹니다", cls: "badge later" },
  premise: { icon: "⚓", label: "이론의 출발점", cls: "badge" },
  "nobody-knows": { icon: "?", label: "물리학도 아직 모릅니다", cls: "badge" },
  "out-of-scope": { icon: "⊘", label: "이 사이트 범위 밖", cls: "badge" },
};

/** "4장", "3장, 6장" 같은 where에서 첫 장으로 가는 링크 */
function whereLink(where: string, theoryId: string): HTMLElement {
  const m = where.match(/(\d)장/);
  const slugs = ["1-light", "2-simultaneity", "3-time", "4-length", "5-spacetime", "6-twins", "7-energy"];
  if (m && slugs[Number(m[1]) - 1]) return h("a", { href: url(`${theoryId}/ch/${slugs[Number(m[1]) - 1]}/`) }, where);
  return h("span", {}, where);
}

/** 받침이 있으면 "이라고", 없으면 "라고". "감마(γ)"처럼 괄호가 붙으면 괄호 앞 글자로 본다 */
export function josaRago(word: string): string {
  const last = word.replace(/\(.*\)$/, "").trim().slice(-1);
  const code = last.charCodeAt(0) - 0xac00;
  return code >= 0 && code < 11172 && code % 28 !== 0 ? "이라고" : "라고";
}

/** 선택지 앞 글자 (R-6 C-04 0.19) */
const KEYS = ["가", "나", "다", "라", "마"];

/** 블록 곁글 아이콘 (R-6 C-39): 장식, 뜻은 머리 글자가 말한다 */
const icon = (t: string): HTMLElement => h("span", { class: "b-icon", "aria-hidden": "true" }, t);

/** 블록 하나. 머리가 빈 문자열이면 머리 줄을 만들지 않는다 (R-2 CW-26: 번호를 찍지 않고, 블록마다 다르게) */
function block(cls: string, head: string, ...kids: (Node | null)[]): HTMLElement {
  return h("section", { class: `block ${cls}` }, head ? h("div", { class: "head" }, head) : null, ...kids);
}

function experiment(b: Blocks, o: BlockOpts): HTMLElement {
  const ex = b.experiment;
  const name = `${o.id}-choice`;
  let picked = -1;
  const reveal = h("button", { type: "button", class: "btn primary", disabled: true }, "결과 보기");
  const skip = h("button", { type: "button", class: "btn" }, "예측 없이 보기");
  const pickHint = h("span", { class: "pick-hint", id: `${o.id}-hint` }, "답을 하나 고르면 결과를 볼 수 있습니다.");
  reveal.setAttribute("aria-describedby", `${o.id}-hint`);
  const verdict = h("p", { class: "verdict", "aria-live": "polite" });
  const after = h("div", { hidden: true });

  const labels = ex.choices.map((c, k) => {
    const input = h("input", { type: "radio", name, value: String(k) });
    input.addEventListener("change", () => {
      picked = k;
      reveal.disabled = false;
      pickHint.remove();
      labels.forEach((l, j) => l.classList.toggle("picked", j === k));
    });
    return h("label", { class: "choice" }, input, h("span", { class: "ch-key", "aria-hidden": "true" }, KEYS[k] ?? String(k + 1)), h("span", { class: "ch-text" }, c.text));
  });

  const show = (withVerdict: boolean) => {
    after.hidden = false;
    reveal.disabled = true;
    skip.remove();
    pickHint.remove();
    ex.choices.forEach((c, k) => {
      labels[k].classList.toggle("correct", !!c.correct);
      labels[k].classList.toggle("wrong", k === picked && !c.correct);
      if (c.correct) labels[k].querySelector(".ch-text")!.append(" ✓ 맞는 답");
      labels[k].querySelector("input")!.disabled = true;
    });
    if (!withVerdict || picked < 0) return;
    const c = ex.choices[picked];
    verdict.className = `verdict ${c.correct ? "ok" : "bad"}`;
    verdict.textContent = c.correct ? "맞았습니다." : "예상과 다릅니다.";
    if (!c.correct && c.misconception) verdict.append(h("span", { class: "misconception" }, ` 흔히 이렇게 생각합니다: "${c.misconception}"`));
  };
  reveal.addEventListener("click", () => show(true));
  skip.addEventListener("click", () => show(false));

  const parts: (Node | null)[] = [
    h("div", { class: "result" }, rich(ex.result, o.ctx)),
    ex.table
      ? h(
          "div",
          { class: "table-wrap" },
          h(
            "table",
            { class: "compare" },
            h("thead", {}, h("tr", {}, ex.table.head.map((c) => h("th", { scope: "col" }, c)))),
            h("tbody", {}, ex.table.rows.map((r) => h("tr", {}, r.map((c, j) => (j === 0 ? h("th", { scope: "row" }, c) : h("td", {}, c)))))),
          ),
        )
      : null,
    createSim(ex.sim, { simplified: o.simplified }),
    h("p", { class: "try" }, ex.tryThis),
  ];
  after.append(...parts.filter((n): n is Node => !!n));

  // 예측 칸 = 어두운 면 (R-6 C-04 0.19): 질문·선택지·버튼·판정. 결과는 칸 밖 흰 판
  const quiz = h(
    "div",
    { class: "quiz" },
    h("div", { class: "quiz-top" }, character("train", "wow", 44), h("div", { class: "head" }, "먼저 예상해 보세요")),
    para(ex.prompt, o.ctx),
    h("fieldset", { class: "choices" }, h("legend", { class: "visually-hidden" }, "예상 고르기"), labels),
    h("div", { class: "btn-row" }, reveal, skip, pickHint),
    verdict,
  );
  return block("experiment", "", quiz, after);
}

/** 흔한 생각 / 실제로는 짝 (R-6 DS-56). 본문·직관 모음집이 같은 모양을 쓴다 */
export function pairCells(think: Node | Node[] | string, real: Node | Node[] | string, speaker = false): HTMLElement[] {
  return [
    // 말하는 캐릭터는 본문 직관 충돌에만 (R-6 C-03·C-40)
    h("div", { class: "think" }, h("span", { class: "label" }, speaker ? character("ground", "think", 28) : null, h("span", { "aria-hidden": "true" }, "≈ "), "흔한 생각"), think),
    h("div", { class: "real" }, h("span", { class: "label" }, h("span", { "aria-hidden": "true" }, "= "), "실제로는"), real),
  ];
}

/** 6블록 카드 하나 */
export function renderBlocks(b: Blocks, o: BlockOpts): HTMLElement {
  const ctx = o.ctx;
  const fresh = () => ctx && ctx.used.clear();
  fresh();
  const q = block("question", "", h("p", {}, rich(b.question, ctx)));
  fresh();
  const clash = block(
    "clash-block",
    "",
    h(
      "div",
      { class: "clash" },
      ...pairCells(rich(b.clash.intuition, ctx), rich(b.clash.theory, ctx), true),
    ),
    h("p", { class: "gap" }, rich(b.clash.gap, ctx)),
    b.figure ? figure(b.figure) : null,
  );
  fresh();
  const ex = experiment(b, o);
  fresh();
  const explain = block(
    "explain",
    "",
    h("div", {}, b.explain.what.map((t) => para(t, ctx))),
    b.explain.why.length ? h("details", { class: "why-more" }, h("summary", {}, "왜 그렇게 되는지"), h("div", { class: "why" }, b.explain.why.map((t) => para(t, ctx)))) : null,
    b.analogy
      ? h(
          "div",
          { class: "analogy", role: "note" },
          h("div", {}, h("span", { class: "label" }, "비유"), b.analogy.picture),
          h("div", {}, h("span", { class: "label" }, "맞는 곳"), b.analogy.fits),
          h("div", {}, h("span", { class: "label" }, "틀리는 곳"), b.analogy.breaks),
        )
      : null,
  );
  const keep = block(
    "keep",
    "정리",
    icon("✓"),
    h("ul", {}, b.keep.map((k) => h("li", {}, k))),
    b.unknowns.length
      ? h(
          "div",
          {},
          h("div", { class: "head" }, "지금은 몰라도 됩니다"),
          h(
            "ul",
            { class: "unknowns" },
            b.unknowns.map((u) => {
              const k = KIND[u.kind];
              return h(
                "li",
                {},
                h("span", { class: k.cls }, `${k.icon} ${k.label}`),
                u.text,
                u.where ? [" (", whereLink(u.where, o.theoryId), ")"] : null,
              );
            }),
          ),
        )
      : null,
  );
  const term = o.term
    ? block("new-term", "새로 나온 말", icon("가"), h("div", { class: "term-def" }, h("p", {}, o.term.plain, " 이걸 ", h("b", {}, o.term.name), `${josaRago(o.term.name)} 부릅니다.`), o.term.more ? h("p", { class: "muted" }, o.term.more) : null))
    : null;
  const back = o.back ? h("p", { class: "back" }, o.back) : null;
  const links = o.links?.length ? h("div", { class: "links" }, o.links.map((l) => h("a", { class: "btn", href: l.href }, l.label))) : null;
  const wrap = h("div", { class: "blocks" }, q, clash, ex, explain, keep, term, back, links);
  colorWords(wrap); // R-6 DS-39
  return wrap;
}
