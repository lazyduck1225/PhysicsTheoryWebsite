import type { Plugin } from "vite";
import { defineConfig } from "vitest/config";
import { groups } from "./content/groups";
import { SITE_NAME } from "./content/site";
import { theories } from "./content/theories";
import { OG_HEIGHT, OG_WIDTH, ogFor } from "./src/build/og";
import { esc, pageText } from "./src/build/page-text";
import { formulaSlug } from "./src/ui/hrefs";

// GitHub Pages 주소가 https://lazyduck1225.github.io/PhysicsTheoryWebsite/ 라서 base가 필요하다.
// 나중에 개인 도메인을 붙이면 base를 "/"로 바꾼다.
const BASE = "/PhysicsTheoryWebsite/";
const SITE = SITE_NAME;
// 정식 주소의 앞부분 (R-5 NFR-P-03 0.38). 도메인을 붙이면 BASE와 함께 바꾼다
const ORIGIN = "https://lazyduck1225.github.io";

// 페이지마다 HTML 파일 하나 (D-14). 주소는 sitemap.md, 폴더 + index.html 꼴이라 끝에 /가 붙는다 [제안, architecture.md 8절].
// HTML은 손으로 만들지 않고 content/theories.ts에서 찍어 낸다 (FR-X-01). 루트 index.html만 실제 파일이다.
interface Page {
  /** base 뒤 경로. 예: "special-relativity/ch/1-light/" */
  path: string;
  title: string;
  data: Record<string, string>;
}

function pages(): Page[] {
  // 검증 방식 페이지(S-50, about/)는 내림 (R-5 NFR-V-03 0.13 [보류], IUSK-113). 다시 열면 아래 줄을 되살린다
  // { path: "about/", title: `검증 방식 · ${SITE}`, data: { page: "about" } }
  // 찾을 수 없음 (FR-W-08): GitHub Pages가 배포 폴더 맨 위 404.html을 내준다
  const out: Page[] = [{ path: "404.html", title: `찾을 수 없음 · ${SITE}`, data: { page: "notfound" } }];
  // 사이트 층 모음 페이지 (R-5 FR-X-12): 모든 이론의 것을 이론별로
  out.push({ path: "formulas/", title: `수식집 · ${SITE}`, data: { page: "site-formulas" } });
  out.push({ path: "glossary/", title: `용어집 · ${SITE}`, data: { page: "site-glossary" } });
  out.push({ path: "intuitions/", title: `직관 모음 · ${SITE}`, data: { page: "site-intuitions" } });
  // 묶음 개요 (FR-X-08)
  for (const g of groups) out.push({ path: `${g.id}/`, title: `${g.name} 개요 · ${SITE}`, data: { page: "group", group: g.id } });
  for (const t of theories) {
    const th = { theory: t.id };
    // 이론 배경·개요 두 페이지 (FR-X-09 0.24)
    out.push({ path: `${t.id}/`, title: `${t.title} 배경 · ${SITE}`, data: { page: "theory", ...th } });
    out.push({ path: `${t.id}/overview/`, title: `${t.title} 개요 · ${SITE}`, data: { page: "overview", ...th } });
    t.chapters.forEach((c, k) => out.push({ path: `${t.id}/ch/${c.slug}/`, title: `${k + 1}장 ${c.title} · ${t.title}`, data: { page: "chapter", ...th, slug: c.slug } }));
    out.push({ path: `${t.id}/formulas/`, title: `수식집 · ${t.title}`, data: { page: "formulas", ...th } });
    for (const f of t.formulas)
      out.push({ path: `${t.id}/formulas/${formulaSlug(f.id)}/`, title: `${f.code} ${f.name} · ${t.title}`, data: { page: "formula", ...th, slug: formulaSlug(f.id) } });
    out.push({ path: `${t.id}/glossary/`, title: `용어집 · ${t.title}`, data: { page: "glossary", ...th } });
    out.push({ path: `${t.id}/intuitions/`, title: `직관 모음 · ${t.title}`, data: { page: "intuitions", ...th } });
  }
  return out;
}

/** 루트 index.html은 손으로 둔 파일이라 목록에 없다. 메타와 본문 글은 같은 방법으로 넣는다 */
const HOME: Page = { path: "", title: SITE, data: { page: "home" } };

/** 주소·미리보기 그림·구조화 데이터 (R-5 NFR-P-03 0.38). 404는 정식 주소가 없다 */
function linkMeta(p: Page): string {
  const { description } = pageText(p.data, BASE);
  const image = `${ORIGIN}${BASE}${ogFor(p.data)}`;
  const lines = [
    `  <meta property="og:image" content="${image}">`,
    `  <meta property="og:image:width" content="${OG_WIDTH}">`,
    `  <meta property="og:image:height" content="${OG_HEIGHT}">`,
    `  <meta name="twitter:card" content="summary_large_image">`,
  ];
  if (p.data.page === "notfound") return [...lines, `  <meta name="robots" content="noindex">`].join("\n");
  const href = `${ORIGIN}${BASE}${p.path}`;
  const ld = {
    "@context": "https://schema.org",
    "@type": p.data.page === "home" ? "WebSite" : "LearningResource",
    name: p.title,
    description,
    url: href,
    image,
    inLanguage: "ko",
    isAccessibleForFree: true,
    ...(p.data.page === "home" ? {} : { isPartOf: { "@type": "WebSite", name: SITE, url: `${ORIGIN}${BASE}` } }),
  };
  return [
    ...lines,
    `  <meta property="og:url" content="${href}">`,
    `  <link rel="canonical" href="${href}">`,
    `  <script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>`,
  ].join("\n");
}

