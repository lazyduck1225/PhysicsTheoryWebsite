// 이론 개요 (R-5 FR-X-09 ② 0.24, R-6 C-47): 뼈대 문장 → 조각마다 풀이 카드(짧은 풀이 + "실험해 보기" 접힘 6블록) → 장 지도.
// 문장의 조각을 누르면 그 카드로 간다. 원리·수식은 펼친 실험 끝의 접힌 줄에 있다 (FR-W-04 ②). 주소 #piece-n은 그 카드의 실험을 펼친 채 연다.
import type { Theory } from "../../content/types";
import { renderBlocks } from "../ui/blocks";
import { h, reducedMotion, url } from "../ui/dom";
import { chapterHref, formulaHref } from "../ui/hrefs";
import { inlineRail, layout, pager, setLinked, tocFromHeads } from "../ui/layout";
import { basicsRail, railFor, termsIn } from "../ui/rail";
import { circled } from "../ui/math";
import { chapterMap } from "../ui/chapter-map";
import { ctxAtPiece } from "./terms-at";
import { guideSeen, setGuideSeen } from "../progress";

export function overviewPage(t: Theory): void {
  const frame = layout({ theory: t, nav: "overview", here: "개요" });
  const { main, map } = frame;
  const scroll = (el: Element) => el.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "start" });

  // 조각 버튼: <button>은 큰 글자에서 줄바꿈이 안 돼 span + role="button" (R-6 DS-21)
  const buttons = t.pieces.map((p, k) => {
    const b = h("span", { class: "piece", role: "button", tabindex: 0, "aria-pressed": "false", "aria-controls": `piece-${k + 1}` }, p.text.trim(), h("sup", {}, circled(k)));
    b.addEventListener("click", () => select(k + 1, true));
    b.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        select(k + 1, true);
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

  // 조각 풀이 카드 (C-47): 실험 패널은 처음 펼칠 때 만든다
  const opened: boolean[] = t.pieces.map(() => false);
  const cards = t.pieces.map((p, i) => {
    const k = i + 1;
    const panel = h("div", { class: "piece-panel", id: `piece-${k}-ex`, hidden: true });
    const toggle = h("button", { type: "button", class: "btn", "aria-expanded": "false", "aria-controls": `piece-${k}-ex` }, "실험해 보기 ▾");
    toggle.addEventListener("click", () => expand(k, panel.hidden === true));
    const more = p.chapters.map((n) => h("a", { href: chapterHref(t, n) }, `${n}장 ${t.chapters[n - 1].title}`));
    return {
      panel,
      toggle,
      el: h(
        "li",
        { class: "piece-card", id: `piece-${k}` },
        h("h3", {}, h("span", { class: "piece-num" }, circled(i)), ` ${p.topic}`),
        h("p", { class: "piece-quote" }, h("mark", { class: "hl" }, p.text.trim())),
        h("p", { class: "piece-gist" }, p.gist),
        h(
          "div",
          { class: "piece-foot" },
          h("p", { class: "piece-more" }, "자세히: ", more.flatMap((a, j) => (j ? [", ", a] : [a]))),
          toggle,
        ),
        panel,
      ),
    };
  });

  const railCards = (k: number) => {
    const p = t.pieces[k - 1];
    const known = ctxAtPiece(t, k);
    return railFor(t, { formulas: p.formulas, term: p.term, terms: termsIn(p.blocks, known.entries.filter((e) => known.allowed.has(e.name))), claims: p.claims, claimsTitle: "이 부분에 적용되는 원리", formulasTitle: "이 부분의 수식" });
  };

  /** 조각 고르기: 문장 표시·왼쪽 메뉴 연결 장을 그 조각으로 */
  function select(k: number, go: boolean): void {
    const p = t.pieces[k - 1];
    buttons.forEach((b, j) => b.setAttribute("aria-pressed", String(j === k - 1)));
    cards.forEach((c, j) => c.el.classList.toggle("on", j === k - 1));
    setLinked(map, p.chapters);
    history.replaceState(null, "", `#piece-${k}`);
    if (go) scroll(cards[k - 1].el);
  }

  /** 실험 펼치기·접기 (6블록 패널, FR-P) */
  function expand(k: number, open: boolean): void {
    const c = cards[k - 1];
    const p = t.pieces[k - 1];
    if (open && !opened[k - 1]) {
      opened[k - 1] = true;
      const links = [
        ...p.chapters.map((n) => ({ href: chapterHref(t, n), label: `더 자세히: ${n}장 ${t.chapters[n - 1].title}` })),
        ...p.formulas.map((id) => {
          const f = t.formulas.find((x) => x.id === id)!;
          return { href: formulaHref(t.id, id), label: `수식 카드 ${f.code}` };
        }),
      ];
      const next =
        k < t.pieces.length
          ? h("button", { type: "button", class: "btn primary" }, `다음 부분 ${circled(k)} ▶`)
          : h("a", { class: "btn primary", href: chapterHref(t, 1) }, `다음: 1장 ${t.chapters[0].title} ▶`);
      if (k < t.pieces.length)
        next.addEventListener("click", () => {
          select(k + 1, true);
          expand(k + 1, true);
        });
      c.panel.append(
        renderBlocks(p.blocks, { id: `piece-${k}`, theoryId: t.id, ctx: ctxAtPiece(t, k), term: p.term, back: p.blocks.back, links }),
        inlineRail("이 부분의 원리와 수식", () => railCards(k)),
        h("div", { class: "pager" }, h("span", { class: "muted" }, `${k} / ${t.pieces.length}`), next),
      );
    }
    c.panel.hidden = !open;
    c.toggle.setAttribute("aria-expanded", String(open));
    c.toggle.textContent = open ? "실험 접기 ▴" : "실험해 보기 ▾";
    if (open) select(k, false);
  }

  // 첫 방문 안내 (FR-H-08 0.24, C-27): 처음 한 번만
  const okBtn = h("button", { type: "button", class: "btn primary" }, "알겠습니다");
  const guide = h(
    "section",
    { class: "first-guide", "aria-labelledby": "guide-h", hidden: guideSeen() },
    h("h2", { id: "guide-h" }, "이 페이지는 이렇게 읽습니다"),
    h(
      "ol",
      {},
      h("li", {}, "문장의 형광펜 부분을 누르면 그 부분의 풀이로 갑니다."),
      h("li", {}, "풀이의 \"실험해 보기\"를 펼치면 질문이 나옵니다. 답을 예상해 보면 결과와 설명이 이어집니다."),
      h("li", {}, "원리와 수식은 실험 맨 끝의 접힌 줄에 있습니다."),
    ),
    h("div", { class: "btn-row" }, okBtn),
  );
  const againBtn = h("button", { type: "button", class: "text-btn" }, "사용법 다시 보기");
  okBtn.addEventListener("click", () => {
    guide.hidden = true;
    setGuideSeen(true);
    againBtn.focus();
  });
  againBtn.addEventListener("click", () => {
    guide.hidden = false;
    guide.scrollIntoView({ block: "nearest" });
    okBtn.focus();
  });

  main.append(
    h(
      "header",
      { class: "page-head theory-head" },
      h("p", { class: "eyebrow" }, `${t.group} · 개요`),
      h("h1", {}, `${t.title} 개요`),
      h("p", { class: "opening" }, `${t.title}이 말하는 것을 한 문장에 담았습니다. 문장을 ${t.pieces.length}부분으로 나눠, 부분마다 짧은 풀이와 실험을 하나씩 붙였습니다.`),
    ),
    guide,
    h("section", { class: "hero", "aria-label": "이론 한 문장" }, h("p", { class: "eyebrow" }, "이 이론을 한 문장으로 줄이면"), sentence, h("p", { class: "hint" }, "형광펜 부분을 누르면 아래 풀이로 갑니다. ", againBtn)),
    inlineRail("이 이론의 출발점", () => basicsRail(t, "overview")),
    h("h2", { id: "pieces-h", class: "about-h" }, "부분마다 풀어 보면"),
    h("ol", { class: "piece-cards" }, cards.map((c) => c.el)),
    h("section", { class: "theory-chapters", "aria-labelledby": "chapters-h" }, h("h2", { id: "chapters-h", class: "about-h" }, `${t.chapters.length}장으로 따라가기`), chapterMap(t)),
    pager({ href: url(`${t.id}/`), label: `${t.title} 배경` }, { href: chapterHref(t, 1), label: `1장 ${t.chapters[0].title}` }),
  );
  tocFromHeads(frame, main.querySelector(".page-head")!);
  const m = location.hash.match(/^#piece-(\d+)$/);
  if (m && Number(m[1]) >= 1 && Number(m[1]) <= t.pieces.length) {
    expand(Number(m[1]), true);
    cards[Number(m[1]) - 1].el.scrollIntoView();
  }
}
