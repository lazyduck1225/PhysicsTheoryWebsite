// 6블록 카드 (R-2 3절·CW-26, R-5 FR-P, R-6 C-02~C-05, C-13, C-39). 화면에는 블록 번호를 찍지 않는다.
// 순서: 질문 → 예측 → (답한 뒤 열린다) 결과·시뮬레이터 → 흔한 생각/실제로는 → 설명 → 정리 → 접힌 줄 (FR-P-01·04, C-52). 조각과 챕터 섹션이 같이 쓴다 (FR-C-02).
import { figure } from "../figures";
import type { Blocks, Term, Unknown } from "../../content/types";
import { createSim } from "../sims";
import { h, url } from "./dom";
import { para, rich, type TermCtx } from "./terms";
import { colorWords } from "./wordcolor";

export interface BlockOpts {
  /** 화면 안 고유 id (라디오 이름, 제목 연결) */
  id: string;
  theoryId: string;
  ctx?: TermCtx;
  /** ⑥ 새로 나온 말 */
  term?: Term;
  /** 조각 끝 "문장으로 돌아가기" */
  back?: string;
  /** 처음부터 열어 둔다: 이미 읽은 장 (FR-P-04) */
  open?: boolean;
  /** 답하거나 건너뛰어 나머지가 열릴 때 */
  onOpen?: () => void;
  /** 다시 풀기를 누르면 불린다 (FR-P-04 0.41) */
  onRetry?: () => void;
  /** 질문을 절 제목(h2)으로 따로 세웠으면 다시 적지 않는다 (R-6 C-02) */
  titled?: boolean;
  /** 접힌 줄: 이 절의 원리와 수식 (FR-W-04 ②) */
  basis?: HTMLElement;
  /** 접힌 줄: 이 절의 주석 (FR-W-04 ③) */
  notes?: HTMLElement[];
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

/** 블록 하나. 머리가 빈 문자열이면 머리 줄을 만들지 않는다 (R-2 CW-26: 번호를 찍지 않고, 블록마다 다르게) */
function block(cls: string, head: string, ...kids: (Node | null)[]): HTMLElement {
  return h("section", { class: `block ${cls}` }, head ? h("h3", { class: "head" }, head) : null, ...kids);
}

/** 답한 뒤 열리는 자리를 가리키는 표시. "다 펼치기"가 이 이벤트로 연다 (FR-P-04) */
export const OPEN_EVENT = "pts:open";

/** 예측 칸. rest = 답한 뒤에 열리는 모든 것 */
function quizBlock(b: Blocks, o: BlockOpts, rest: HTMLElement): HTMLElement {
  const ex = b.experiment;
  const name = `${o.id}-choice`;
  let picked = -1;
  const reveal = h("button", { type: "button", class: "btn primary", disabled: true }, "결과 보기");
  const skip = h("button", { type: "button", class: "text-btn skip" }, "예측 없이 보기");
  const pickHint = h("span", { class: "pick-hint", id: `${o.id}-hint` }, "답을 고르면 결과와 설명이 이어집니다.");
  reveal.setAttribute("aria-describedby", `${o.id}-hint`);
  const verdict = h("p", { class: "verdict", "aria-live": "polite" });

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
    if (!rest.hidden) return;
    rest.hidden = false;
    o.onOpen?.();
    // 누른 단추가 사라지므로 초점을 이어지는 내용으로 옮긴다 (키보드·화면 읽기)
    const hadFocus = reveal === document.activeElement || skip === document.activeElement;
    reveal.remove();
    skip.remove();
    if (hadFocus) rest.focus({ preventScroll: true });
    pickHint.remove();
    ex.choices.forEach((c, k) => {
      labels[k].classList.toggle("correct", !!c.correct);
      labels[k].classList.toggle("wrong", k === picked && !c.correct);
      if (c.correct) labels[k].querySelector(".ch-text")!.append(h("span", { class: "ch-ok" }, " ✓ 맞는 답"));
      labels[k].querySelector("input")!.disabled = true;
    });
    row.append(retry);
    if (!withVerdict || picked < 0) return;
    const c = ex.choices[picked];
    verdict.className = `verdict ${c.correct ? "ok" : "bad"}`;
    verdict.textContent = c.correct ? "맞았습니다." : "예상과 다릅니다.";
    if (!c.correct && c.misconception) verdict.append(h("span", { class: "misconception" }, ` 흔히 이렇게 생각합니다: "${c.misconception}"`));
  };
  // 다시 풀기 (FR-P-04 0.41): 답과 판정을 지우고 처음처럼 가린다. 횟수는 세지 않는다
  const retry = h("button", { type: "button", class: "text-btn skip retry" }, "다시 풀기");
  retry.addEventListener("click", () => {
    picked = -1;
    rest.hidden = true;
    verdict.className = "verdict";
    verdict.textContent = "";
    for (const l of labels) {
      l.classList.remove("picked", "correct", "wrong");
      l.querySelector(".ch-ok")?.remove();
      const input = l.querySelector("input")!;
      input.disabled = false;
      input.checked = false;
    }
    reveal.disabled = true;
    row.replaceChildren(reveal, skip, pickHint);
    o.onRetry?.();
    labels[0].querySelector("input")!.focus();
  });
  const row = h("div", { class: "btn-row" }, reveal, skip, pickHint);
  reveal.addEventListener("click", () => show(true));
  skip.addEventListener("click", () => show(false));

