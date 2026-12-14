// 용어 밑줄 + 팝오버 (R-5 FR-T-02, R-6 C-06). 이미 나온 용어만 밑줄을 긋고, 한 블록에서는 처음 한 번만.
import type { Theory } from "../../content/types";
import { glossary, type GlossaryEntry } from "../glossary";
import { h, url } from "./dom";

/** 본문에서 용어를 찾을 때 쓰는 다른 꼴 */
const ALIASES: Record<string, string[]> = { "감마(γ)": ["감마(γ)", "γ(감마)"] };

export interface TermCtx {
  theory: Theory;
  entries: GlossaryEntry[];
  /** 밑줄을 그을 수 있는 용어 (이미 나온 것) */
  allowed: Set<string>;
  /** 이번 블록에서 이미 밑줄을 그은 용어 */
  used: Set<string>;
}

/** 페이지 위치까지 나온 용어. upto는 glossary 순서에서 이 자리 직전까지 (조각 k → k-1개, 챕터 섹션 → 앞 섹션까지) */
export function termCtx(theory: Theory, isBefore: (e: GlossaryEntry, index: number) => boolean): TermCtx {
  const entries = glossary(theory);
  return { theory, entries, allowed: new Set(entries.filter(isBefore).map((e) => e.name)), used: new Set() };
}

let pop: HTMLElement | null = null;
let owner: HTMLElement | null = null;

function closePopover(): void {
  pop?.remove();
  pop = null;
  owner?.setAttribute("aria-expanded", "false");
  owner?.focus();
  owner = null;
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && pop) closePopover();
});
document.addEventListener("click", (e) => {
  if (pop && !pop.contains(e.target as Node) && e.target !== owner) closePopover();
});

function openPopover(btn: HTMLElement, entry: GlossaryEntry, theoryId: string): void {
  if (owner === btn) return closePopover();
  if (pop) closePopover();
  owner = btn;
  btn.setAttribute("aria-expanded", "true");
  pop = h(
    "div",
    { class: "popover", role: "dialog", "aria-label": entry.name },
    h("b", {}, entry.name),
    entry.plain,
    h("div", {}, h("a", { href: url(`${theoryId}/glossary/#${encodeURIComponent(entry.name)}`) }, "용어집에서 보기")),
  );
  document.body.append(pop);
  const r = btn.getBoundingClientRect();
  const left = Math.max(8, Math.min(window.scrollX + r.left, window.scrollX + document.documentElement.clientWidth - pop.offsetWidth - 8));
  pop.style.left = `${left}px`;
  pop.style.top = `${window.scrollY + r.bottom + 6}px`;
}

/** 강조 표기 (R-2 CW-37, R-6 DS-40): ==형광펜==, **굵은 숫자**. 표기를 빼면 원문 그대로다 */
const MARKS = /(==[^=]+==|\*\*[^*]+\*\*)/;

/** 강조 표기를 지운 원문 (글자 수 세기·화면 읽기용 문장) */
export const plainText = (text: string): string => text.replace(/==([^=]+)==/g, "$1").replace(/\*\*([^*]+)\*\*/g, "$1");

/** 문장 하나를 강조와 용어 밑줄이 붙은 조각으로 */
export function rich(text: string, ctx?: TermCtx): DocumentFragment {
  const frag = document.createDocumentFragment();
  for (const part of text.split(MARKS)) {
    if (!part) continue;
    if (part.startsWith("==") && part.endsWith("==") && part.length > 4) frag.append(h("mark", { class: "hl" }, part.slice(2, -2)));
    else if (part.startsWith("**") && part.endsWith("**") && part.length > 4) frag.append(h("strong", { class: "num-b" }, part.slice(2, -2)));
    else frag.append(termsIn(part, ctx));
  }
  return frag;
}

/** 표기 없는 문장 조각에 용어 밑줄을 붙인다 */
function termsIn(text: string, ctx?: TermCtx): DocumentFragment {
  const frag = document.createDocumentFragment();
  if (!ctx) {
    frag.append(text);
    return frag;
  }
  const needles = ctx.entries
    .filter((e) => ctx.allowed.has(e.name) && !ctx.used.has(e.name))
    .flatMap((e) => (ALIASES[e.name] ?? [e.name]).map((n) => ({ n, e })))
    .sort((a, b) => b.n.length - a.n.length);
  let rest = text;
  while (rest) {
    let best: { at: number; n: string; e: GlossaryEntry } | null = null;
    for (const nd of needles) {
      if (ctx.used.has(nd.e.name)) continue;
      const at = rest.indexOf(nd.n);
      if (at >= 0 && (!best || at < best.at)) best = { at, ...nd };
    }
    if (!best) {
      frag.append(rest);
      break;
    }
    frag.append(rest.slice(0, best.at));
    const entry = best.e;
    ctx.used.add(entry.name);
    const btn = h("button", { type: "button", class: "term", "aria-expanded": "false", "aria-haspopup": "dialog" }, best.n);
    btn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      openPopover(btn, entry, ctx.theory.id);
    });
    frag.append(btn);
    rest = rest.slice(best.at + best.n.length);
  }
  return frag;
}

/** <p> 하나 */
export const para = (text: string, ctx?: TermCtx, cls?: string): HTMLParagraphElement => {
  const p = h("p", cls ? { class: cls } : {});
  p.append(rich(text, ctx));
  return p;
};
