#!/usr/bin/env node
// R-2 5-3절 AI 티 패턴 검사. 패턴은 docs/rules/content-writing.md 표에만 있다 (CLAUDE.md 1절).
// 이 파일에 패턴을 적지 않는다. 판단이 필요한 패턴이라 테스트를 실패시키지 않고 후보만 보여 준다.
//
// 쓰는 법:
//   node scripts/ai-tells.mjs                 content/ 전체, "한 장에" 기준을 넘은 것만
//   node scripts/ai-tells.mjs --all           기준 안쪽도 전부
//   node scripts/ai-tells.mjs content/special-relativity/chapters/3-time.ts   파일 지정
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const doc = readFileSync(join(root, "docs/rules/content-writing.md"), "utf8");

/** 첫 칸이 AI-로 시작하는 표 행: { id, name, phrases[], limit, fix } */
const patterns = doc
  .split("\n")
  .filter((l) => l.startsWith("| AI-"))
  .map((l) => l.split("|").slice(1, -1).map((c) => c.trim()))
  .map(([id, name, find, limit, fix]) => ({
    id,
    name,
    phrases: [...find.matchAll(/`([^`]+)`/g)].map((m) => m[1]),
    limit: Number(limit) || 0,
    fix,
  }));

if (patterns.length === 0) {
  console.error("R-2 5-3절 AI 티 패턴 표를 읽지 못했습니다 (첫 칸이 AI-로 시작하는 행이 없음).");
  process.exit(1);
}

const args = process.argv.slice(2);
const showAll = args.includes("--all");
const targets = args.filter((a) => !a.startsWith("--"));

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : p.endsWith(".ts") ? [p] : [];
  });
}
const files = targets.length ? targets.map((t) => join(root, t)) : walk(join(root, "content"));

/** 주석 줄은 빼고 사이트에 나가는 문장만 본다 */
const isComment = (line) => /^\s*(\/\/|\/?\*)/.test(line);

let total = 0;
for (const file of files.sort()) {
  const lines = readFileSync(file, "utf8").split("\n");
  const out = [];
  for (const p of patterns) {
    const hits = [];
    lines.forEach((line, i) => {
      if (isComment(line)) return;
      for (const ph of p.phrases) {
        let at = line.indexOf(ph);
        while (at !== -1) {
          hits.push({ line: i + 1, ph, ctx: line.slice(Math.max(0, at - 25), at + ph.length + 25).trim() });
          at = line.indexOf(ph, at + ph.length);
        }
      }
    });
    if (hits.length > p.limit || (showAll && hits.length)) {
      out.push(`  ${p.id} ${p.name}: ${hits.length}번 (한 장에 ${p.limit}까지)`);
      for (const h of hits) out.push(`    ${h.line}: [${h.ph}] …${h.ctx}…`);
      if (hits.length > p.limit) total += hits.length - p.limit;
    }
  }
  if (out.length) console.log(`${relative(root, file)}\n${out.join("\n")}\n`);
}
console.log(`기준을 넘은 곳: ${total}개 (패턴 ${patterns.length}개, R-2 5-3절)`);
