// 본문 단어 색 = 그림 색 (R-6 DS-39). 블록 묶음 안의 글에서 "기차"·"빛"을 그림과 같은 색으로 칠한다.
// "땅"은 칠하지 않는다 (0.20: 땅 색이 본문 글자와 거의 같아 굵은 글씨로만 보임, 상현).
// 문장은 바꾸지 않고 낱말을 span으로 감싸기만 한다. 제목·링크·용어 밑줄·수식·버튼·그림·시뮬레이터 안은 건드리지 않는다.

const WORD = /기차|빛/g;
const CLS: Record<string, string> = { 기차: "w-train", 빛: "w-light" };
/** 이 안의 글은 칠하지 않는다 */
const SKIP = ".question, a, button, h1, h2, h3, h4, summary, .katex, .math, .term, [data-term], .sim, .fig, svg, .stamp, .head, .label, .w-train, .w-light, mark, legend";

export function colorWords(root: HTMLElement): void {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(n) {
      const p = n.parentElement;
      if (!p || p.closest(SKIP)) return NodeFilter.FILTER_REJECT;
      WORD.lastIndex = 0;
      return WORD.test(n.nodeValue ?? "") ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
    },
  });
  const hits: Text[] = [];
  while (walker.nextNode()) hits.push(walker.currentNode as Text);
  for (const t of hits) {
    const text = t.nodeValue ?? "";
    const frag = document.createDocumentFragment();
    let at = 0;
    for (const m of text.matchAll(WORD)) {
      const i = m.index ?? 0;
      if (i > at) frag.append(text.slice(at, i));
      const span = document.createElement("span");
      span.className = CLS[m[0]];
      span.textContent = m[0];
      frag.append(span);
      at = i + m[0].length;
    }
    if (at < text.length) frag.append(text.slice(at));
    t.replaceWith(frag);
  }
}
