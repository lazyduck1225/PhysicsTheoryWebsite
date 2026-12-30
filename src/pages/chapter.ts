// S-1x 챕터 (R-5 FR-C, screens.md 6절): 첫머리 → 만지는 장면 → 섹션(6블록) → 단순화한 점 → 수식 카드 요약 → 자기 말로 설명 → 이전/다음.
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
import { inlineRail, layout, openInlineNote, openRailNote, pager, progressBar, railBeside, setRail } from "../ui/layout";
import { railFor, termsIn } from "../ui/rail";
import { watchSections } from "../ui/spy";
import { para } from "../ui/terms";
import { ctxAfterChapter, ctxAtSection } from "./terms-at";
import { pieceHref } from "../ui/pieces";

export function chapterPage(t: Theory, slug: string): void {
  const n = t.chapters.findIndex((c) => c.slug === slug) + 1;
  const c = t.chapters[n - 1];
  const { main, rail } = layout({ theory: t, chapter: n, here: `${n}장 ${c.title}` });
  const byId = new Map(t.formulas.map((f) => [f.id, f]));
  const notes = (c.footnotes ?? []).map((f, k) => ({ ...f, n: k + 1 }));
  let current = 0;
  // 이미 읽은 장은 다 펼쳐 둔다. 아니면 절마다 답한 뒤에 열리고, 전에 연 절은 열려 있다 (FR-P-04, FR-C-06 0.37)
  const wasRead = readChapters(t.id).has(n);
  const before = openSections(t.id, n);
  const opened = c.sections.map((_, i) => wasRead || before.has(i + 1));
  // 다시 푸는 중인 절: 연 기록은 그대로 두고 답만 다시 가린다 (FR-P-04 0.41)
  const retrying = new Set<number>();
  let atEnd = false;
  let drawCount = (): void => {};
  /** 끝까지 내려왔고 절을 모두 열었으면 읽은 장 (FR-C-06) */
  function checkRead(): void {
    if (isRead(atEnd, opened)) markRead(t.id, n);
    drawCount();
  }
  /** 이 절의 원리·수식·용어·주석 (FR-W-04) */
  const railCards = (i: number, inline = false) => {
    const sec = c.sections[i];
    const known = ctxAtSection(t, n, i + 1);
    return railFor(t, {
      formulas: sec.formulas.length ? sec.formulas : c.formulas,
      term: sec.term,
      terms: termsIn(sec.blocks, known.entries.filter((e) => known.allowed.has(e.name))),
      claims: sec.claims,
      notes: notes.filter((x) => x.at === i + 1),
      inline,
    });
  };
  function showSection(i: number, save = true): void {
    const sec = c.sections[i];
    const heading = `${i + 1}. ${sec.title}`;
    if (save) setLast(t.id, n, i + 1);
    if (!opened[i] || retrying.has(i)) {
      setRail(rail, [{ title: "답부터 보여 주지 않습니다", body: [h("p", {}, "예상을 하나 고르면 이 절의 원리와 수식이 여기에 나옵니다.")] }, ...railFor(t, { notes: notes.filter((x) => x.at === i + 1) })], heading);
      return;
    }
    setRail(rail, railCards(i), heading);
  }

  const openAll = h("button", { type: "button", class: "text-btn open-all" }, "예측 건너뛰고 다 펼치기");
  openAll.addEventListener("click", () => {
    main.querySelectorAll(".quiz").forEach((q) => q.dispatchEvent(new Event(OPEN_EVENT)));
    openAll.replaceWith(h("span", { class: "open-all", role: "status" }, "다 펼쳤습니다."));
  });

  // 장 머리 (FR-W-06, R-6 C-20 0.17): 라임 칸 안에 장 아이콘 · 장 번호 · 제목 · 그 장 첫 절의 질문
  main.append(
    h(
      "header",
      { class: "page-head" },
      h(
        "div",
        { class: "ch-band" },
        chapterIcon(c.icon, 56),
        h(
          "div",
          {},
          h("p", { class: "eyebrow" }, h("span", { class: "ch-tag" }, `${n}장`), t.title, h("span", { class: "read-time" }, ` · 약 ${readingMinutes(c)}분`)),
          h("h1", {}, c.title),
          c.sections[0] ? h("p", { class: "ch-band-q" }, c.sections[0].blocks.question) : null,
          h("p", { class: "review-status" }, site.reviewStatus),
        ),
      ),
      h("p", { class: "opening" }, c.opening, " ", h("a", { href: pieceHref(t, c.pieces[0]) }, "개요에서 이 문장 보기")),
      leadScene(c.lead),
      h(
        "nav",
        { "aria-label": "이 장의 절" },
        h("ol", { class: "section-pills" }, c.sections.map((s, i) => h("li", {}, h("a", { href: `#s${i + 1}` }, `${i + 1}. ${s.title}`)))),
        opened.every(Boolean) ? null : openAll,
      ),
    ),
  );

  c.sections.forEach((s, i) => {
    const links = s.formulas.map((id) => {
      const f = byId.get(id)!;
      return { href: formulaHref(t.id, id), label: `수식 카드 ${f.code} ${f.name}` };
    });
    // 좁은 화면의 해설은 이 절 끝에 (FR-W-04 0.37). 절을 열어야 보인다
    const inline = inlineRail("이 절의 원리와 수식", () => railCards(i, true));
    inline.hidden = !opened[i];
    main.append(
      h("h2", { class: "section-title", id: `s${i + 1}` }, h("span", { class: "sec-num" }, String(i + 1)), s.title),
      renderBlocks(s.blocks, {
        id: `s${i + 1}`,
        theoryId: t.id,
        ctx: ctxAtSection(t, n, i + 1),
        term: s.term,
        links,
        open: opened[i],
        onOpen: () => {
          opened[i] = true;
          retrying.delete(i);
          inline.hidden = false;
          markOpen(t.id, n, i + 1);
          checkRead();
          if (i === current) showSection(i);
        },
        onRetry: () => {
          retrying.add(i);
          inline.hidden = true;
          if (i === current) showSection(i);
        },
      }),
      inline,
    );
    // 주석 표시: 내용은 해설 칸에 (FR-W-04, C-18)
    for (const note of notes.filter((x) => x.at === i + 1)) {
      const a = h("a", { id: `fnref-${note.n}`, href: `#fn-${note.n}`, class: "fn-ref" }, h("sup", {}, `주 ${note.n}`), ` ${note.text.split(":")[0]}`);
      a.addEventListener("click", (e) => {
        e.preventDefault();
        current = i;
        showSection(i);
        if (railBeside()) return openRailNote(rail, note.n);
        inline.hidden = false;
        openInlineNote(inline, note.n);
      });
      main.append(h("p", { class: "fn-line" }, a));
    }
  });

  // 오른쪽 해설 칸: 지금 읽는 절을 따라 바뀐다 (FR-W-04)
  // 읽던 장을 다시 열기만 해서는 읽던 자리를 1절로 되돌리지 않는다
  const spot = lastSpot();
  showSection(0, !(spot?.theory === t.id && spot.chapter === n));
  const heads = c.sections.map((_, i) => main.querySelector<HTMLElement>(`#s${i + 1}`)).filter((e) => e !== null);
  watchSections(heads, 0, (k) => {
    current = k;
    showSection(k);
  });

  main.append(h("details", { class: "simplified-all" }, h("summary", {}, "이 장의 그림에서 단순화한 점"), h("ul", {}, c.simplified.map((x) => h("li", {}, x)))));

  if (c.formulas.length) {
    main.append(
      h("h2", {}, "이 장의 수식"),
      ...c.formulas.map((id) => formulaCard(byId.get(id)!, t, { compact: true })),
    );
  }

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

  if (c.sources.length) main.append(h("details", { class: "footnotes" }, h("summary", {}, `이 장의 출처 ${c.sources.length}개`), h("ul", {}, c.sources.map((s) => h("li", {}, s)))));

  // 장 끝 띠 (FR-C-04, R-6 C-37): 읽은 장 수 + 다음 장 첫 절의 질문
  const total = t.chapters.length;
  const count = h("b", {});
  const dots = t.chapters.map(() => h("li", {}));
  const left = h("p", { class: "ch-end-left" });
  drawCount = () => {
    const done = readChapters(t.id);
    count.textContent = readCountText(total, done.size);
    dots.forEach((d, k) => d.classList.toggle("on", done.has(k + 1)));
    const closed = opened.filter((x) => !x).length;
    left.hidden = closed === 0;
    left.replaceChildren(h("a", { href: `#s${opened.indexOf(false) + 1}` }, site.chapterEnd.left(closed)));
  };
  drawCount();
  const nextCh = t.chapters[n];
  main.append(
    h(
      "section",
      { class: "ch-end", "aria-label": "다음으로" },
      h(
        "div",
        { class: "ch-end-count" },
        count,
        h("ol", { class: "ch-end-dots", "aria-hidden": "true" }, dots),
        left,
      ),
      nextCh
        ? h(
            "div",
            { class: "ch-end-next" },
            h("span", { class: "ch-end-label" }, site.chapterEnd.next),
            h("p", {}, nextCh.sections[0]?.blocks.question ?? ""),
            h("a", { class: "btn primary", href: chapterHref(t, n + 1) }, `${n + 1}장 ${nextCh.title} →`),
          )
        : h("div", { class: "ch-end-next" }, h("a", { class: "btn primary", href: url(`${t.id}/formulas/`) }, `${site.chapterEnd.last} →`)),
    ),
  );

  const prev = n > 1 ? { href: chapterHref(t, n - 1), label: `${n - 1}장 ${t.chapters[n - 2].title}` } : { href: url(`${t.id}/`), label: t.title };
  // 다음 장은 위 장 끝 띠가 맡는다 (C-37). 아래 줄은 이전 장과 수식집만
  main.append(shareButton(site.share));
  main.append(h("p", { class: "report-line" }, site.chapterEnd.report, " ", reportLink()));
  main.append(pager(prev, undefined, h("a", { href: url(`${t.id}/formulas/`) }, "수식집")));
}
