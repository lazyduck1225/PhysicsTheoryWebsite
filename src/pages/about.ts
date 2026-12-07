// S-50 소개·검증 방식 (R-5 NFR-V-03, R-7 A5-4). 글은 content/about.ts.
import { about } from "../../content/about";
import { site } from "../../content/site";
import { theories } from "../../content/theories";
import { h } from "../ui/dom";
import { layout, setRail } from "../ui/layout";

export function aboutPage(): void {
  const { main, rail } = layout({ theory: theories.length === 1 ? theories[0] : undefined, nav: "about", here: about.title });
  setRail(rail, [{ title: "이 사이트가 하려는 일", body: [h("p", { class: "rail-lead" }, site.definition), h("p", {}, site.lead)] }]);
  main.append(
    h("h1", {}, about.title),
    h("p", { class: "opening" }, about.lead),
    ...about.sections.flatMap((s): HTMLElement[] => [
      h("h2", s.id ? { id: s.id } : {}, s.heading),
      ...s.paras.map((p) => h("p", {}, p)),
      ...(s.list ? [h("ul", {}, s.list.map((li) => h("li", {}, li)))] : []),
    ]),
    h("h2", { id: "report" }, "틀린 곳 알리기"),
    h("p", {}, about.report.text),
    h("p", {}, h("a", { class: "btn primary", href: about.report.href, rel: "noopener" }, about.report.label)),
  );
}
