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
  /** 상단바 첫 메뉴 이름 (FR-W-07) */
  theoriesHeading: string;
  verifyHeading: string;
  verifyText: string;
  /** 홈 띠 문구 (R-5 FR-X-05 0.44, R-6 DS-53·C-46) */
  home: {
    /** 머리 버튼 둘 (FR-X-05 ① 0.41). 첫 버튼은 기록이 있으면 이어 읽기가 된다 */
    start: string;
    background: string;
    /** 다시 찾아볼 곳 (C-46) */
    lookupHeading: string;
    lookup: Record<"formulas" | "glossary" | "intuitions", string>;
  };
  /** 틀린 곳 알리기 (R-5 FR-W-12). 창구를 바꿀 때 여기만 고친다 */
  report: { label: string; note: string; href: string; template: string };
  /** 장 끝 띠 (R-6 C-37, FR-C-04) */
  chapterEnd: { left: (n: number) => string; next: string; last: string; report: string };
  /** 찾을 수 없음 페이지 (R-5 FR-W-08) */
  notFound: { title: string; body: string; home: string; start: string; formulas: string; chapters: string; report: string };
  /** 감수 상태 (FR-W-05·06). 푸터와 장 제목 아래가 같이 쓴다 */
  reviewStatus: string;
  /** 장 끝 링크 보내기 (R-5 FR-W-13) */
  share: string;
  /** 홈 대배너 사진 (R-5 FR-X-10, R-2 CW-65). caption은 R-4 SR-H-15. 파일은 public/ 아래 */
  banner: { image: string; alt: string; caption: string; credit: string; license: string; source: string };
}

export const site: SitePage = {
  headline: "움직이는 시계는 느리게 갑니다. 농담 아닙니다. 왜 그런지 따라가 봅시다.",
  footerLead: "물리 이론을 문장으로 읽고 시뮬레이터로 확인하는 사이트입니다. 누구나 무료로 볼 수 있습니다.",
  definition: "수식을 직접 풀지는 못해도, 읽고 따라갈 수 있게.",
  lead: "내 시계로 재면, 나에 대해 달리는 시계는 정말로 느리게 갑니다. 어렵게만 느껴졌던 물리 이론을 문장과 시뮬레이터로 하나씩 따라가 봅니다.",
  theoriesHeading: "물리이론",
  verifyHeading: "어떻게 확인합니까",
  verifyText:
    "아직 전공자의 감수를 받지 않았습니다. 대신 화면의 숫자는 모두 같은 계산 함수에서 나오고 사이트를 고칠 때마다 자동으로 확인합니다. 문장은 자료와 대조하고, 다른 AI의 교차 검토와 커뮤니티 리뷰도 받을 예정입니다.",
  home: {
    start: "1장부터 시작",
    background: "이론 배경 먼저 보기",
    lookupHeading: "다시 찾아볼 때",
    lookup: {
      formulas: "핵심 수식 {n}개를 기호부터 풀어 읽습니다.",
      glossary: "처음 보는 말 {n}개를 쉬운 말로 적었습니다.",
      intuitions: "상식과 어긋나는 곳 {n}군데를 모았습니다.",
    },
  },
  report: {
    label: "틀린 곳 알리기",
    note: "GitHub 계정이 필요합니다.",
    href: "https://github.com/lazyduck1225/PhysicsTheoryWebsite/issues/new",
    template: "어느 문장이나 그림이 이상한지 적어 주세요.",
  },
  chapterEnd: { left: (n) => `이 장에 아직 열지 않은 질문이 ${n}개 있습니다`, next: "다음 장", last: "수식집에서 다섯 수식 다시 보기", report: "읽다가 이상한 데가 있었습니까?" },
  notFound: {
    title: "찾는 페이지가 없습니다",
    body: "주소가 바뀌었거나 잘못 입력된 것 같습니다. 아래에서 가고 싶은 곳을 골라 주세요.",
    home: "홈으로",
    start: "처음부터 읽기",
    formulas: "수식집",
    chapters: "장 목록",
    report: "사이트 안의 링크를 눌러서 왔다면 그 링크가 끊어진 것입니다.",
  },
  reviewStatus: "전공자 감수 전입니다.",
  share: "이 장 링크 보내기",
  banner: {
    image: "images/home-banner.jpg",
    alt: "검은 우주에 흰 은하와 붉은 은하 수천 개가 흩어져 있고, 가운데 오른쪽에 빛 갈래가 여섯 방향으로 뻗은 밝은 별이 있는 사진",
    caption: "제임스 웹 우주 망원경이 찍은 판도라 은하단입니다. 은하단의 큰 질량이 시공간을 휘게 해서, 그 뒤에 있는 먼 은하의 빛이 휘고 확대되어 붉은 호 모양으로 보입니다.",
    credit: "NASA, ESA, CSA, I. Labbe, R. Bezanson, A. Pagan",
    license: "CC BY 4.0",
    source: "https://esawebb.org/images/weic2305a/",
  },
};
