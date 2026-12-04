// S-00 이론 첫 화면: 맨 위 문장(뼈대 문장)을 조각으로 누르면 아래에 조각 패널(6블록)이 열린다 (R-5 FR-H, FR-P, screens.md 4~5절).
// 처음에는 아무 조각도 열지 않는다. 주소 #piece-n으로 바로 열 수 있다 (sitemap.md).
import type { Theory } from "../../content/types";
import { renderBlocks } from "../ui/blocks";
import { h, reducedMotion, url } from "../ui/dom";
import { chapterHref, formulaHref } from "../ui/formula-card";
import { layout, pager, setLinked } from "../ui/layout";
import { circled } from "../ui/math";
import { ctxAtPiece } from "./terms-at";

export function theoryPage(t: Theory): void {
  const { main, map } = layout({ theory: t });
  const panel = h("section", { id: "panel", "aria-live": "polite" }, h("p", { class: "muted" }, "문장의 조각을 눌러 보세요. 조각마다 질문 하나와 실험 하나가 있어요."));

  const buttons = t.pieces.map((p, k) => {
    const b = h("button", { type: "button", class: "piece", "aria-pressed": "false", "aria-controls": "panel" }, p.text.trim(), h("sup", {}, circled(k)));
    b.addEventListener("click", () => open(k + 1, true));
    return b;
  });
  // 조각 사이 띄어쓰기는 원문 그대로 (조각을 이으면 뼈대 문장, FR-H-01)
  const sentence = h("p", { class: "sentence" });
  t.pieces.forEach((p, k) => {
    sentence.append(buttons[k]);
    if (/\s$/.test(p.text)) sentence.append(" ");
  });

  function open(k: number, scroll: boolean): void {
    const p = t.pieces[k - 1];
    buttons.forEach((b, j) => b.setAttribute("aria-pressed", String(j === k - 1)));
    setLinked(map, p.chapters);
    history.replaceState(null, "", `#piece-${k}`);
    const links = [
      ...p.chapters.map((n) => ({ href: chapterHref(t, n), label: `이 조각 더 보기 → ${n}장 ${t.chapters[n - 1].title}` })),
      ...p.formulas.map((id) => {
        const f = t.formulas.find((x) => x.id === id)!;
        return { href: formulaHref(t.id, id), label: `수식 카드 ${f.code}` };
      }),
    ];
    const prev = k > 1 ? h("button", { type: "button", class: "btn" }, "◀ 이전 조각") : h("span", {});
    prev.addEventListener("click", () => open(k - 1, true));
    const next =
      k < t.pieces.length
        ? h("button", { type: "button", class: "btn primary" }, "다음 조각 ▶")
        : h("a", { class: "btn primary", href: chapterHref(t, 1) }, `다음: 1장 ${t.chapters[0].title} ▶`);
    if (k < t.pieces.length) next.addEventListener("click", () => open(k + 1, true));
    panel.replaceChildren(
      h("h2", { id: `piece-${k}` }, `${circled(k - 1)} ${p.topic}`),
      h("p", { class: "muted" }, `문장에서: "${p.text.trim()}"`),
      renderBlocks(p.blocks, { id: `piece-${k}`, theoryId: t.id, ctx: ctxAtPiece(t, k), term: p.term, back: p.blocks.back, links }),
      h("div", { class: "pager" }, prev, h("span", { class: "muted" }, `${k} / ${t.pieces.length}`), next),
    );
    if (scroll) panel.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "start" });
  }

  main.append(
    h("h1", { class: "visually-hidden" }, t.title),
    h("p", { class: "muted" }, `${t.title}을 문장 하나로 말하면`),
    sentence,
    panel,
    pager(undefined, { href: chapterHref(t, 1), label: `1장 ${t.chapters[0].title}` }, h("a", { href: url(`${t.id}/formulas/`) }, "수식 지도")),
  );
  const m = location.hash.match(/^#piece-(\d+)$/);
  if (m && Number(m[1]) >= 1 && Number(m[1]) <= t.pieces.length) open(Number(m[1]), false);
}
