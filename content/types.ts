/**
 * 이론 하나를 이루는 데이터 모양. 새 이론은 content/<이론-id>/index.ts 하나를 만들고
 * content/theories.ts 목록에 추가하면 된다. 코드(src/)는 이 모양만 안다.
 */

/** "모른다" 종류 (FR-U). "out-of-scope"는 열린 질문 5(FM-5) 결정 전까지 후보. */
export type UnknownKind = "later-chapter" | "premise" | "nobody-knows" | "out-of-scope";

export interface Term {
  name: string;
  /** 일상어 설명. 이름보다 먼저 보인다 (FR-T-01) */
  plain: string;
}

export interface Piece {
  /** 한 문장에서 이 조각에 해당하는 글자 그대로 */
  text: string;
  topic: string;
  term: Term;
  /** 연결된 수식 id (formulas의 id) */
  formulas: string[];
  /** 연결된 챕터 번호 (1부터) */
  chapters: number[];
}

export interface Chapter {
  slug: string;
  title: string;
}

export interface Formula {
  id: string;
  name: string;
  /** 화면용 수식 문자열 */
  expr: string;
  /** 스크린리더용 읽기 (NFR-A-02) */
  spoken: string;
  /** 한 줄 의미 (FR-F-01) */
  meaning: string;
}

export interface Theory {
  id: string;
  title: string;
  /** 이론을 압축한 한 문장. pieces의 text를 이어 붙이면 이 문장이 되어야 한다 */
  sentence: string;
  pieces: Piece[];
  chapters: Chapter[];
  formulas: Formula[];
}
