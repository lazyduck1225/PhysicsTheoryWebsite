// 이어 읽기 (R-5 FR-C-06 0.41). 이론 배경 페이지와 홈 배너 첫 버튼(FR-X-05 ①)이 같이 쓴다. 홈 이론 카드에는 두지 않는다.
import type { Theory } from "../../content/types";
import { lastSpot, readChapters } from "../progress";
import { chapterHref } from "./hrefs";

export interface Resume {
  href: string;
  /** 자세한 이름: "이어 읽기: 3장 2. …" */
  label: string;
  /** 짧은 이름: "이어 읽기: 3장" */
  short: string;
}

/** 첫 번째 안 읽은 장. 읽던 장이면 읽던 절로. 모두 읽었으면 1장 "다시 보기". 기록이 없으면 null */
export function resumeSpot(t: Theory): Resume | null {
  const last = lastSpot();
  const mine = last?.theory === t.id ? last : undefined;
  const done = readChapters(t.id);
  if (!mine && !done.size) return null;
  const n = t.chapters.findIndex((_, i) => !done.has(i + 1)) + 1;
  if (!n) return { href: chapterHref(t, 1), label: "다시 보기", short: "다시 보기" };
  const c = t.chapters[n - 1];
  const sec = mine?.chapter === n && c.sections[mine.section - 1] ? mine.section : 1;
  const name = sec > 1 ? `${n}장 ${sec}. ${c.sections[sec - 1].title}` : `${n}장 ${c.title}`;
  return { href: chapterHref(t, n) + (sec > 1 ? `#s${sec}` : ""), label: `이어 읽기: ${name}`, short: `이어 읽기: ${n}장` };
}
