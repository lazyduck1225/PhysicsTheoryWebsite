// 모든 페이지의 입구 하나. HTML의 <body data-page data-theory data-slug>를 보고 페이지를 만든다 (D-14, architecture.md 8절).
// HTML 파일은 vite.config.ts가 content/theories.ts에서 찍어 낸다. 화면 코드는 이론 이름을 모른다 (FR-X-01).
import "./style.css";
import { theories } from "../content/theories";
import { aboutPage } from "./pages/about";
import { chapterPage } from "./pages/chapter";
import { formulaMapPage, formulaPage } from "./pages/formulas";
import { glossaryPage } from "./pages/glossary";
import { homePage } from "./pages/home";
import { theoryPage } from "./pages/theory";

const { page, theory: theoryId, slug = "" } = document.body.dataset;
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
  case "about":
    aboutPage();
    break;
  default:
    homePage();
}