  // 예측 칸 = 밝은 면 (R-6 C-04 0.41): 질문·선택지·버튼·판정. 결과는 칸 밖
  const quiz = h(
    "div",
    { class: "quiz" },
    h("h3", { class: "head" }, "먼저 예상해 보세요"),
    para(ex.prompt, o.ctx),
    h("fieldset", { class: "choices" }, h("legend", { class: "visually-hidden" }, "예상 고르기"), labels),
    verdict,
    row,
  );
  quiz.addEventListener(OPEN_EVENT, () => show(false));
  if (o.open) show(false);
  return block("experiment", "", quiz);
}

/** 실험 결과: 글 → 표 → 해 보기 → 시뮬레이터. 칸을 만들지 않는다 (R-6 DS-55) */
function outcome(b: Blocks, o: BlockOpts): HTMLElement {
  const ex = b.experiment;
  return block(
    "outcome",
    "",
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
    // 과제는 시뮬레이터 바로 위 (R-5 FR-S-13 0.37)
    h("p", { class: "try" }, ex.tryThis),
    createSim(ex.sim),
  );
}

/** 흔한 생각 / 실제로는 짝 (R-6 DS-56). 본문·직관 모음집이 같은 모양을 쓴다 */
export function pairCells(think: Node | Node[] | string, real: Node | Node[] | string): HTMLElement[] {
  return [
    h("div", { class: "think" }, h("span", { class: "label" }, h("span", { "aria-hidden": "true" }, "≈ "), "흔한 생각"), think),
    h("div", { class: "real" }, h("span", { class: "label" }, h("span", { "aria-hidden": "true" }, "= "), "실제로는"), real),
  ];
}

/** 6블록 카드 하나 */
export function renderBlocks(b: Blocks, o: BlockOpts): HTMLElement {
  const ctx = o.ctx;
  const fresh = () => ctx && ctx.used.clear();
  fresh();
  const q = o.titled ? null : block("question", "", h("p", {}, rich(b.question, ctx)));
  fresh();
  const out = outcome(b, o);
  fresh();
  const clash = block(
    "clash-block",
    "",
    h(
      "div",
      { class: "clash" },
      ...pairCells(rich(b.clash.intuition, ctx), rich(b.clash.theory, ctx)),
    ),
    h("p", { class: "gap" }, rich(b.clash.gap, ctx)),
    b.figure ? figure(b.figure) : null,
  );
  fresh();
  const explain = block(
    "explain",
    "",
    h("div", {}, b.explain.what.map((t) => para(t, ctx))),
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
    h("ul", {}, b.keep.map((k) => h("li", {}, k))),
    // 새로 나온 말은 정리 칸 안 한 줄 (R-6 C-39 0.31, 상현 결정)
    o.term
      ? h(
          "div",
          { class: "new-term" },
          h("p", { class: "term-head" }, "새로 나온 말"),
          h("p", {}, o.term.plain, " 이걸 ", h("b", {}, o.term.name), `${josaRago(o.term.name)} 부릅니다.`),
          o.term.more ? h("p", { class: "muted" }, o.term.more) : null,
        )
      : null,
  );
  // 접는 것은 이 셋과 주석뿐 (FR-P-01 0.43, R-6 C-52)
  const folds = h(
    "div",
    { class: "folds" },
    b.explain.why.length ? h("details", { class: "fold why-more" }, h("summary", {}, "왜 그렇게 되는지"), h("div", { class: "why" }, b.explain.why.map((t) => para(t, ctx)))) : null,
    o.basis ?? null,
    b.unknowns.length
      ? h(
          "details",
          { class: "fold" },
          h("summary", {}, "지금은 몰라도 됩니다"),
          h(
            "ul",
            { class: "unknowns" },
            b.unknowns.map((u) => {
              const k = KIND[u.kind];
              return h("li", {}, h("span", { class: k.cls }, `${k.icon} ${k.label}`), u.text, u.where ? [" (", whereLink(u.where, o.theoryId), ")"] : null);
            }),
          ),
        )
      : null,
    o.notes ?? null,
  );
  const back = o.back ? h("p", { class: "back" }, o.back) : null;
  const links = o.links?.length ? h("div", { class: "links" }, o.links.map((l) => h("a", { class: "btn", href: l.href }, l.label))) : null;
  const rest = h("div", { class: "after-answer", hidden: true, tabindex: -1 }, out, clash, explain, keep, folds, back, links);
  fresh();
  const wrap = h("div", { class: "blocks" }, q, quizBlock(b, o, rest), rest);
  colorWords(wrap); // R-6 DS-39
  return wrap;
}
