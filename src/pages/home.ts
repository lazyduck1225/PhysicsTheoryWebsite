// 사이트 첫 화면 (R-5 FR-X-05): 이론 고르기. 이론이 하나인 동안은 그 이론으로 바로 보낸다 (sitemap.md).
import { theories } from "../../content/theories";
import { h, url } from "../ui/dom";
import { layout, SITE_NAME } from "../ui/layout";

export function homePage(): void {
  if (theories.length === 1) {
    location.replace(url(`${theories[0].id}/`));
    return;
  }
  const { main } = layout({});
  main.append(
    h("h1", {}, SITE_NAME),
    h("p", {}, "어떤 이론부터 볼까요?"),
    h("ul", {}, theories.map((t) => h("li", {}, h("a", { href: url(`${t.id}/`) }, t.title), h("div", { class: "muted" }, t.sentence)))),
  );
}
