// S-00 이론 첫 화면: 맨 위 문장(뼈대 문장)을 조각으로 누르면 아래에 조각 패널(6블록)이 열린다 (R-5 FR-H, FR-P, screens.md 4~5절).
// 처음에는 아무 조각도 열지 않는다. 주소 #piece-n으로 바로 열 수 있다 (sitemap.md).
import type { Theory } from "../../content/types";
import { renderBlocks } from "../ui/blocks";
import { h, reducedMotion, url } from "../ui/dom";
import { chapterHref, formulaHref } from "../ui/formula-card";
import { layout, pager, setLinked, setRail } from "../ui/layout";
import { railFor, termsIn } from "../ui/rail";
import { circled } from "../ui/math";
import { factsEl } from "./overview";
import { ctxAtPiece } from "./terms-at";

export function theoryPage(t: Theory): void {
  const { main, map, rail } = layout({ theory: t });
  const panel = h("section", { id: "panel", "aria-live": "polite" }, h("p", { class: "muted" }, "형광펜 부분마다 질문 하나와 실험 하나가 있습니다."));

  const buttons = t.pieces.map((p, k) => {
    // <button>은 줄바꿈이 안 돼 큰 히어로 글자에서 조각이 상자째 넘어간다. 글줄을 따라 흐르게 span + role="button"으로 두고 키보드를 직접 받는다 (R-6 DS-21)
    const b = h("span", { class: "piece", role: "button", tabindex: 0, "aria-pressed": "false", "aria-controls": "panel" }, p.text.trim(), h("sup", {}, circled(k)));
    b.addEventListener("click", () => open(k + 1, true));
    b.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        open(k + 1, true);
      }
    });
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
    const known = ctxAtPiece(t, k);
    setRail(rail, railFor(t, { formulas: p.formulas, term: p.term, terms: termsIn(p.blocks, known.entries.filter((e) => known.allowed.has(e.name))), claims: p.claims, claimsTitle: "이 부분에 적용되는 원리", formulasTitle: "이 부분의 수식" }), `${circled(k - 1)} ${p.text.trim()}`);
    history.replaceState(null, "", `#piece-${k}`);
    const links = [
      ...p.chapters.map((n) => ({ href: chapterHref(t, n), label: `더 자세히: ${n}장 ${t.chapters[n - 1].title}` })),
      ...p.formulas.map((id) => {
        const f = t.formulas.find((x) => x.id === id)!;
        return { href: formulaHref(t.id, id), label: `수식 카드 ${f.code}` };
      }),
    ];
    const prev = k > 1 ? h("button", { type: "button", class: "btn" }, "◀ 이전 부분") : h("span", {});
    prev.addEventListener("click", () => open(k - 1, true));
    const next =
      k < t.pieces.length
        ? h("button", { type: "button", class: "btn primary" }, "다음 부분 ▶")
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
    // "이 이론은" 사실 칸 (FR-X-09): 뼈대 문장 앞에 누가·언제·무엇을 먼저 쥐여 준다
    h(
      "section",
      { class: "intro-facts", "aria-labelledby": "intro-h" },
      h("div", { class: "intro-head" }, h("h2", { id: "intro-h" }, `${t.title}은`), h("a", { href: url(`${t.id}/overview/`) }, "개요 자세히 읽기 →")),
      factsEl(t.overview, "facts compact"),
    ),
    // 히어로 띠 (R-6 DS-21): 뼈대 문장이 첫 화면의 제목 역할
    h("section", { class: "hero", "aria-label": "이론 한 문장" }, h("p", { class: "eyebrow" }, "이 이론을 한 문장으로 줄이면"), sentence, h("p", { class: "hint" }, "형광펜 부분을 하나씩 눌러 보세요.")),
    panel,
    pager(undefined, { href: chapterHref(t, 1), label: `1장 ${t.chapters[0].title}` }, h("a", { href: url(`${t.id}/formulas/`) }, "수식집")),
  );
  const m = location.hash.match(/^#piece-(\d+)$/);
  if (m && Number(m[1]) >= 1 && Number(m[1]) <= t.pieces.length) open(Number(m[1]), false);
}
