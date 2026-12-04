/**
 * 이론 하나를 이루는 데이터 모양. 새 이론은 content/<이론-id>/index.ts 하나를 만들고
 * content/theories.ts 목록에 추가하면 된다. 코드(src/)는 이 모양만 안다.
 */

/** "모른다" 종류 (R-5 FR-U). "out-of-scope"는 이 사이트 범위 밖 (D-06 확정, FR-U-05). */
export type UnknownKind = "later-chapter" | "premise" | "nobody-knows" | "out-of-scope";

export interface Term {
  name: string;
  /** 일상어 설명. 이름보다 먼저 보인다 (FR-T-01). R-3 1절 "일상어 설명"과 같다 */
  plain: string;
  /** ⑥ 블록에서 plain 뒤에 붙는 한두 문장 (선택) */
  more?: string;
}

/** ⑤ "몰라도 되는 것" 한 항목 (R-2 CW-24, R-5 FR-P-07) */
export interface Unknown {
  text: string;
  kind: UnknownKind;
  /** 어디서 다루는지. kind가 later-chapter일 때 (예: "1장 끝", "조각 ⑤") */
  where?: string;
}

/** ③ 실험의 선택지 (R-2 CW-22) */
export interface Choice {
  text: string;
  /** 맞는 답 */
  correct?: boolean;
  /** 흔히 틀리는 예상이면 그 생각을 한 줄로. 선택지 중 하나 이상에 있어야 한다 */
  misconception?: string;
}

/** 조각 6블록 (R-2 3절, R-5 FR-P-01). ⑥ 새로 나온 말은 Piece.term */
export interface PieceBlocks {
  /** ① 질문 (CW-20). 의문문 한 문장. 제작자 의문으로 바꿀 수 있다 (FR-P-09) */
  question: string;
  /** ② 직관 충돌 세 칸 (CW-21, FR-P-02) */
  clash: { intuition: string; theory: string; gap: string };
  /** ③ 실험·비교 (CW-22). 예측 먼저: 선택 전에는 result를 가린다 (FR-P-04) */
  experiment: {
    /** 붙는 시뮬레이터 (R-5 FR-S). 동작은 public/prototype/index.html 기준 */
    sim: string;
    prompt: string;
    choices: Choice[];
    result: string;
    /** 결과 뒤 비교표 (선택, CW-16) */
    table?: { head: string[]; rows: string[][] };
    /** "이걸 해 보세요" (R-5 FR-S-13) */
    tryThis: string;
  };
  /** ④ 짧은 설명 (CW-23). what = "무엇을 말하나" 문단(2~3개, CW-03), why = "왜 그런가" 문단(접힘, CW-13) */
  explain: { what: string[]; why: string[] };
  /** ⑤ 가져갈 것 1~3개 (CW-24) */
  keep: string[];
  /** ⑤ 몰라도 되는 것 */
  unknowns: Unknown[];
  /** 끝의 "문장으로 돌아가기" 한 줄 (CW-10 닻) */
  back: string;
}

export interface Piece {
  /** 뼈대 문장에서 이 조각에 해당하는 글자 그대로 */
  text: string;
  topic: string;
  term: Term;
  /** 연결된 수식 id (formulas의 id) */
  formulas: string[];
  /** 연결된 챕터 번호 (1부터) */
  chapters: number[];
  /** 조각 6블록 본문 */
  blocks: PieceBlocks;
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
  /** 기호 읽기 (CW-32 ②). 예: { sym: "v", plain: "속도(기차가 달리는 빠르기)" } */
  symbols?: { sym: string; plain: string }[];
  /** 항 브래킷 주석 (CW-35). 작은 묶음 → 큰 묶음. at06은 0.6c에서의 값 (src/physics와 같아야 한다) */
  groups?: { part: string; plain: string; at06: string }[];
  /** 극한 (CW-32 ⑤): v → 0, v → c에서 어떻게 되나 */
  limits?: string;
}

export interface Theory {
  id: string;
  title: string;
  /** 이론의 뼈대 문장 (R-4 1절, D-20). 전제→결론 꼴, 두세 문장까지. pieces의 text를 이어 붙이면 이 문장이 되어야 한다 */
  sentence: string;
  pieces: Piece[];
  chapters: Chapter[];
  formulas: Formula[];
}
