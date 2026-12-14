import type { Plugin } from "vite";
import { defineConfig } from "vitest/config";
import { groups } from "./content/groups";
import { SITE_NAME, site } from "./content/site";
import { theories } from "./content/theories";

// GitHub Pages 주소가 https://lazyduck1225.github.io/PhysicsTheoryWebsite/ 라서 base가 필요하다.
// 나중에 개인 도메인을 붙이면 base를 "/"로 바꾼다.
const BASE = "/PhysicsTheoryWebsite/";
const SITE = SITE_NAME;

// 페이지마다 HTML 파일 하나 (D-14). 주소는 sitemap.md, 폴더 + index.html 꼴이라 끝에 /가 붙는다 [제안, architecture.md 8절].
// HTML은 손으로 만들지 않고 content/theories.ts에서 찍어 낸다 (FR-X-01). 루트 index.html만 실제 파일이다.
interface Page {
  /** base 뒤 경로. 예: "special-relativity/ch/1-light/" */
  path: string;
  title: string;
  data: Record<string, string>;
}

const formulaSlug = (id: string) => (id === "add" ? "velocity-add" : id);

function pages(): Page[] {
  // 검증 방식 페이지(S-50, about/)는 내림 (R-5 NFR-V-03 0.13 [보류], IUSK-113). 다시 열면 아래 줄을 되살린다
  // { path: "about/", title: `검증 방식 · ${SITE}`, data: { page: "about" } }
  // 찾을 수 없음 (FR-W-08): GitHub Pages가 배포 폴더 맨 위 404.html을 내준다
  const out: Page[] = [{ path: "404.html", title: `찾을 수 없음 · ${SITE}`, data: { page: "notfound" } }];
  // 묶음 개요 (FR-X-08)
  // 사이트 층 모음 페이지 (R-5 FR-X-12): 모든 이론의 것을 이론별로
  out.push({ path: "formulas/", title: `수식집 · ${SITE}`, data: { page: "site-formulas" } });
  out.push({ path: "glossary/", title: `용어집 · ${SITE}`, data: { page: "site-glossary" } });
  out.push({ path: "intuitions/", title: `직관 모음 · ${SITE}`, data: { page: "site-intuitions" } });
  for (const g of groups) out.push({ path: `${g.id}/`, title: `${g.name} 개요 · ${SITE}`, data: { page: "group", group: g.id } });
  for (const t of theories) {
    const th = { theory: t.id };
    out.push({ path: `${t.id}/`, title: `${t.title} 소개 · ${SITE}`, data: { page: "theory", ...th } });
    // 옛 개요 주소: 이론 페이지 #about으로 넘긴다 (FR-X-09 0.21)
    out.push({ path: `${t.id}/overview/`, title: `개요 · ${t.title}`, data: { page: "overview", ...th } });
    t.chapters.forEach((c, k) => out.push({ path: `${t.id}/ch/${c.slug}/`, title: `${k + 1}장 ${c.title} · ${t.title}`, data: { page: "chapter", ...th, slug: c.slug } }));
    out.push({ path: `${t.id}/formulas/`, title: `수식집 · ${t.title}`, data: { page: "formulas", ...th } });
    for (const f of t.formulas)
      out.push({ path: `${t.id}/formulas/${formulaSlug(f.id)}/`, title: `${f.code} ${f.name} · ${t.title}`, data: { page: "formula", ...th, slug: formulaSlug(f.id) } });
    out.push({ path: `${t.id}/glossary/`, title: `용어집 · ${t.title}`, data: { page: "glossary", ...th } });
    out.push({ path: `${t.id}/intuitions/`, title: `직관 모음 · ${t.title}`, data: { page: "intuitions", ...th } });
  }
  return out;
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

// 공유 미리보기 (R-5 NFR-P-03 0.20): 설명 문장은 홈 머리 문구 + 한 줄 소개
const DESC = `${site.headline} ${site.footerLead}`;
function meta(title: string): string {
  return [
    `  <meta name="description" content="${esc(DESC)}">`,
    `  <meta property="og:type" content="website">`,
    `  <meta property="og:site_name" content="${esc(SITE)}">`,
    `  <meta property="og:title" content="${esc(title)}">`,
    `  <meta property="og:description" content="${esc(DESC)}">`,
    `  <meta property="og:locale" content="ko_KR">`,
    // 로고 마크 아이콘 (R-6 C-44): public/의 파일, Vite가 base를 붙인다
    `  <link rel="icon" href="/favicon.svg" type="image/svg+xml">`,
    `  <link rel="apple-touch-icon" href="/apple-touch-icon.png">`,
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
${meta(p.title)}
</head>
<body${attrs}>
  <noscript>이 사이트의 그림과 시뮬레이터는 자바스크립트가 있어야 움직입니다.</noscript>
  <script type="module" src="/src/entry.ts"></script>
</body>
</html>
`;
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
