// 이론 배경 (R-5 FR-X-09 ① 0.24, PC-06 맥락 먼저): 머리·사실 칸 → 연표 → 배경 절 → 다음: 개요.
// 뼈대 문장과 조각은 개요 페이지(theory-overview.ts)로 옮겼다. 옛 주소 #piece-n은 개요로 넘긴다.
import type { Theory } from "../../content/types";
import { h, url } from "../ui/dom";
import { chapterHref } from "../ui/formula-card";
import { layout, pager, setRail } from "../ui/layout";
import { basicsRail } from "../ui/rail";
import { factsEl, overviewSections } from "./overview";
import { lastSpot, readChapters } from "../progress";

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
  // 옛 주소 /<이론>/#piece-n → 개요 (FR-X-09 0.24)
  if (/^#piece-\d+$/.test(location.hash)) {
    location.replace(url(`${t.id}/overview/`) + location.search + location.hash);
    return;
  }
  const { main, rail } = layout({ theory: t });
  setRail(rail, basicsRail(t, "overview"));
  main.append(
    h(
      "header",
      { class: "page-head theory-head" },
      h("p", { class: "eyebrow" }, `${t.group} · 배경`),
      h("h1", {}, `${t.title} 배경`),
      h("p", { class: "opening" }, t.overview.lead),
      factsEl(t.overview, "facts compact"),
      resumeLink(t),
    ),
    ...overviewSections(t),
    pager(undefined, { href: url(`${t.id}/overview/`), label: `다음: ${t.title} 개요` }),
  );
  if (location.hash.length > 1) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
}
