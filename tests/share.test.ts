// 링크 미리보기, 빌드 때 본문, 링크 보내기 (R-5 NFR-P-03·04, FR-W-13, IUSK-153)
import { describe, expect, it } from "vitest";
import { theories } from "../content/theories";
import made from "../public/og/cards.json";
import { ogCards, ogFor } from "../src/build/og";
import { clip, esc, pageText, plainText } from "../src/build/page-text";
import { pageLink } from "../src/ui/share";

const BASE = "/PhysicsTheoryWebsite/";
const t = theories[0];

describe("미리보기 그림 (NFR-P-03)", () => {
  it("제목이 바뀌면 그림을 다시 만들어야 한다: npm run build && node scripts/og-images.mjs", () => {
    expect(made).toEqual(ogCards());
  });

  it("장마다 그 장의 그림을, 이론 안은 이론 그림을, 나머지는 홈 그림을 쓴다", () => {
    const files = ogCards().map((c) => c.file);
    for (const c of t.chapters) expect(files).toContain(ogFor({ page: "chapter", theory: t.id, slug: c.slug }));
    expect(files).toContain(ogFor({ page: "formula", theory: t.id, slug: "gamma" }));
    expect(ogFor({ page: "group", group: "relativity" })).toBe("og/home.png");
  });
});

describe("페이지 설명과 본문 글 (NFR-P-03·04)", () => {
  const chapters = t.chapters.map((c) => ({ c, text: pageText({ page: "chapter", theory: t.id, slug: c.slug }, BASE) }));

  it("장마다 설명이 다르고 한 줄 길이를 넘지 않는다", () => {
    const all = chapters.map((x) => x.text.description);
    expect(new Set(all).size).toBe(all.length);
    for (const d of all) expect(d.length).toBeLessThanOrEqual(160);
  });

  it("장 본문에 모든 절의 제목과 질문이 있고 강조 표기는 남지 않는다", () => {
    for (const { c, text } of chapters) {
      for (const s of c.sections) {
        expect(text.body).toContain(esc(plainText(s.title)));
        expect(text.body).toContain(esc(plainText(s.blocks.question)));
      }
      expect(text.body).not.toMatch(/==|\*\*/);
    }
  });

  it("설명은 문장 끝에서 자른다", () => {
    expect(clip("짧습니다.")).toBe("짧습니다.");
    expect(clip("첫 문장입니다. 둘째 문장은 길어서 잘립니다.", 14)).toBe("첫 문장입니다.");
  });
});

describe("링크 보내기 (FR-W-13)", () => {
  it("절 번호와 속도 값을 뺀 주소를 보낸다", () => {
    expect(pageLink(new URL("https://example.org/a/ch/3-time/?v=0.8#s2"))).toBe("https://example.org/a/ch/3-time/");
  });
});
