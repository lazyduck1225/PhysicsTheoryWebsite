// 사이트 홈 문구 (R-5 FR-X-05, screens.md 3-1). 사이트 문장은 합니다체(R-2). 초안: Claude, 승인: 상현 [검토 필요]
// 검증 요약은 content/about.ts "어떻게 확인합니까"와 어긋나지 않게 쓴다.

/** 사이트 이름 (R-5 FR-W-10): PhysicaLab 한 가지. 화면·빌드는 이 값만 쓴다 */
export const SITE_NAME = "PhysicaLab";

export interface SitePage {
  /** 홈 머리 문구 (R-5 FR-X-05 0.18, 컨셉 "알면 재밌어지는 물리학 이론"). 물리 진술 R-4 SR-S-05 */
  headline: string;
  /** 푸터 한 줄 소개 (R-5 FR-W-05 0.20): 지금 목적(PC-01)을 화면 말로 */
  footerLead: string;
  /** 사이트 정의 문장 (plan.md, A0 확정) */
  definition: string;
  lead: string;
  /** 머리 오른쪽 수식 읽기 예 (R-6 C-23): 수식 id, 보일 묶음(groups[].part), 머리글 */
  exampleFormula: string;
  exampleGroup: string;
  exampleCaption: string;
  theoriesHeading: string;
  /** 홈 이론 지도 첫머리 (FR-X-05 0.21 ②) */
  theoriesLead: string;
  /** 준비 중 이론 뒤에 붙는 말 */
  upcomingNote: string;
  verifyHeading: string;
  verifyText: string;
  /** 홈 여섯 띠 문구 (R-5 FR-X-05 0.17, R-6 DS-53). {n}·{theory}는 화면 코드가 데이터에서 센 값으로 바꾼다 */
  home: {
    counts: string;
    mapHeading: string;
    mapLead: string;
    firstCard: string;
    formulasHeading: string;
    formulasLead: string;
    readingHeading: string;
    readingLead: string;
    intuitionsHeading: string;
    intuitionsLead: string;
    /** 직관 맛보기에 고르는 자리: [장, 절] (1부터) */
    intuitionPicks: [number, number][];
    seeAll: string;
  };
  /** 장 끝 띠 (R-6 C-37, FR-C-04) */
  chapterEnd: { read: string; next: string; last: string };
  /** 찾을 수 없음 페이지 (R-5 FR-W-08) */
  notFound: { title: string; body: string; home: string; start: string; formulas: string; chapters: string };
  /** 홈 대배너 사진 (R-5 FR-X-10, R-2 CW-65). caption은 R-4 SR-H-15. 파일은 public/ 아래 */
  banner: { image: string; alt: string; caption: string; credit: string; license: string; source: string };
}

export const site: SitePage = {
  headline: "움직이는 시계는 느리게 갑니다. 농담 아닙니다. 왜 그런지 따라가 봅시다.",
  footerLead: "어렵게만 느껴졌던 물리 이론을 문장과 시뮬레이터로 하나씩 따라가 보는 사이트입니다. 돈을 받지 않고 만듭니다.",
  definition: "수식을 직접 풀지는 못해도, 읽고 따라갈 수 있게.",
  lead: "내 시계로 재면, 나에 대해 달리는 시계는 정말로 느리게 갑니다. 어렵게만 느껴졌던 물리 이론을 문장과 시뮬레이터로 하나씩 따라가 봅니다.",
  exampleFormula: "gamma",
  exampleGroup: "√(1 − v²/c²)",
  exampleCaption: "예를 들어 이 식은 이렇게 읽습니다",
  theoriesHeading: "이론 지도",
  theoriesLead: "지금 읽을 수 있는 이론과 만들고 있는 이론입니다. 이론은 계속 늘어납니다.",
  upcomingNote: "준비 중입니다.",
  verifyHeading: "어떻게 확인합니까",
  verifyText:
    "아직 전공자의 감수를 받지 않았습니다. 대신 화면의 숫자는 모두 같은 계산 함수에서 나오고 사이트를 고칠 때마다 자동으로 확인합니다. 문장은 자료와 대조하고, 다른 AI의 교차 검토와 커뮤니티 리뷰도 받을 예정입니다.",
  home: {
    counts: "이론 {theories}개 · {chapters}장 · 핵심 수식 {formulas}개 · 다 읽어도 약 {minutes}분",
    mapHeading: "{chapters}장으로 따라가는 {theory}",
    mapLead: "장마다 질문 하나에서 출발합니다. 처음이라면 소개에서 배경부터 읽으세요.",
    firstCard: "이 이론이 왜 나왔는지 배경부터 읽고, 이론 전체를 한 문장으로 줄여 봅니다.",
    formulasHeading: "수식은 다섯 개면 됩니다",
    formulasLead: "숫자는 모두 기차가 빛 속도의 0.6배로 달릴 때 값입니다.",
    readingHeading: "수식을 읽는다는 것",
    readingLead: "기호 하나하나가 무엇인지, 몇 글자씩 묶으면 무슨 뜻인지, 식 전체가 무엇을 말하는지 차례로 읽습니다.",
    intuitionsHeading: "읽다 보면 \"정말?\" 하게 되는 곳",
    intuitionsLead: "흔한 생각과 실제로는 어떤지를 나란히 놓았습니다.",
    intuitionPicks: [[3, 1], [4, 1], [6, 1]],
    seeAll: "전체 보기",
  },
  chapterEnd: { read: "장 읽음", next: "다음 장", last: "수식집에서 다섯 수식 다시 보기" },
  notFound: {
    title: "찾는 페이지가 없습니다",
    body: "주소가 바뀌었거나 잘못 입력된 것 같습니다. 아래에서 가고 싶은 곳을 골라 주세요.",
    home: "홈으로",
    start: "처음부터 읽기",
    formulas: "수식집",
    chapters: "장 목록",
  },
  banner: {
    image: "images/home-banner.jpg",
    alt: "검은 우주에 흰 은하와 붉은 은하 수천 개가 흩어져 있고, 가운데 오른쪽에 빛 갈래가 여섯 방향으로 뻗은 밝은 별이 있는 사진",
    caption: "제임스 웹 우주 망원경이 찍은 판도라 은하단입니다. 은하단의 큰 질량이 시공간을 휘게 해서, 그 뒤에 있는 먼 은하의 빛이 휘고 확대되어 붉은 호 모양으로 보입니다.",
    credit: "NASA, ESA, CSA, I. Labbe, R. Bezanson, A. Pagan",
    license: "CC BY 4.0",
    source: "https://esawebb.org/images/weic2305a/",
  },
};
