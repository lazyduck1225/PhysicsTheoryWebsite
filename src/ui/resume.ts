// 이어 읽기 (R-5 FR-C-06). 이론 배경 페이지에만 둔다. 사이트 홈에는 두지 않는다 (FR-X-05 0.40).
import type { Theory } from "../../content/types";
import { lastSpot, readChapters } from "../progress";
import { chapterHref } from "./hrefs";

/** 마지막으로 읽던 장·절. 그 장을 다 읽었으면 다음 장. 기록이 없거나 끝까지 읽었으면 null */
export function resumeSpot(t: Theory): { href: string; label: string } | null {
  const last = lastSpot();
  if (!last || last.theory !== t.id || !t.chapters[last.chapter - 1]) return null;
  const done = readChapters(t.id).has(last.chapter);
  if (done && last.chapter >= t.chapters.length) return null;
  const n = done ? last.chapter + 1 : last.chapter;
  const c = t.chapters[n - 1];
  const sec = done || !c.sections[last.section - 1] ? 1 : last.section;
  return {
    href: chapterHref(t, n) + (sec > 1 ? `#s${sec}` : ""),
    label: sec > 1 ? `${n}장 ${sec}. ${c.sections[sec - 1].title}` : `${n}장 ${c.title}`,
  };
}
