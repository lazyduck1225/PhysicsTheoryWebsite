// 링크 미리보기 그림을 만든다 (R-5 NFR-P-03 0.38). 목록은 src/build/og.ts, 결과는 public/og/.
// 쓰는 법: npm run build && node scripts/og-images.mjs
// Playwright(Chromium)가 있어야 한다. 저장소 의존성에는 넣지 않는다: 제목이나 장면이 바뀔 때만 한 번 돌린다.
import { mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { createServer, preview } from "vite";

const { chromium } = createRequire(import.meta.url)("playwright");

const loader = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const { ogCards, OG_WIDTH, OG_HEIGHT } = await loader.ssrLoadModule("/src/build/og.ts");
const cards = ogCards();
await loader.close();

const site = await preview({ preview: { port: 4199 }, logLevel: "error" });
const base = site.resolvedUrls.local[0];
const browser = await chromium.launch();
await mkdir("public/og", { recursive: true });

// 사이트의 장면을 그대로 옮겨 온다. 홈은 홈 체험 무대, 장은 맨 위 장면
const CSS = `
  body { margin: 0; }
  .og { display: grid; grid-template-columns: 540px 1fr; width: ${OG_WIDTH}px; height: ${OG_HEIGHT}px; background: var(--lime); color: var(--lime-ink); overflow: hidden; }
  .og-say { display: flex; flex-direction: column; justify-content: space-between; padding: 56px 40px 52px 56px; }
  .og-eyebrow { margin: 0 0 18px; font-size: 28px; font-weight: 600; }
  .og-title { margin: 0; font-size: 68px; font-weight: 700; line-height: 1.18; letter-spacing: -.02em; word-break: keep-all; }
  .og-title.long { font-size: 54px; }
  .og-name { display: flex; align-items: center; gap: 14px; }
  .og-name .logo { width: 44px; height: 44px; }
  .og-name .wordmark { height: 27px; width: auto; fill: currentColor; }
  .og .stage { margin: 0; padding: 0; display: flex; align-items: center; justify-content: center; overflow: hidden; }
  .og .stage { background-image: linear-gradient(var(--s-grid) 1px, transparent 1px), linear-gradient(90deg, var(--s-grid) 1px, transparent 1px); background-size: 44px 44px; }
  .og .sim { border: 0; background: none; margin: 0; padding: 0; }
  .og .sim .scene { margin: 0; padding: 0; border: 0; background: none; box-shadow: none; }
  .og .sim .scene svg { width: 620px; height: 590px; background: none; }
`;

async function make(card) {
  // 휴대폰용 장면이 정사각에 가깝고 글자가 커서 작은 미리보기에서도 읽힌다
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
  await page.goto(base + card.page, { waitUntil: "networkidle" });
  await page.evaluate(
    ({ card, css }) => {
      // 복사본을 쓴다: 원본은 화면 폭이 바뀌면 넓은 장면으로 다시 그려진다
      const scene = document.querySelector(card.page ? ".lead .scene svg" : ".hero-stage > svg").cloneNode(true);
      const logo = document.querySelector(".logo").cloneNode(true);
      const word = document.querySelector(".wordmark").cloneNode(true);
      const el = (tag, cls, ...kids) => {
        const e = document.createElement(tag);
        e.className = cls;
        e.append(...kids);
        return e;
      };
      scene.querySelectorAll(".grab-ring").forEach((x) => x.remove());
      const box = el("div", "scene hero-stage", scene);
      const style = document.createElement("style");
      style.textContent = css;
      document.head.append(style);
      document.body.replaceChildren(
        el(
          "div",
          "og",
          el("div", "og-say", el("div", "", el("p", "og-eyebrow", card.eyebrow), el("p", `og-title${card.title.length > 12 ? " long" : ""}`, card.title)), el("div", "og-name", logo, ...(card.page ? [word] : []))),
          el("div", "stage", el("div", "sim lead", box)),
        ),
      );
    },
    { card, css: CSS },
  );
  await page.setViewportSize({ width: OG_WIDTH, height: OG_HEIGHT });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `public/${card.file}` });
  await page.close();
}

await Promise.all(cards.map(make));
// 무엇으로 만들었는지 남긴다. tests/share.test.ts가 지금 제목과 견준다
await writeFile("public/og/cards.json", `${JSON.stringify(cards, null, 2)}\n`);
await browser.close();
await site.close();
console.log(`${cards.length}장`);
