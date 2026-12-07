// 사이트 홈 문구 (R-5 FR-X-05, screens.md 3-1). 사이트 문장은 합니다체(R-2). 초안: Claude, 승인: 상현 [검토 필요]
// 검증 요약은 content/about.ts "어떻게 확인합니까"와 어긋나지 않게 쓴다.

export interface SitePage {
  /** 사이트 정의 문장 (plan.md, A0 확정) */
  definition: string;
  lead: string;
  /** 머리 오른쪽 수식 읽기 예 (R-6 C-23): 수식 id, 보일 묶음(groups[].part), 머리글 */
  exampleFormula: string;
  exampleGroup: string;
  exampleCaption: string;
  theoriesHeading: string;
  /** 준비 중 이론 뒤에 붙는 말 */
  upcomingNote: string;
  verifyHeading: string;
  verifyText: string;
  /** 홈 대배너 사진 (R-5 FR-X-10, R-2 CW-65). caption은 R-4 SR-H-15. 파일은 public/ 아래 */
  banner: { image: string; alt: string; caption: string; credit: string; license: string; source: string };
}

export const site: SitePage = {
  definition: "수식을 직접 풀지는 못해도, 읽고 따라갈 수 있게.",
  lead: "과학 이론의 핵심 수식이 어디서 어떻게 나오는지, 문장과 시뮬레이터로 따라가 봅니다.",
  exampleFormula: "gamma",
  exampleGroup: "√(1 − v²/c²)",
  exampleCaption: "예를 들어 이 식은 이렇게 읽습니다",
  theoriesHeading: "이론",
  upcomingNote: "준비 중입니다.",
  verifyHeading: "어떻게 확인합니까",
  verifyText:
    "아직 전공자의 감수를 받지 않았습니다. 대신 화면의 숫자는 모두 같은 계산 함수에서 나오고 사이트를 고칠 때마다 자동으로 확인합니다. 문장은 자료와 대조하고, 다른 AI의 교차 검토와 커뮤니티 리뷰도 받을 예정입니다.",
  banner: {
    image: "images/home-banner.jpg",
    alt: "어두운 우주를 배경으로 가운데 밝은 은하를 둘러싼 주황빛 고리와 흩어진 은하들",
    caption: "허블 우주 망원경이 찍은 아인슈타인 고리입니다. 앞쪽 은하단의 질량이 시공간을 휘게 해서, 거의 일직선 뒤에 있는 먼 은하의 빛이 휘어 고리 모양으로 보입니다.",
    credit: "ESA/Hubble & NASA, S. Jha",
    license: "CC BY 4.0",
    source: "https://esahubble.org/images/potw2050a/",
  },
};
