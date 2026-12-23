// 수식 표시 (R-6 5절, D-16). 데이터의 expr는 R-3 4절 유니코드 한 줄이고, 화면에 넘길 때만 TeX로 바꾼다 (DS-31).
// 항 브래킷(C-14)은 KaTeX \overbrace로 그린다.
import katex from "katex";
import "katex/dist/katex.min.css";
import { h } from "./dom";

type Item = { k: "atom"; tex: string; inner?: string } | { k: "op"; tex: string } | { k: "slash" } | { k: "text"; tex: string } | { k: "gap" };

const GREEK: Record<string, string> = { γ: "\\gamma", Δ: "\\Delta", β: "\\beta", τ: "\\tau" };
const SUP: Record<string, string> = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9" };
const SUB: Record<string, string> = { "₀": "0", "₁": "1", "₂": "2", "₃": "3" };
const OPS: Record<string, string> = {
  "=": "=",
  "+": "+",
  "−": "-",
  "-": "-",
  ",": ",\\,",
  "·": "\\cdot ",
  "×": "\\times ",
  "÷": "\\div ",
  "≈": "\\approx ",
  ":": "\\colon ",
  "<": "<",
  ">": ">",
  "≤": "\\le ",
  "≥": "\\ge ",
  "→": "\\to ",
};
const isHangul = (ch: string) => /[가-힣]/.test(ch);
const isLetter = (ch: string) => /[A-Za-z]/.test(ch) || ch in GREEK;

/** R-3 4절 유니코드 수식 → TeX */
/** 수식 기호 색 약속 (R-6 DS-38). 값은 R-6 2-1의 --sym-v·--sym-c·--sym-gamma와 같다 (tests/rules.test.ts가 검사) */
export const SYM_COLORS = { v: "#b34700", c: "#6b4fbb", gamma: "#00796b" } as const;

/** TeX에서 기호 v·c·γ에만 색을 입힌다. 명령(\cdot 등)과 \text{…} 안은 건드리지 않는다 */
export function colorSyms(tex: string): string {
  return tex.replace(/\\text\{[^}]*\}|\\[a-zA-Z]+|\\.|[vc]/g, (m) => {
    if (m === "v") return `{\\color{${SYM_COLORS.v}}v}`;
    if (m === "c") return `{\\color{${SYM_COLORS.c}}c}`;
    if (m === "\\gamma") return `{\\color{${SYM_COLORS.gamma}}\\gamma}`;
    return m;
  });
}

export function toTex(src: string): string {
  return colorSyms(rawTex(src));
}

export function rawTex(src: string): string {
  let i = 0;

  function modifiers(base: string): string {
    let out = base;
    let sub = "";
    let sup = "";
    while (i < src.length) {
      const ch = src[i];
      if (ch === "′") out += "'";
      else if (ch in SUB) sub += SUB[ch];
      else if (ch in SUP) sup += SUP[ch];
      else break;
      i++;
    }
    if (sub) out += `_{${sub}}`;
    if (sup) out += `^{${sup}}`;
    return out;
  }

  function atom(): Item | null {
    const ch = src[i];
    if (ch === "(") {
      i++;
      const inner = finish(seq(")"));
      i++; // ")"
      const before = i;
      const tex = modifiers(`\\left(${inner}\\right)`);
      return i === before ? { k: "atom", tex, inner } : { k: "atom", tex };
    }
    if (ch === "√") {
      i++;
      const a = atom();
      const body = a && a.k === "atom" ? (a.inner ?? a.tex) : "";
      return { k: "atom", tex: `\\sqrt{${body}}` };
    }
    if (ch === "½") {
      i++;
      return { k: "atom", tex: "\\tfrac{1}{2}" };
    }
    if (/[0-9]/.test(ch)) {
      let num = "";
      while (i < src.length && /[0-9.]/.test(src[i])) num += src[i++];
      return { k: "atom", tex: modifiers(num) };
    }
    if (isLetter(ch)) {
      i++;
      let base = GREEK[ch] ?? ch;
      if (ch === "Δ" && i < src.length && /[A-Za-z]/.test(src[i])) base += ` ${src[i++]}`;
      return { k: "atom", tex: modifiers(base) };
    }
    return null;
  }

  function seq(end?: string): Item[] {
    const items: Item[] = [];
    while (i < src.length && src[i] !== end) {
      const ch = src[i];
      if (ch === " ") {
        let n = 0;
        while (src[i] === " ") (n++, i++);
        if (n >= 2) items.push({ k: "gap" });
        continue;
      }
      if (isHangul(ch)) {
        let t = "";
        while (i < src.length && (isHangul(src[i]) || src[i] === " " || src[i] === ":")) t += src[i++];
        items.push({ k: "text", tex: `\\text{${t}}` });
        continue;
      }
      if (ch === "/") {
        i++;
        items.push({ k: "slash" });
        continue;
      }
      if (ch in OPS) {
        i++;
        items.push({ k: "op", tex: OPS[ch] });
        continue;
      }
      const a = atom();
      if (a) items.push(a);
      else items.push({ k: "text", tex: `\\text{${src[i++]}}` });
    }
    return items;
  }

  /** a/b: 바로 앞의 붙은 원자들과 바로 뒤의 붙은 원자들로 분수를 만든다 */
  function finish(items: Item[]): string {
    const out: Item[] = [];
    for (let j = 0; j < items.length; j++) {
      const it = items[j];
      if (it.k !== "slash") {
        out.push(it);
        continue;
      }
      const num: Item[] = [];
      while (out.length && out[out.length - 1].k === "atom") num.unshift(out.pop()!);
      const den: Item[] = [];
      while (j + 1 < items.length && items[j + 1].k === "atom") den.push(items[++j]);
      out.push({ k: "atom", tex: `\\frac{${run(num)}}{${run(den)}}` });
    }
    return out.map((x) => (x.k === "gap" ? "\\quad " : x.k === "slash" ? "/" : x.tex)).join("");
  }

  const run = (xs: Item[]) =>
    xs.length === 1 && xs[0].k === "atom" && xs[0].inner !== undefined ? xs[0].inner : xs.map((x) => (x.k === "atom" ? x.tex : "")).join("");

  return finish(seq());
}

