// S-1x 챕터 (R-5 FR-C, screens.md 6절): 머리 → 만지는 장면 → 절(6블록) → 친구에게 설명 → 처음 문장 → 접힌 줄(수식·단순화한 점·출처) → 이전/다음.
import type { Theory } from "../../content/types";
import { leadScene } from "../sims/lead";
import { OPEN_EVENT, renderBlocks } from "../ui/blocks";
import { h, url } from "../ui/dom";
import { reportLink } from "../ui/report";
import { shareButton } from "../ui/share";
import { formulaCard } from "../ui/formula-card";
import { chapterHref, formulaHref } from "../ui/hrefs";
import { isRead, lastSpot, markOpen, markRead, openSections, readChapters, readCountText, readingMinutes, setLast } from "../progress";
import { site } from "../../content/site";
import { chapterIcon } from "../ui/icons";
import { inlineRail, layout, progressBar, setToc } from "../ui/layout";
import { railFor, termsIn } from "../ui/rail";
import { para } from "../ui/terms";
import { ctxAfterChapter, ctxAtSection } from "./terms-at";
import { pieceHref } from "../ui/pieces";

export function chapterPage(t: Theory, slug: string): void {
  const n = t.chapters.findIndex((c) => c.slug === slug) + 1;
  const c = t.chapters[n - 1];
  const { main, toc } = layout({ theory: t, chapter: n, here: `${n}장 ${c.title}` });
  const byId = new Map(t.formulas.map((f) => [f.id, f]));
  const notes = (c.footnotes ?? []).map((f, k) => ({ ...f, n: k + 1 }));
  // 이미 읽은 장은 다 펼쳐 둔다. 아니면 절마다 답한 뒤에 열리고, 전에 연 절은 열려 있다 (FR-P-04, FR-C-06 0.37)
  const wasRead = readChapters(t.id).has(n);
  const before = openSections(t.id, n);
  const opened = c.sections.map((_, i) => wasRead || before.has(i + 1));
  let atEnd = false;
  let drawCount = (): void => {};
  /** 끝까지 내려왔고 절을 모두 열었으면 읽은 장 (FR-C-06) */
  function checkRead(): void {
    if (isRead(atEnd, opened)) markRead(t.id, n);
    drawCount();
  }
  /** 이 절의 원리·수식·용어 (FR-W-04 ②) */
  const railCards = (i: number) => {
    const sec = c.sections[i];
    const known = ctxAtSection(t, n, i + 1);
    return railFor(t, {
      formulas: sec.formulas.length ? sec.formulas : c.formulas,
      term: sec.term,
      terms: termsIn(sec.blocks, known.entries.filter((e) => known.allowed.has(e.name))),
      claims: sec.claims,
    });
  };
  const openAll = h("button", { type: "button", class: "text-btn open-all" }, "예측 건너뛰고 다 펼치기");
  openAll.addEventListener("click", () => {
    main.querySelectorAll(".quiz").forEach((q) => q.dispatchEvent(new Event(OPEN_EVENT)));
    openAll.replaceWith(h("span", { class: "open-all", role: "status" }, "다 펼쳤습니다."));
  });

  // 장 머리 (FR-W-06 0.43, R-6 C-20 0.41): 장 번호·제목 → 첫 절의 질문 → 시간·읽음·감수 → 첫머리 → 만지는 장면.
  // 핵심 문장 자리에 질문을 둔다: 답을 적으면 퀴즈보다 먼저 정답이 샌다 (FR-P-04)
  const readState = h("span", {});
  main.append(
    h(
      "header",
      { class: "page-head" },
      h("div", { class: "ch-title" }, chapterIcon(c.icon, 48), h("h1", {}, `${n}장 ${c.title}`)),
      c.sections[0] ? h("p", { class: "ch-q" }, c.sections[0].blocks.question) : null,
      h("p", { class: "ch-meta" }, h("span", { class: "read-time" }, `약 ${readingMinutes(c)}분`), readState, h("span", { class: "review-status" }, site.reviewStatus)),
      h("p", { class: "opening" }, c.opening, " ", h("a", { href: pieceHref(t, c.pieces[0]) }, "개요에서 이 문장 보기")),
      leadScene(c.lead),
      opened.every(Boolean) ? null : h("p", { class: "open-all-line" }, openAll),
    ),
  );

  c.sections.forEach((s, i) => {
    const links = s.formulas.map((id) => {
      const f = byId.get(id)!;
      return { href: formulaHref(t.id, id), label: `수식 카드 ${f.code} ${f.name}` };
    });
    // 접힌 해설 (FR-W-04 ②): 답한 뒤에 열리는 자리 안에 있어서 다시 푸는 동안에도 같이 가려진다 (FR-P-04)
    const basis = inlineRail("이 절의 원리와 수식", () => railCards(i), links);
    // 주석 (FR-W-04 ③): 누르면 그 자리에 펼쳐진다
    const secNotes = notes
      .filter((x) => x.at === i + 1)
      .map((note) => h("details", { class: "fold fn-line", id: `fn-${note.n}` }, h("summary", {}, h("sup", {}, `주 ${note.n}`), ` ${note.text.split(":")[0]}`), h("p", {}, note.text)));
    main.append(
      h("h2", { class: "section-title", id: `s${i + 1}` }, h("span", { class: "sec-topic" }, `${i + 1}. ${s.title}`), h("span", { class: "sec-q" }, s.blocks.question)),
      renderBlocks(s.blocks, {
        id: `s${i + 1}`,
        theoryId: t.id,
        ctx: ctxAtSection(t, n, i + 1),
        term: s.term,
        titled: true,
        basis,
        notes: secNotes,
        open: opened[i],
        onOpen: () => {
          opened[i] = true;
          markOpen(t.id, n, i + 1);
          checkRead();
        },
      }),
    );
  });

  // 이 페이지 목차 (FR-W-04 ①). 읽던 장을 다시 열기만 해서는 읽던 자리를 1절로 되돌리지 않는다
  const spot = lastSpot();
  if (!(spot?.theory === t.id && spot.chapter === n)) setLast(t.id, n, 1);
  setToc(
    toc,
    main.querySelector(".ch-meta")!,
    c.sections.map((s, i) => ({ head: main.querySelector<HTMLElement>(`#s${i + 1}`)!, label: `${i + 1}. ${s.title}` })),
    (k) => setLast(t.id, n, k + 1),
  );

  // 친구에게 한 문장으로 설명한다면? 저장하지 않고 접힌 모범 답과 비교한다. 채점하지 않는다 (FR-C-03, D-17)
  const ctx = ctxAfterChapter(t, n);
  const eb = h(
    "section",
    { class: "explain-back", "aria-labelledby": "eb" },
    h("h2", { id: "eb" }, "친구에게 한 문장으로 설명한다면?"),
    para(c.explainBack.prompt, ctx),
    h("textarea", { "aria-label": "내 설명", rows: "3", placeholder: "한 문장이면 충분합니다. 적은 글은 어디에도 저장되지 않습니다." }),
    h("details", { class: "model-answer" }, h("summary", {}, "모범 답 보기"), h("p", {}, c.explainBack.example)),
  );
  // 첫 화면 문장으로 돌아가는 인용은 모범 답과 떨어진 별도 칸 (R-6 C-37 0.18)
  main.append(eb, h("section", { class: "back-wrap", "aria-label": "처음 문장으로 돌아가면" }, h("p", { class: "back-head" }, "처음 문장으로 돌아가면"), h("p", { class: "back" }, c.back)));
  // 장 끝까지 내려오면 읽음으로 저장 (FR-C-06)
  new IntersectionObserver((es, ob) => {
    if (es.some((e) => e.isIntersecting)) {
      atEnd = true;
      checkRead();
      ob.disconnect();
    }
  }).observe(eb);
  progressBar(main);

  // 장 끝의 접힌 줄 (R-6 C-52)
  main.append(
    h(
      "div",
      { class: "folds end-folds" },
      c.formulas.length ? h("details", { class: "fold" }, h("summary", {}, `이 장의 수식 ${c.formulas.length}개`), ...c.formulas.map((id) => formulaCard(byId.get(id)!, t, { compact: true }))) : null,
      h("details", { class: "fold" }, h("summary", {}, "그림에서 단순화한 점"), h("ul", {}, c.simplified.map((x) => h("li", {}, x)))),
      c.sources.length ? h("details", { class: "fold footnotes" }, h("summary", {}, `출처 ${c.sources.length}개`), h("ul", {}, c.sources.map((s) => h("li", {}, s)))) : null,
    ),
  );

  // 장 끝 (FR-C-04 0.43, R-6 C-37 0.41): 읽은 장 수 → [이전 장] [다음 장으로 잇는 질문 + 버튼]
  const total = t.chapters.length;
  const count = h("b", {});
  const dots = t.chapters.map(() => h("li", {}));
  const left = h("p", { class: "ch-end-left" });
  drawCount = () => {
    const done = readChapters(t.id);
    count.textContent = readCountText(total, done.size);
    readState.textContent = done.has(n) ? "✓ 읽음" : "아직 안 읽음";
    dots.forEach((d, k) => d.classList.toggle("on", done.has(k + 1)));
    const closed = opened.filter((x) => !x).length;
    left.hidden = closed === 0;
    left.replaceChildren(h("a", { href: `#s${opened.indexOf(false) + 1}` }, site.chapterEnd.left(closed)));
  };
  drawCount();
  const nextCh = t.chapters[n];
  const prev = n > 1 ? { href: chapterHref(t, n - 1), label: `${n - 1}장 ${t.chapters[n - 2].title}` } : { href: url(`${t.id}/overview/`), label: `${t.title} 개요` };
  main.append(
    h(
      "section",
      { class: "ch-end", "aria-label": "이전과 다음" },
      h("div", { class: "ch-end-count" }, count, h("ol", { class: "ch-end-dots", "aria-hidden": "true" }, dots), left),
      h("div", { class: "ch-end-prev" }, h("span", { class: "ch-end-label" }, n > 1 ? "이전 장" : "이전"), h("a", { href: prev.href, rel: "prev" }, prev.label)),
      nextCh
        ? h(
            "div",
            { class: "ch-end-next" },
            h("span", { class: "ch-end-label" }, site.chapterEnd.next),
            h("p", {}, nextCh.sections[0]?.blocks.question ?? ""),
            h("a", { class: "btn primary", href: chapterHref(t, n + 1), rel: "next" }, `${n + 1}장 ${nextCh.title} →`),
          )
        : h("div", { class: "ch-end-next" }, h("a", { class: "btn primary", href: url(`${t.id}/formulas/`) }, `${site.chapterEnd.last} →`)),
    ),
  );
  main.append(shareButton(site.share));
  main.append(h("p", { class: "report-line" }, site.chapterEnd.report, " ", reportLink(), " · ", h("a", { href: url(`${t.id}/formulas/`) }, "수식 지도 보기")));
}
