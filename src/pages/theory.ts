// S-00 이론 소개 (R-5 FR-X-09 0.22, PC-06 맥락 먼저): 머리·사실 칸 → 배경 → 뼈대 문장(조각을 누르면 아래에 조각 패널, FR-H·FR-P) → 장 지도.
// 처음에는 아무 조각도 열지 않는다. 주소 #piece-n으로 바로 열 수 있다 (sitemap.md).
import type { Theory } from "../../content/types";
import { renderBlocks } from "../ui/blocks";
import { h, reducedMotion, url } from "../ui/dom";
import { chapterHref, formulaHref } from "../ui/formula-card";
import { layout, pager, setLinked, setRail } from "../ui/layout";
import { railFor, termsIn } from "../ui/rail";
import { circled } from "../ui/math";
import { factsEl, overviewSections } from "./overview";
import { chapterMap } from "../ui/chapter-map";
import { ctxAtPiece } from "./terms-at";
import { guideSeen, lastSpot, readChapters, setGuideSeen } from "../progress";

/** 이어 읽기 (FR-C-06): 마지막으로 읽던 장·절. 그 장을 다 읽었으면 다음 장. 기록이 없으면 비운다 */
export function resumeLink(t: Theory): HTMLElement | null {
  const last = lastSpot();
  if (!last || last.theory !== t.id || !t.chapters[last.chapter - 1]) return null;
  const done = readChapters(t.id).has(last.chapter);
  if (done && last.chapter >= t.chapters.length) return null;
  const n = done ? last.chapter + 1 : last.chapter;
  const c = t.chapters[n - 1];
  const sec = done ? 1 : last.section;
  const href = chapterHref(t, n) + (sec > 1 ? `#s${sec}` : "");
  const label = sec > 1 ? `${n}장 ${sec}. ${c.sections[sec - 1].title}` : `${n}장 ${c.title}`;
  return h("p", { class: "resume" }, h("a", { class: "btn", href }, `이어 읽기: ${label} →`));
}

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

  // 첫 방문 안내 (FR-H-08, C-27): 처음 한 번만. 닫으면 다시 안 보이고 "사용법 다시 보기"로 연다
  const okBtn = h("button", { type: "button", class: "btn primary" }, "알겠습니다");
  const guide = h(
    "section",
    { class: "first-guide", "aria-labelledby": "guide-h", hidden: guideSeen() },
    h("h2", { id: "guide-h" }, "이 페이지는 이렇게 읽습니다"),
    h(
      "ol",
      {},
      h("li", {}, "문장의 형광펜 부분을 하나 누릅니다."),
      h("li", {}, "아래에 그 부분의 질문, 먼저 예상해 볼 실험, 짧은 설명이 펼쳐집니다."),
      h("li", {}, "오른쪽 해설 칸에서 원리와 수식을 읽습니다. 끝까지 읽으면 장으로 이어집니다."),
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
    // ① 머리 (FR-X-09 0.22): 이론 이름, 첫머리, 사실 칸, 세 부분 바로가기
    h(
      "header",
      { class: "page-head theory-head" },
      h("p", { class: "eyebrow" }, `${t.group} · 이론 소개`),
      h("h1", {}, `${t.title} 소개`),
      h("p", { class: "opening" }, t.overview.lead),
      factsEl(t.overview, "facts compact"),
      h(
        "nav",
        { class: "jump-row", "aria-label": "이 페이지 차례" },
        h("ol", {}, [["#about", "1. 배경"], ["#sentence", "2. 한 문장으로 줄이면"], ["#chapters-h", `3. ${t.chapters.length}장으로 따라가기`]].map(([href, label]) => h("li", {}, h("a", { href }, label)))),
      ),
    ),
    // ② 배경 먼저 (PC-06 맥락 먼저, R-2 CW-19)
    ...overviewSections(t),
    // ③ 뼈대 문장 (R-6 DS-21): 조각 패널은 문장 바로 아래
    h("h2", { id: "sentence", class: "about-h" }, "한 문장으로 줄이면"),
    guide,
    h("section", { class: "hero", "aria-label": "이론 한 문장" }, h("p", { class: "eyebrow" }, "이 이론을 한 문장으로 줄이면"), sentence, h("p", { class: "hint" }, "형광펜 부분을 하나씩 눌러 보세요. ", againBtn), resumeLink(t)),
    panel,
    // ④ 장 지도
    h("section", { class: "theory-chapters", "aria-labelledby": "chapters-h" }, h("h2", { id: "chapters-h", class: "about-h" }, `${t.chapters.length}장으로 따라가기`), chapterMap(t, false)),
    pager(undefined, { href: chapterHref(t, 1), label: `1장 ${t.chapters[0].title}` }, h("a", { href: url(`${t.id}/formulas/`) }, "수식집")),
  );
  const m = location.hash.match(/^#piece-(\d+)$/);
  if (m && Number(m[1]) >= 1 && Number(m[1]) <= t.pieces.length) open(Number(m[1]), false);
  // 개요 절 등 다른 자리로 바로 가는 주소 (옛 개요 주소가 #about으로 넘어온다)
  else if (location.hash.length > 1) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
}
