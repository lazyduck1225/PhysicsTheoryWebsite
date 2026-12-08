// S-1x 챕터 (R-5 FR-C, screens.md 6절): 첫머리 → 섹션(6블록) → 메인 시뮬레이터 → 수식 카드 요약 → 자기 말로 설명 → 이전/다음.
import type { Theory } from "../../content/types";
import { createSim } from "../sims";
import { renderBlocks } from "../ui/blocks";
import { h, url } from "../ui/dom";
import { chapterHref, formulaCard, formulaHref } from "../ui/formula-card";
import { markRead, readingMinutes, setLast } from "../progress";
import { layout, openRailNote, pager, progressBar, setRail } from "../ui/layout";
import { railFor, termsIn } from "../ui/rail";
import { para } from "../ui/terms";
import { ctxAfterChapter, ctxAtSection } from "./terms-at";

export function chapterPage(t: Theory, slug: string): void {
  const n = t.chapters.findIndex((c) => c.slug === slug) + 1;
  const c = t.chapters[n - 1];
  const { main, rail } = layout({ theory: t, chapter: n, here: `${n}장 ${c.title}` });
  const byId = new Map(t.formulas.map((f) => [f.id, f]));
  const notes = (c.footnotes ?? []).map((f, k) => ({ ...f, n: k + 1 }));
  let current = 0;
  function showSection(i: number): void {
    const sec = c.sections[i];
    const known = ctxAtSection(t, n, i + 1);
    setRail(
      rail,
      railFor(t, {
        formulas: sec.formulas.length ? sec.formulas : c.formulas,
        term: sec.term,
        terms: termsIn(sec.blocks, known.entries.filter((e) => known.allowed.has(e.name))),
        claims: sec.claims,
        notes: notes.filter((x) => x.at === i + 1),
      }),
      `${i + 1}. ${sec.title}`,
    );
    setLast(t.id, n, i + 1);
  }

  // 장 머리 띠 (FR-W-06, R-6 C-20)
  main.append(
    h(
      "header",
      { class: "page-head" },
      h("p", { class: "eyebrow" }, h("span", { class: "ch-tag" }, `${n}장`), t.title, h("span", { class: "read-time" }, ` · 약 ${readingMinutes(c)}분`)),
      h("h1", {}, c.title),
      h("p", { class: "opening" }, c.opening, " ", h("a", { href: url(`${t.id}/#piece-${c.pieces[0]}`) }, "첫 화면에서 보기")),
      h(
        "nav",
        { "aria-label": "이 장의 섹션" },
        h("ol", { class: "section-pills" }, c.sections.map((s, i) => h("li", {}, h("a", { href: `#s${i + 1}` }, `${i + 1}. ${s.title}`)))),
      ),
    ),
  );

  c.sections.forEach((s, i) => {
    const links = s.formulas.map((id) => {
      const f = byId.get(id)!;
      return { href: formulaHref(t.id, id), label: `수식 카드 ${f.code} ${f.name}` };
    });
    main.append(
      h("h2", { class: "section-title", id: `s${i + 1}` }, `${i + 1}. ${s.title}`),
      renderBlocks(s.blocks, { id: `s${i + 1}`, theoryId: t.id, ctx: ctxAtSection(t, n, i + 1), term: s.term, links }),
    );
    // 주석 표시: 내용은 해설 칸에 (FR-W-04, C-18)
    for (const note of notes.filter((x) => x.at === i + 1)) {
      const a = h("a", { id: `fnref-${note.n}`, href: `#fn-${note.n}`, class: "fn-ref" }, h("sup", {}, `주 ${note.n}`), ` ${note.text.split(":")[0]}`);
      a.addEventListener("click", (e) => {
        e.preventDefault();
        current = i;
        showSection(i);
        openRailNote(rail, note.n);
      });
      main.append(h("p", { class: "fn-line" }, a));
    }
  });

  // 오른쪽 해설 칸: 지금 읽는 절을 따라 바뀐다 (FR-W-04)
  showSection(0);
  const heads = c.sections.map((_, i) => main.querySelector<HTMLElement>(`#s${i + 1}`)).filter((e) => e !== null);
  const spy = new IntersectionObserver(
    () => {
      // 화면 위쪽 1/3 선을 지난 마지막 절
      const line = innerHeight / 3;
      let k = 0;
      heads.forEach((el, i) => {
        if (el.getBoundingClientRect().top < line) k = i;
      });
      if (k !== current) {
        current = k;
        showSection(k);
      }
    },
    { rootMargin: "0px 0px -66% 0px", threshold: [0, 1] },
  );
  heads.forEach((el) => spy.observe(el));

  main.append(h("h2", {}, "직접 돌려 보기"), createSim(c.sim, { simplified: c.simplified }));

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
  main.append(eb, h("p", { class: "back" }, c.back));
  // 장 끝까지 내려오면 읽음으로 저장 (FR-C-06)
  new IntersectionObserver((es, ob) => {
    if (es.some((e) => e.isIntersecting)) {
      markRead(t.id, n);
      ob.disconnect();
    }
  }).observe(eb);
  progressBar(main);

  if (c.sources.length) main.append(h("details", { class: "footnotes" }, h("summary", {}, `이 장의 출처 ${c.sources.length}개`), h("ul", {}, c.sources.map((s) => h("li", {}, s)))));

  const prev = n > 1 ? { href: chapterHref(t, n - 1), label: `${n - 1}장 ${t.chapters[n - 2].title}` } : { href: url(`${t.id}/`), label: "첫 화면" };
  const next = n < t.chapters.length ? { href: chapterHref(t, n + 1), label: `${n + 1}장 ${t.chapters[n].title}` } : { href: url(`${t.id}/formulas/`), label: "수식집" };
  main.append(pager(prev, next, h("a", { href: url(`${t.id}/formulas/`) }, "수식집")));
}