const CIRCLED = ["①", "②", "③", "④", "⑤", "⑥", "⑦", "⑧"];
/** 항 묶음 이름표. 동그라미 숫자는 뼈대 문장 조각에만 쓴다 (R-2 CW-26) */
const TERM_LABEL = ["가", "나", "다", "라", "마", "바", "사", "아"];
export const termLabel = (k: number): string => TERM_LABEL[k] ?? String(k + 1);

/**
 * 항 브래킷 주석을 단 TeX (C-14). parts는 작은 묶음 → 큰 묶음 순서.
 * 각 묶음을 식 안에서 찾아 \overbrace로 감싸고 번호를 단다. 못 찾은 묶음은 번호 목록에만 남는다.
 */
export function bracedTex(expr: string, parts: string[], only?: number): { tex: string; found: boolean[] } {
  if (only !== undefined) {
    // 한 묶음만: 브래킷 하나와 색. 겹친 묶음의 브래킷이 서로 부딪히지 않는다 (C-14)
    const plain = toTex(expr);
    const cands = parts.map((p) => [p, ...p.split(" = ")].map(toTex).find((c) => c && plain.includes(c)));
    const hit = cands[only];
    if (!hit) return { tex: plain, found: cands.map(Boolean) };
    const at = plain.indexOf(hit);
    const tex = `${plain.slice(0, at)}{\\color{#1c1b19}\\overbrace{${hit}}^{\\text{\\rule{0pt}{0.85em}${termLabel(only)}}}}${plain.slice(at + hit.length)}`;
    return { tex, found: cands.map(Boolean) };
  }
  let tex = toTex(expr);
  const cand = parts.map((p) => [p, ...p.split(" = ")].map(toTex));
  const found = parts.map(() => false);
  // 큰 묶음부터 감싸야 안쪽 묶음이 그대로 남아 다시 찾을 수 있다
  const order = parts.map((_, k) => k).sort((a, b) => cand[b][0].length - cand[a][0].length);
  for (const k of order) {
    const hit = cand[k].find((c) => c && tex.includes(c));
    if (!hit) continue;
    const at = tex.indexOf(hit);
    // 한 묶음으로 감싸 둔다: 바로 뒤에 ^{2}가 오면(E²의 E) 위첨자가 겹치지 않게
    tex = `${tex.slice(0, at)}{\\overbrace{${hit}}^{\\text{${termLabel(k)}}}}${tex.slice(at + hit.length)}`;
    found[k] = true;
  }
  return { tex, found };
}

export const circled = (k: number): string => CIRCLED[k] ?? String(k + 1);

/** TeX를 그린 요소. spoken은 스크린리더용 (NFR-A-02, DS-36) */
export function mathEl(tex: string, opts: { display?: boolean; spoken?: string; big?: boolean } = {}): HTMLElement {
  const el = h("div", { class: opts.big ? "math big" : "math" });
  el.innerHTML = katex.renderToString(tex, {
    displayMode: opts.display ?? false,
    throwOnError: false,
    strict: "ignore",
    output: opts.spoken ? "html" : "htmlAndMathml",
  });
  if (opts.spoken) {
    el.setAttribute("role", "img");
    el.setAttribute("aria-label", opts.spoken);
  }
  if (opts.display) fitter?.observe(el);
  return el;
}

/** 칸보다 긴 식은 글자를 줄여 끝의 값이 잘리지 않게 한다 (R-5 FR-S-02 0.37). 3/4보다 작아지면 옆으로 민다 */
export const fitScale = (room: number, need: number): number => (need <= room ? 1 : Math.max(0.75, Math.floor((room / need) * 100) / 100));

const fitter = typeof ResizeObserver === "undefined"
  ? null
  : new ResizeObserver((es) => {
      for (const { target } of es) {
        const el = target as HTMLElement;
        const body = el.querySelector<HTMLElement>(".katex-display");
        if (!body) continue;
        body.style.fontSize = "";
        const k = fitScale(el.clientWidth, el.scrollWidth);
        if (k < 1) body.style.fontSize = `${k}em`;
      }
    });

/** 글 줄 안에 넣는 작은 수식 */
export function inlineMath(tex: string): HTMLElement {
  const el = h("span", { class: "math-inline" });
  el.innerHTML = katex.renderToString(tex, { throwOnError: false, strict: "ignore" });
  return el;
}

/** 데이터 expr를 바로 그린다 */
export const exprEl = (expr: string, spoken?: string, big = false): HTMLElement => mathEl(toTex(expr), { display: true, spoken, big });

/** 좁은 칸(수식 지도 노드, 보조 칸)용: 식이 두 줄(쉼표 + 두 칸 띄움)이면 줄마다 따로 그린다. F4가 칸 밖으로 넘치던 문제 */
export function exprStack(expr: string, spoken?: string): HTMLElement {
  const lines = expr.split(/,\s{2,}/);
  if (lines.length < 2) return exprEl(expr, spoken);
  const box = h("div", { class: "math-stack", role: "img", "aria-label": spoken ?? expr });
  for (const l of lines) {
    const el = exprEl(l);
    el.setAttribute("aria-hidden", "true");
    box.append(el);
  }
  return box;
}
