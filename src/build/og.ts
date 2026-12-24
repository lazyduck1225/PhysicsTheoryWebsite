// 링크 미리보기 그림 목록 (R-5 NFR-P-03 0.38). 그림은 scripts/og-images.mjs가 이 목록으로 만들어 public/og/에 둔다.
// 그림에 들어가는 글은 제목뿐이다. 본문을 고칠 때마다 그림을 다시 만들지 않기 위해서다.
import { SITE_NAME, site } from "../../content/site";
import { theories } from "../../content/theories";
import type { PageData } from "./page-text";

export interface OgCard {
  /** public/ 아래 파일 */
  file: string;
  /** 장면을 가져올 페이지 (base 뒤 경로) */
  page: string;
  eyebrow: string;
  title: string;
}

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

export function ogCards(): OgCard[] {
  // 이론 그림은 홈 머리 문구와 같은 장면(달리는 시계)을 쓴다
  const [ch] = site.home.example;
  return [
    { file: "og/home.png", page: "", eyebrow: "움직이며 배우는 물리 이론", title: SITE_NAME },
    ...theories.flatMap((t) => [
      { file: `og/${t.id}.png`, page: `${t.id}/ch/${(t.chapters[ch - 1] ?? t.chapters[0]).slug}/`, eyebrow: t.group, title: t.title },
      ...t.chapters.map((c, i) => ({ file: `og/${t.id}-${c.slug}.png`, page: `${t.id}/ch/${c.slug}/`, eyebrow: `${t.title} ${i + 1}장`, title: c.title })),
    ]),
  ];
}

/** 이 페이지의 미리보기 그림: 장은 그 장, 이론 안은 그 이론, 나머지는 홈 */
export function ogFor(data: PageData): string {
  if (data.page === "chapter") return `og/${data.theory}-${data.slug}.png`;
  return data.theory ? `og/${data.theory}.png` : "og/home.png";
}
