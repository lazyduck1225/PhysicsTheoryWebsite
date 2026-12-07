// 사이트 홈 문구 (R-5 FR-X-05, screens.md 3-1). 사이트 문장은 해요체(R-2). 초안: Claude, 승인: 상현 [검토 필요]
// 검증 요약은 content/about.ts "어떻게 확인하나요"와 어긋나지 않게 쓴다.

export interface SitePage {
  /** 사이트 정의 문장 (plan.md, A0 확정) */
  definition: string;
  lead: string;
  theoriesHeading: string;
  /** 준비 중 이론 카드의 한 줄 */
  upcomingNote: string;
  readHeading: string;
  readLead: string;
  steps: { name: string; text: string }[];
  verifyHeading: string;
  verifyText: string;
}

export const site: SitePage = {
  definition: "수식을 직접 풀지는 못해도, 읽고 따라갈 수 있게.",
  lead: "과학 이론의 핵심 수식이 어디서 어떻게 나오는지, 문장과 시뮬레이터로 따라가 봐요.",
  theoriesHeading: "이론",
  upcomingNote: "지금 만들고 있어요.",
  readHeading: "수식은 이렇게 읽어요",
  readLead: "한 번에 다 읽지 않아요. 세 층으로 나눠서 봐요.",
  steps: [
    { name: "기호", text: "식에 나온 글자 하나하나가 무엇을 가리키는지 봐요." },
    { name: "항", text: "기호가 모인 덩어리가 어떤 일을 하는지 봐요." },
    { name: "식 전체", text: "덩어리들이 모여 결국 무슨 말을 하는지 읽어요." },
  ],
  verifyHeading: "어떻게 확인하나요",
  verifyText:
    "아직 전공자의 감수를 받지 않았어요. 대신 화면의 숫자는 모두 같은 계산 함수에서 나오고 사이트를 고칠 때마다 자동으로 확인해요. 문장은 자료와 대조하고, 다른 AI의 교차 검토와 커뮤니티 리뷰도 받을 예정이에요.",
};