/** 본문 글 (R-5 NFR-P-04): 자바스크립트가 돌면 숨기고, 화면이 그려지면 통째로 바뀐다 */
const HIDE_TEXT = `  <script>document.documentElement.classList.add("js")</script>
  <style>.js .page-text{display:none}.page-text{max-width:42rem;margin:0 auto;padding:1rem;font-family:sans-serif;line-height:1.7}</style>`;
const bodyText = (p: Page) => `  <main class="page-text">${pageText(p.data, BASE).body}</main>`;

// 공유 미리보기 (R-5 NFR-P-03): 설명은 그 페이지의 원고에서 뽑는다
function meta(p: Page): string {
  const desc = esc(pageText(p.data, BASE).description);
  return [
    `  <meta name="description" content="${desc}">`,
    `  <meta property="og:type" content="website">`,
    `  <meta property="og:site_name" content="${esc(SITE)}">`,
    `  <meta property="og:title" content="${esc(p.title)}">`,
    `  <meta property="og:description" content="${desc}">`,
    `  <meta property="og:locale" content="ko_KR">`,
    linkMeta(p),
    // 로고 마크 아이콘 (R-6 C-44): public/의 파일, Vite가 base를 붙인다
    `  <link rel="icon" href="/favicon.svg" type="image/svg+xml">`,
    `  <link rel="apple-touch-icon" href="/apple-touch-icon.png">`,
    HIDE_TEXT,
  ].join("\n");
}

function html(p: Page): string {
  const attrs = Object.entries(p.data)
    .map(([k, v]) => ` data-${k}="${esc(v)}"`)
    .join("");
  return `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(p.title)}</title>
${meta(p)}
</head>
<body${attrs}>
  <noscript>이 사이트의 그림과 시뮬레이터는 자바스크립트가 있어야 움직입니다. 글은 아래에서 읽을 수 있습니다.</noscript>
${bodyText(p)}
  <script type="module" src="/src/entry.ts"></script>
</body>
</html>
`;
}

/** 찾을 수 없음 페이지를 뺀 모든 주소 (R-5 NFR-P-04) */
function sitemap(list: Page[]): string {
  const urls = [HOME, ...list].filter((p) => p.data.page !== "notfound").map((p) => `  <url><loc>${ORIGIN}${BASE}${p.path}</loc></url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
}

// 이 파일이 있는 폴더 (node 타입 없이: Vite가 설정 파일의 import.meta.url을 원래 위치로 바꿔 준다)
const ROOT = decodeURIComponent(new URL(".", import.meta.url).pathname);

function sitePages(): Plugin {
  const list = pages();
  const file = (p: Page) => (p.path.endsWith(".html") ? `${ROOT}${p.path}` : `${ROOT}${p.path}index.html`);
  const byFile = new Map(list.map((p) => [file(p), p]));
  const byUrl = new Map(list.map((p) => [`/${p.path}`, p]));
  return {
    name: "site-pages",
    config: () => ({
      build: {
        rollupOptions: {
          input: { index: `${ROOT}index.html`, ...Object.fromEntries(list.map((p) => [p.path.replace(/\/$/, "").replace(/\.html$/, ""), file(p)])) },
        },
      },
    }),
    resolveId: (id) => (byFile.has(id) ? id : null),
    load: (id) => (byFile.has(id) ? html(byFile.get(id)!) : null),
    // 루트 index.html: 메타와 본문 글을 끼워 넣는다
    transformIndexHtml: {
      order: "pre",
      handler: (src, ctx) =>
        ctx.path === "/index.html"
          ? src.replace("</head>", () => `${linkMeta(HOME)}\n${HIDE_TEXT}\n</head>`).replace("</noscript>", () => `</noscript>\n${bodyText(HOME)}`)
          : src,
    },
    generateBundle() {
      this.emitFile({ type: "asset", fileName: "sitemap.xml", source: sitemap(list) });
    },
    // 개발 서버: 같은 HTML을 주소로 돌려준다
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const reqUrl = (req as { url?: string }).url ?? "/";
        const path = reqUrl.split(/[?#]/)[0].replace(BASE.slice(0, -1), "").replace(/index\.html$/, "");
        const p = byUrl.get(path) ?? byUrl.get(`${path}/`);
        if (!p) return next();
        if (!path.endsWith("/")) {
          res.statusCode = 301;
          res.setHeader("Location", `${BASE}${p.path}`);
          return res.end();
        }
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        res.end(await server.transformIndexHtml(reqUrl, html(p)));
      });
    },
  };
}

export default defineConfig({
  base: BASE,
  plugins: [sitePages()],
  test: {
    include: ["tests/**/*.test.ts"],
    // tests/rules.test.ts가 src/style.css를 ?raw로 읽는다 (기본값은 CSS를 빈 문자열로 바꿈)
    css: { include: [/style\.css/] },
  },
});
