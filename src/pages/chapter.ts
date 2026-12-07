// S-1x 챕터 (R-5 FR-C, screens.md 6절): 첫머리 → 섹션(6블록) → 메인 시뮬레이터 → 수식 카드 요약 → 자기 말로 설명 → 이전/다음.
import type { Theory } from "../../content/types";
import { createSim } from "../sims";
import { renderBlocks } from "../ui/blocks";
import { h, url } from "../ui/dom";
import { chapterHref, formulaCard, formulaHref } from "../ui/formula-card";
import { layout, pager, setRail } from "../ui/layout";
import { railFor, termsIn } from "../ui/rail";
import { para } from "../ui/terms";
import { ctxAfterChapter, ctxAtSection } from "./terms-at";

export function chapterPage(t: Theory, slug: string): void {
  const n = t.chapters.findIndex((c) => c.slug === slug) + 1;
  const c = t.chapters[n - 1];
  const { main, rail } = layout({ theory: t, chapter: n, here: `${n}장 ${c.title}` });
  const byId = new Map(t.formulas.map((f) => [f.id, f]));

  // 장 머리 띠 (FR-W-06, R-6 C-20)
  main.append(
    h(
      "header",
      { class: "page-head" },
      h("p", { class: "eyebrow" }, `${t.title} · ${n}장`),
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
  });

  // 오른쪽 보조 칸: 지금 읽는 절을 따라 바뀐다 (FR-W-04)
  const nextCh = n < t.chapters.length ? [n + 1] : [];
  const showSection = (i: number) => {
    const sec = c.sections[i];
    const known = ctxAtSection(t, n, i + 1);
    setRail(rail, railFor(t, { formulas: sec.formulas.length ? sec.formulas : c.formulas, term: sec.term, terms: termsIn(sec.blocks, known.entries.filter((e) => known.allowed.has(e.name))), chapters: nextCh, chaptersTitle: "다음 장" }));
  };
  showSection(0);
  const heads = c.sections.map((_, i) => main.querySelector<HTMLElement>(`#s${i + 1}`)).filter((e) => e !== null);
  let current = 0;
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

  // 자기 말로 설명해 보기: 저장하지 않고 예시 답과 비교 (FR-C-03, D-17)
  const ex = h("div", { class: "result", hidden: true }, h("b", {}, "예시 답 "), c.explainBack.example);
  const showEx = h("button", { type: "button", class: "btn" }, "예시 답 보기");
  showEx.addEventListener("click", () => {
    ex.hidden = false;
    showEx.remove();
  });
  const ctx = ctxAfterChapter(t, n);
  main.append(
    h(
      "section",
      { class: "explain-back", "aria-labelledby": "eb" },
      h("h2", { id: "eb" }, "자기 말로 설명해 보기"),
      para(c.explainBack.prompt, ctx),
      h("textarea", { "aria-label": "내 설명", placeholder: "여기에 적어 보세요. 적은 글은 어디에도 저장되지 않습니다." }),
      h("div", { class: "btn-row" }, showEx),
      ex,
    ),
    h("p", { class: "back" }, c.back),
  );

  if (c.footnotes?.length) main.append(h("h2", {}, "각주"), h("ol", { class: "footnotes" }, c.footnotes.map((f) => h("li", {}, f))));
  if (c.sources.length) main.append(h("details", { class: "footnotes" }, h("summary", {}, `이 장의 출처 ${c.sources.length}개`), h("ul", {}, c.sources.map((s) => h("li", {}, s)))));

  const prev = n > 1 ? { href: chapterHref(t, n - 1), label: `${n - 1}장 ${t.chapters[n - 2].title}` } : { href: url(`${t.id}/`), label: "첫 화면" };
  const next = n < t.chapters.length ? { href: chapterHref(t, n + 1), label: `${n + 1}장 ${t.chapters[n].title}` } : { href: url(`${t.id}/formulas/`), label: "수식 지도" };
  main.append(pager(prev, next, h("a", { href: url(`${t.id}/formulas/`) }, "수식 지도")));
}
