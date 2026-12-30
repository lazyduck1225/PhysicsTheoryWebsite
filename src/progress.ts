// 읽기 진행 (R-5 FR-C-05·06, FR-H-08). 브라우저 저장소에만 둔다: 서버로 보내지 않는다.
// 저장소를 못 쓰는 환경(사생활 모드 등)에서는 조용히 아무것도 하지 않는다.
import type { Chapter } from "../content/types";

const KEY = "pts:v1";

interface Store {
  /** 첫 방문 안내를 닫았나 */
  guideSeen?: boolean;
  /** 이론 id → 읽은 장 번호 */
  read?: Record<string, number[]>;
  /** 이론 id → 장 번호 → 답하거나 건너뛰어 연 절 번호 (1부터) */
  open?: Record<string, Record<string, number[]>>;
  /** 마지막으로 읽던 자리 */
  last?: { theory: string; chapter: number; section: number };
}

function load(): Store {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}") as Store;
  } catch {
    return {};
  }
}

function save(s: Store): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* 저장소를 못 쓰면 표시 없이 그냥 읽힌다 */
  }
}

/** 분당 읽는 글자 수 (FR-C-05). 한글 비전공 글 기준으로 잡은 값 [검토 필요] */
export const CHARS_PER_MIN = 500;

/** 장을 읽는 데 걸리는 시간(분, 올림). 원고 글자만 센다: 공백·기호·수식 문자열 제외 */
export function readingMinutes(c: Chapter): number {
  const text = JSON.stringify([c.opening, c.sections.map((s) => s.blocks), c.explainBack.prompt, c.back]);
  const chars = (text.match(/[가-힣A-Za-z0-9]/g) ?? []).length;
  return Math.max(1, Math.ceil(chars / CHARS_PER_MIN));
}

export function guideSeen(): boolean {
  return load().guideSeen === true;
}

export function setGuideSeen(v: boolean): void {
  save({ ...load(), guideSeen: v });
}

export function readChapters(theory: string): Set<number> {
  return new Set(load().read?.[theory] ?? []);
}

/** 읽은 장 수를 적는 한 가지 말 (FR-C-06 0.41) */
export function readCountText(total: number, done: number): string {
  return `${total}개 장 중 ${done}개 읽음`;
}

export function markRead(theory: string, chapter: number): void {
  const s = load();
  const list = new Set(s.read?.[theory] ?? []);
  if (list.has(chapter)) return;
  list.add(chapter);
  save({ ...s, read: { ...s.read, [theory]: [...list].sort((a, b) => a - b) } });
}

/** 이 장에서 전에 연 절 (1부터). 읽다 만 장에 다시 오면 열어 둔다 (FR-C-06 0.37) */
export function openSections(theory: string, chapter: number): Set<number> {
  return new Set(load().open?.[theory]?.[chapter] ?? []);
}

export function markOpen(theory: string, chapter: number, section: number): void {
  const s = load();
  const mine = s.open?.[theory] ?? {};
  const list = new Set(mine[chapter] ?? []);
  if (list.has(section)) return;
  list.add(section);
  save({ ...s, open: { ...s.open, [theory]: { ...mine, [chapter]: [...list].sort((a, b) => a - b) } } });
}

/** 읽은 장으로 칠 수 있나: 끝까지 내려왔고 절을 모두 열었다 (FR-C-06) */
export function isRead(atEnd: boolean, opened: readonly boolean[]): boolean {
  return atEnd && opened.every(Boolean);
}

export function setLast(theory: string, chapter: number, section: number): void {
  save({ ...load(), last: { theory, chapter, section } });
}

export function lastSpot(): Store["last"] | undefined {
  return load().last;
}
