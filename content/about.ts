// S-50 소개·검증 방식 (R-5 NFR-V-03, R-7 5절 A5-4, screens.md 9절). 사이트 공통 페이지라 이론 폴더 밖에 둔다.
// 초안: 문구는 Claude, 승인은 상현 (A5-4). 오류 제보 창구는 공개 직전에 정한다 (지금은 GitHub 이슈). [검토 필요]
// 출처 표기는 R-2 CW-60~CW-63 라이선스를 따른다 (대중서는 내용 참고만).

export interface AboutPage {
  title: string;
  lead: string;
  sections: { id?: string; heading: string; paras: string[]; list?: string[] }[];
  report: { text: string; label: string; href: string };
}

export const about: AboutPage = {
  title: "이 사이트와 검증 방식",
  lead: "과학 이론의 수식을 직접 풀지는 못해도 읽고, 어디서 어떻게 나오는지 따라갈 수 있게 돕는 사이트입니다. 돈을 받지 않고 만듭니다.",
  sections: [
    {
      heading: "누가 만들었습니까",
      paras: [
        "물리를 전공하지 않은 한 사람이 기획하고, AI(Claude)와 함께 글과 시뮬레이터를 만듭니다. 지금은 시험판입니다. 글과 그림은 계속 고칩니다.",
      ],
    },
    {
      heading: "전공자가 감수했습니까",
      paras: [
        "아직 아닙니다. 물리 전공자의 감수를 받지 않았습니다. 감수를 받게 되면 이 페이지에 날짜와 함께 적겠습니다.",
        "대신 아래 네 가지 방법으로 틀린 곳을 줄이고 있습니다. 그래도 틀린 곳이 있을 수 있습니다. 찾으면 알려 주세요.",
      ],
    },
    {
      id: "verify",
      heading: "어떻게 확인합니까",
      paras: ["사이트가 말하는 물리 내용은 모두 한 문서(이론 정의서)에 진술로 적고, 진술마다 출처를 붙입니다. 화면의 글은 이 진술만 씁니다."],
      list: [
        "자동 테스트: 화면에 나오는 숫자는 모두 같은 계산 함수에서 나옵니다. 사이트를 고칠 때마다 기대값과 맞는지 자동으로 확인합니다. (지금 돌고 있습니다)",
        "출처 대조: 문장마다 자료의 어느 절에서 왔는지, 또는 확립된 사실인지 표시합니다. (진행 중)",
        "다른 AI의 교차 검토: 원고를 서로 다른 AI 모델 둘 이상에게 검토받고, 지적마다 고치거나 반론을 기록합니다. (예정)",
        "커뮤니티 리뷰: 공개 전에 물리를 아는 분들께 시험판을 보여 드리고 의견을 받습니다. (예정)",
      ],
    },
    {
      id: "sources",
      heading: "출처",
      paras: ["설명과 숫자는 아래 자료와 대조했습니다. 자료의 숫자는 그대로 옮기지 않고 다시 계산했습니다."],
      list: [
        "Taylor & Wheeler, Spacetime Physics 2판 (1992). CC BY 4.0",
        "Einstein, On the Electrodynamics of Moving Bodies (1905). 1923 영역판",
        "Einstein, Does the Inertia of a Body Depend upon its Energy-Content? (1905). 1923 영역판",
        "Einstein, Relativity: The Special and General Theory. 내용만 참고했습니다",
        "Particle Data Group, 뮤온 수명 값",
      ],
    },
  ],
  report: {
    text: "틀린 곳, 헷갈리는 곳을 찾으면 알려 주세요. 어느 페이지의 어느 문장인지 적어 주시면 고치기 쉽습니다.",
    label: "오류 알리기 (GitHub)",
    href: "https://github.com/lazyduck1225/PhysicsTheoryWebsite/issues",
  },
};
