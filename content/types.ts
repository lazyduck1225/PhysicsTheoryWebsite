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

/** 비유·모형을 쓸 때 같은 화면에 두는 "맞는 곳 / 틀리는 곳" (R-2 CW-16, CW-40, CW-42) */
export interface Analogy {
  /** 무엇에 빗대나 */
  picture: string;
  /** 이 그림이 맞는 곳 */
  fits: string;
  /** 이 그림이 틀리는 곳 */
  breaks: string;
}

/** 6블록 (R-2 3절, R-5 FR-P-01). 화면 순서는 ①③②④⑤⑥. 조각과 챕터 섹션이 같이 쓴다 (FR-C-02). ⑥ 새로 나온 말은 term */
export interface Blocks {
  /** ① 질문 (CW-20). 의문문 한 문장. 제작자 의문으로 바꿀 수 있다 (FR-P-09) */
  question: string;
  /** ② 직관 충돌 세 칸 (CW-21, FR-P-02) */
  clash: { intuition: string; theory: string; gap: string };
  /** ③ 실험·비교 (CW-22). 예측 먼저: 선택 전에는 result를 가린다 (FR-P-04) */
  experiment: {
    /** 붙는 시뮬레이터 (R-5 FR-S의 SIM-n) 또는 비교 그림 */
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
  /** 설명 그림 (R-5 FR-P-10): R-4 4-1 대응표 ID. "FIG-03@0.8"처럼 속도를 붙일 수 있다. 흔한 생각/실제로는 칸 아래에 보인다 */
  figure?: string;
  /** 비유를 썼으면 맞는 곳 / 틀리는 곳 (CW-40) */
  analogy?: Analogy;
  /** ⑤ 가져갈 것 1~3개 (CW-24) */
  keep: string[];
  /** ⑤ 몰라도 되는 것 */
  unknowns: Unknown[];
}

/** 조각 6블록 + 끝의 "문장으로 돌아가기" */
export interface PieceBlocks extends Blocks {
  /** 끝의 "문장으로 돌아가기" 한 줄 (CW-10 닻) */
  back: string;
}

export interface Piece {
  /** 뼈대 문장에서 이 조각에 해당하는 글자 그대로 */
  text: string;
  topic: string;
  /** 개요 페이지 풀이 카드의 짧은 풀이 두세 문장 (R-5 FR-X-09 ②, R-2 CW-19). claims에 있는 진술만 쓴다 */
  gist: string;
  term: Term;
  /** 연결된 수식 id (formulas의 id) */
  formulas: string[];
  /** 연결된 챕터 번호 (1부터) */
  chapters: number[];
  /** 이 조각 문장이 기대는 R-4 진술 ID. 접힌 해설 "이 부분에 적용되는 원리"에 보인다 (FR-W-04) */
  claims: string[];
  /** 조각 6블록 본문 */
  blocks: PieceBlocks;
}

/** 챕터의 섹션 하나. 6블록 구조를 재사용한다 (FR-C-02) */
export interface Section {
  title: string;
  /** 이 섹션에서 세우는 용어 (CW-12: 섹션당 하나까지). 이름은 R-3 1절 정한 말 */
  term?: Term;
  /** 이 섹션에 붙는 수식 카드 (formulas의 id) */
  formulas: string[];
  /** 이 섹션 문장이 기대는 R-4 진술 ID. 정확성 검증 A5-1용이고, 접힌 해설 "이 절에 적용되는 원리"에 앞 세 개가 보인다 (FR-W-04) */
  claims: string[];
  blocks: Blocks;
}

/** 챕터 (R-5 FR-C, docs/screens.md 6절) */
export interface Chapter {
  slug: string;
  title: string;
  /** 장 아이콘 이름 (R-6 C-34, src/ui/icons.ts). 장식이다 */
  icon?: string;
  /** 펼치는 조각 번호, 1부터 (FR-C-01) */
  pieces: number[];
  /** 첫머리 한두 문장: 맨 위 문장의 어느 조각을 펼치는지 (CW-10) */
  opening: string;
  /** 장 맨 위 만지는 장면 (R-5 FR-C-07, R-2 CW-27). scene = R-4 4-1 그림 ID, say = 무엇을 보고 있나, ask = 풀리지 않은 물음 */
  lead: { scene: string; say: string; ask: string };
  /** 이 장의 수식 카드 요약 (formulas의 id) */
  formulas: string[];
  sections: Section[];
  /** 마지막 절 아래 "단순화한 점" (CW-41, FR-S-12) */
  simplified: string[];
  /** 주석 (예: 3장 비행기 시계, D-12). at = 붙는 섹션 번호(1부터). 그 절 끝에서 누르면 펼쳐진다 (FR-W-04 ③) */
  footnotes?: { at: number; text: string }[];
  /** 끝: 자기 말로 설명해 보기. 입력은 저장하지 않고 예시 답과 비교한다 (FR-C-03, D-17) */
  explainBack: { prompt: string; example: string };
  /** 끝: 펼친 조각으로 돌아가는 한 줄. 따옴표 안은 뼈대 문장 글자 그대로 (CW-10) */
  back: string;
  /** 출처 (CW-52: 자료 약어 + 절) */
  sources: string[];
}

/** 계산 순서 한 단계 (FR-F-03, formula-map "손으로 한 번"). value는 src/physics 값과 같아야 한다 */
export interface CalcStep {
  label: string;
  value: string;
}

/** 유도 단계 한 칸 (R-2 CW-36, R-5 FR-F-09). 한 단계에 조작 하나 */
export interface DerivationStep {
  /** 이 단계의 식 */
  expr: string;
  /** 무엇이 바뀌었나 */
  changed: string;
  /** 왜 그래도 되나 */
  why: string;
  /** 0.6c에서 이 단계의 숫자 */
  at06: string;
  /** 중학 수학을 넘는 단계: "이 사이트 범위 밖" 배지, 결과와 이유만 (FR-U-05) */
  outOfScope?: boolean;
}

/** 글자 없는 작은 그림의 이름 (R-4 FIG-14, src/figures/stills.ts) */
export type Still = "gamma" | "time" | "length" | "lorentz" | "energy" | "add" | "interval" | "chase" | "bolts" | "twins";

export interface Formula {
  id: string;
  /** 수식집의 작은 그림 (R-5 FR-X-12) */
  still?: Still;
  /** R-4 5절 ID (F1~F5, F+, S) */
  code: string;
  name: string;
  /** 화면용 수식 문자열 */
  expr: string;
  /** 스크린리더용 읽기 (NFR-A-02) */
  spoken: string;
  /** 한 줄 의미 (FR-F-01) */
  meaning: string;
  /** 이 식이 답하는 질문 하나 (수식집, R-5 FR-M-07). 물음표로 끝난다 */
  answers: string;
  /** 기호 읽기 (CW-32 ②). 예: { sym: "v", plain: "속도(기차가 달리는 빠르기)" } */
  symbols?: { sym: string; plain: string }[];
  /** 항 브래킷 주석 (CW-35). 작은 묶음 → 큰 묶음. at06은 0.6c에서의 값 (src/physics와 같아야 한다) */
  groups?: { part: string; plain: string; at06: string }[];
  /** 극한 (CW-32 ⑤): v → 0, v → c에서 어떻게 되나 */
  limits?: string;
  /** 계산 순서, 0.6c에서 (FR-F-03) */
  calc?: CalcStep[];
  /** 어디서 나왔나: 유도 단계 (CW-36, FR-F-09). 기본은 접힘 */
  steps?: DerivationStep[];
  /** 이 수식에서 가장 흔한 착각 한 줄 (FR-F-06) */
  misconception?: string;
  /** 연결: 어느 수식에서 오고 어디로 가나 (FR-F-05, R-4 5절 관계 표) */
  links?: { to: string; relation: string }[];
  /** 나오는 챕터 번호 */
  chapters?: number[];
  /** 돌려보기 탭에 붙는 시뮬레이터 (R-5 FR-S의 SIM-n) */
  sim?: string;
  /** 계산 순서를 아무 v에서 다시 만든다 ("내 숫자로", FR-F-03). calcAt(0.6)은 calc와 같아야 한다 */
  calcAt?: (v: number) => CalcStep[];
  /** 수식 지도 노드의 현재 값 한 줄 (FR-M-04) */
  valueAt?: (v: number) => string;
  /** 수식 지도에서 몇 번째 줄에 놓나 (0이 맨 위, screens.md 8절 스케치). 화면 코드는 이 값만 보고 배치한다 (FR-X-01) */
  mapRow?: number;
}

/** 기호 팝오버 (FR-T-04). R-3 2절과 같다 */
export interface SymbolEntry {
  sym: string;
  read: string;
  plain: string;
  unit: string;
}

/** 용어로 세우지 않고 일상어로 버티는 개념 (R-3 1절 아래 표). 용어집에서만 언급한다 */
export interface PlainWord {
  concept: string;
  siteWord: string;
  why: string;
}

export interface Theory {
  id: string;
  title: string;
  /** 왼쪽 메뉴에서 이 이론이 들어가는 묶음 이름 (R-5 FR-X-07). 예: "상대성이론" */
  group: string;
  /** 이론의 뼈대 문장 (R-4 1절, D-20). 전제→결론 꼴, 두세 문장까지. pieces의 text를 이어 붙이면 이 문장이 되어야 한다 */
  sentence: string;
  pieces: Piece[];
  chapters: Chapter[];
  formulas: Formula[];
  /** 기호 팝오버 (FR-T-04) */
  symbols: SymbolEntry[];
  /** 용어집에서 "이 사이트에서 쓰는 말"로 보여 줄 개념 (FR-T-03) */
  plainWords: PlainWord[];
  /** 이론 개요 (R-5 FR-X-09). 문장이 기대는 진술은 R-4 소개 진술(SR-H) */
  overview: Overview;
  /** R-4 진술의 사이트 문장 (접힌 해설 원리 카드, FR-W-04). 키는 R-4 ID */
  principles: Record<string, string>;
}

/** 사실 칸 하나. photo는 "누가" 칸의 인물 사진 (R-2 CW-65, R-6 C-49). 파일은 public/ 아래 */
export interface Fact {
  label: string;
  value: string;
  /** 값 아래 설명 세 문장 안팎 (R-5 FR-X-08 0.28) */
  detail?: string;
  photo?: { image: string; alt: string; caption: string };
}

/** 개요 페이지 (R-5 FR-X-08·09). 묶음 개요와 이론 개요가 같은 모양을 쓴다 */
export interface Overview {
  /** 페이지 첫머리 한두 문장 */
  lead: string;
  /** 사실 칸: 이론 첫 화면 "이 이론은"과 개요 머리에 함께 쓴다 */
  facts: Fact[];
  sections: OverviewSection[];
}

export interface OverviewSection {
  id: string;
  heading: string;
  paras: string[];
  list?: string[];
  /** 절 끝에 붙는 시뮬레이터 (R-5 FR-S의 SIM-n) */
  sim?: string;
  /** 이 절의 물리·역사 진술이 기대는 R-4 ID (SR-P, SR-S, SR-H). 사이트 안내만 있는 절은 빈 배열 */
  claims: string[];
}

/** 이론 묶음 (R-5 FR-X-07·08). 예: 상대성이론 */
export interface TheoryGroup {
  /** 주소 (/<id>/) */
  id: string;
  /** Theory.group과 같은 이름 */
  name: string;
  /** 제목 아래 머리 그림의 R-4 그림 ID (R-5 FR-X-08 0.25, R-6 C-29 ②). 예: "FIG-06" */
  figure?: string;
  overview: Overview;
}

/** 아직 없는 이론: 왼쪽 메뉴에 이름만 보인다 (R-5 FR-X-07) */
export interface UpcomingTheory {
  group: string;
  title: string;
  /** 홈 준비 중 카드의 예고 한 줄 (R-5 FR-X-05 0.20). 뼈대 문장 초안은 R-4에 있는 것만 */
  teaser?: string;
}
