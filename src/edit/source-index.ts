// 편집 모드 문장 색인 (R-5 FR-W-11, IUSK-131). 화면의 글이 content/의 어느 파일 몇째 줄 문자열에서 왔는지 찾는다.
// 순수 함수만 둔다 (DOM 없음): tests/edit-mode.test.ts가 같은 함수를 검사한다.

/** GitHub 저장소와 편집 기준 브랜치 (저장소 이름은 FR-W-10에 따라 바꾸지 않는다) */
export const REPO = "lazyduck1225/PhysicsTheoryWebsite";
export const BRANCH = "main";

export interface SourceString {
  /** 저장소 기준 경로. 예: content/special-relativity/chapters/3-time.ts */
  file: string;
  /** 1부터 */
  line: number;
  /** 따옴표 안 원문 */
  text: string;
  /** 비교용 (norm) */
  key: string;
}

/** 비교용 글자: 강조 표시(==, **)를 떼고 한글만 남긴다. 수식(KaTeX)·숫자·기호는 화면과 원고의 모양이 달라서 뺀다 */
export function norm(s: string): string {
  return s
    .replace(/==|\*\*/g, "")
    .replace(/\\[nt"'`\\]/g, " ")
    .replace(/[^가-힣]/g, "");
}

const LITERAL = /"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'|`((?:[^`\\]|\\.)*)`/g;

/** TS 원고 한 파일에서 한글이 든 문자열과 그 줄 번호를 뽑는다. 주석 줄은 건너뛴다 */
export function parseStrings(file: string, src: string): SourceString[] {
  const out: SourceString[] = [];
  src.split("\n").forEach((raw, i) => {
    const line = raw.trim();
    if (line.startsWith("//") || line.startsWith("*") || line.startsWith("/*")) return;
    for (const m of raw.matchAll(LITERAL)) {
      const text = m[1] ?? m[2] ?? m[3] ?? "";
      const key = norm(text);
      if (key.length >= 2) out.push({ file, line: i + 1, text, key });
    }
  });
  return out;
}

/**
 * 화면 글(text)에 가장 잘 맞는 원고 문자열. 점수 = 겹친 한글 글자 수.
 * ① 원고 문자열이 화면 글 안에 통째로 있음 ② 화면 글(8자 이상)이 원고 문자열 안에 있음 ③ 원고 앞 10자가 화면 글 안에 있음(수식이 끼어 끊긴 문장)
 */
export function bestMatch(text: string, index: SourceString[]): SourceString | null {
  const e = norm(text);
  if (e.length < 2) return null;
  let best: SourceString | null = null;
  let score = 0;
  for (const s of index) {
    let sc = 0;
    if (e.includes(s.key)) sc = s.key.length;
    else if (e.length >= 8 && s.key.includes(e)) sc = e.length;
    else if (s.key.length >= 10 && e.includes(s.key.slice(0, 10))) sc = 10;
    // 짧은 말(세 글자 이하)은 여러 곳에 있어 화면 글 전체와 같을 때만 믿는다
    if (sc < 4 && s.key !== e) continue;
    if (sc > score) {
      score = sc;
      best = s;
    }
  }
  return best;
}

/** GitHub 웹 편집기 주소: 그 파일의 그 줄 */
export function editUrl(s: Pick<SourceString, "file" | "line">): string {
  return `https://github.com/${REPO}/edit/${BRANCH}/${s.file}#L${s.line}`;
}

/** 주소 ?edit=1 켬, ?edit=0 끔, 없으면 이 브라우저에 기억된 값 */
export const EDIT_KEY = "physicalab-edit";
export function editModeFrom(search: string, stored: string | null): boolean {
  const q = new URLSearchParams(search).get("edit");
  if (q === "1") return true;
  if (q === "0") return false;
  return stored === "1";
}
