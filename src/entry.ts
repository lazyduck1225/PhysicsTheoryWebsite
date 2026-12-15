// 모든 페이지의 입구 하나. HTML의 <body data-page data-theory data-slug>를 보고 페이지를 만든다 (D-14, architecture.md 8절).
// HTML 파일은 vite.config.ts가 content/theories.ts에서 찍어 낸다. 화면 코드는 이론 이름을 모른다 (FR-X-01).
// 본문 글꼴 Pretendard: npm 의존성을 빌드에 넣어 로컬로 낸다. 글자 범위별로 나눠 필요한 조각만 받는다 (R-6 DS-20, R-5 NFR-D-02)
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
// 제목·숫자도 Pretendard 하나 (R-6 DS-21~23, 0.16: 명조·고정폭 폐기)
import "./style.css";
import { theories } from "../content/theories";
import { chapterPage } from "./pages/chapter";
import { formulaMapPage, formulaPage, siteFormulasPage } from "./pages/formulas";
import { glossaryPage } from "./pages/glossary";
import { homePage } from "./pages/home";
import { notFoundPage } from "./pages/notfound";
import { intuitionsPage } from "./pages/intuitions";
import { groupPage } from "./pages/overview";
import { overviewPage } from "./pages/theory-overview";
import { theoryPage } from "./pages/theory";
import { EDIT_KEY, editModeFrom } from "./edit/source-index";

const { page, theory: theoryId, slug = "", group = "" } = document.body.dataset;
const theory = theories.find((t) => t.id === theoryId);

switch (page) {
  case "theory":
    theoryPage(theory!);
    break;
  case "chapter":
    chapterPage(theory!, slug);
    break;
  case "formulas":
    formulaMapPage(theory!);
    break;
  case "formula":
    formulaPage(theory!, slug);
    break;
  case "glossary":
    glossaryPage(theory!);
    break;
  case "intuitions":
    intuitionsPage(theory!);
    break;
  case "overview":
    overviewPage(theory!);
    break;
  case "group":
    groupPage(group);
    break;
  // 사이트 층 모음 페이지 (R-5 FR-X-12)
  case "site-formulas":
    siteFormulasPage();
    break;
  case "site-glossary":
    glossaryPage();
    break;
  case "site-intuitions":
    intuitionsPage();
    break;
  case "notfound":
    notFoundPage();
    break;
  default:
    homePage();
}

// 편집 모드 (R-5 FR-W-11): ?edit=1이면 켜고 이 브라우저에 기억, ?edit=0이면 끈다. 일반 방문자는 이 코드를 내려받지 않는다
const editing = editModeFrom(location.search, localStorage.getItem(EDIT_KEY));
if (editing) {
  localStorage.setItem(EDIT_KEY, "1");
  void import("./edit/edit-mode").then((m) => m.startEditMode());
} else localStorage.removeItem(EDIT_KEY);
