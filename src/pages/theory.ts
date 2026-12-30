// 이론 배경 (R-5 FR-X-09 ① 0.24, PC-06 맥락 먼저): 머리·사실 칸 → 연표 → 배경 절 → 다음: 개요.
// 뼈대 문장과 조각은 개요 페이지(theory-overview.ts)로 옮겼다. 옛 주소 #piece-n은 개요로 넘긴다.
import type { Theory } from "../../content/types";
import { h, url } from "../ui/dom";
import { inlineRail, layout, pager, tocFromHeads } from "../ui/layout";
import { basicsRail } from "../ui/rail";
import { factsEl, overviewSections } from "./overview";
import { resumeSpot } from "../ui/resume";

export function theoryPage(t: Theory): void {
  // 옛 주소 /<이론>/#piece-n → 개요 (FR-X-09 0.24)
  if (/^#piece-\d+$/.test(location.hash)) {
    location.replace(url(`${t.id}/overview/`) + location.search + location.hash);
    return;
  }
  const frame = layout({ theory: t });
  const { main } = frame;
  const spot = resumeSpot(t);
  main.append(
    h(
      "header",
      { class: "page-head theory-head" },
      h("p", { class: "eyebrow" }, `${t.group} · 배경`),
      h("h1", {}, `${t.title} 배경`),
      h("p", { class: "opening" }, t.overview.lead),
      factsEl(t.overview, "facts compact"),
      spot ? h("p", { class: "resume" }, h("a", { class: "btn", href: spot.href }, `${spot.label} →`)) : null,
    ),
    inlineRail("이 이론의 출발점", () => basicsRail(t, "overview")),
    ...overviewSections(t),
    pager(undefined, { href: url(`${t.id}/overview/`), label: `다음: ${t.title} 개요` }),
  );
  tocFromHeads(frame, main.querySelector(".page-head")!);
  if (location.hash.length > 1) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
}
