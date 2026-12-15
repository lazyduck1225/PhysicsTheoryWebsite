// 편집 모드 (R-5 FR-W-11, R-6 C-48, IUSK-131). 주소에 ?edit=1이 붙었을 때만 entry.ts가 이 파일을 따로 내려받는다.
// 글 묶음마다 연필 버튼을 띄우고, 누르면 GitHub 웹 편집기가 그 글이 있는 content/ 파일의 그 줄로 열린다.
// 일반 방문자 번들에는 이 파일도, 원고 원문도 들어가지 않는다 (동적 import + import.meta.glob 지연 로드).
import { bestMatch, EDIT_KEY, editUrl, parseStrings, type SourceString } from "./source-index";

/** content/ 아래 TS 원고 원문 (빌드가 파일마다 조각으로 나눠 둔다) */
const raws = import.meta.glob("../../content/**/*.ts", { query: "?raw", import: "default" }) as Record<string, () => Promise<string>>;

async function loadIndex(): Promise<SourceString[]> {
  const files = await Promise.all(
    Object.entries(raws).map(async ([path, load]) => parseStrings(path.replace(/^(\.\.\/)+/, ""), await load())),
  );
  // 장 원고를 먼저 본다: 같은 문장이 여러 파일에 있으면 장 파일 쪽을 고른다
  return files.flat().sort((a, b) => Number(b.file.includes("/chapters/")) - Number(a.file.includes("/chapters/")));
}

/** 글을 담은 상자: 자기 글자(자식 글 노드)에 한글이 있는 요소를, 인라인이면 가장 가까운 블록 조상으로 올린다 */
function textBlocks(root: HTMLElement, layer: HTMLElement): HTMLElement[] {
  const found = new Set<HTMLElement>();
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!/[가-힣]/.test(n.nodeValue ?? "")) continue;
    let el = n.parentElement;
    if (!el || layer.contains(el) || el.closest("script, style, noscript, nav, .top-stack, .katex, [hidden], .edit-bar, .edit-toast")) continue;
    while (el.parentElement && el.parentElement !== root && getComputedStyle(el).display.startsWith("inline")) el = el.parentElement;
    found.add(el);
  }
  return [...found];
}

/** 화면에 보이는 글자 (수식 KaTeX는 원고와 모양이 달라 뺀다) */
function visibleText(el: HTMLElement): string {
  const c = el.cloneNode(true) as HTMLElement;
  c.querySelectorAll(".katex, svg, .edit-pen").forEach((k) => k.remove());
  return c.textContent ?? "";
}

export async function startEditMode(): Promise<void> {
  const index = await loadIndex();
  document.documentElement.classList.add("editing");

  const bar = document.createElement("div");
  bar.className = "edit-bar";
  bar.setAttribute("role", "status");
  bar.innerHTML =
    '<strong>편집 모드</strong><span>연필을 누르면 GitHub에서 그 문장이 있는 줄이 열립니다. 고친 뒤 <b>새 브랜치 + PR</b>로 저장하세요. 연필이 없는 글은 화면 코드(src/)에 있습니다.</span>';
  const off = document.createElement("button");
  off.type = "button";
  off.textContent = "편집 모드 끄기";
  off.addEventListener("click", () => {
    localStorage.removeItem(EDIT_KEY);
    const u = new URL(location.href);
    u.searchParams.delete("edit");
    location.replace(u.toString());
  });
  bar.append(off);
  document.body.append(bar);

  const layer = document.createElement("div");
  layer.className = "edit-layer";
  document.body.append(layer);

  const toast = document.createElement("div");
  toast.className = "edit-toast";
  toast.setAttribute("role", "status");
  document.body.append(toast);
  let toastTimer = 0;
  const say = (msg: string) => {
    toast.textContent = msg;
    toast.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("on"), 4000);
  };

  let pens: { el: HTMLElement; pen: HTMLAnchorElement }[] = [];

  const place = () => {
    // 위에 붙어 따라오는 상단바·이론 줄 밑으로 들어간 글에는 연필을 띄우지 않는다
    const top = document.querySelector(".top-stack")?.getBoundingClientRect().bottom ?? 0;
    for (const { el, pen } of pens) {
      const r = el.getBoundingClientRect();
      const shown = r.width > 4 && r.height > 4 && r.bottom > top + 8 && r.top < innerHeight;
      pen.hidden = !shown;
      if (!shown) continue;
      pen.style.top = `${Math.max(r.top, top + 4)}px`;
      pen.style.left = `${Math.min(r.right + 2, innerWidth - 30)}px`;
    }
  };

  const scan = () => {
    layer.replaceChildren();
    pens = [];
    for (const el of textBlocks(document.body, layer)) {
      const m = bestMatch(visibleText(el), index);
      if (!m) continue;
      const pen = document.createElement("a");
      pen.className = "edit-pen";
      pen.href = editUrl(m);
      pen.target = "_blank";
      pen.rel = "noopener";
      pen.textContent = "✎";
      pen.title = `${m.file} ${m.line}번째 줄`;
      pen.setAttribute("aria-label", `이 글 고치기: ${m.file} ${m.line}번째 줄`);
      pen.addEventListener("mouseenter", () => el.classList.add("edit-target"));
      pen.addEventListener("mouseleave", () => el.classList.remove("edit-target"));
      pen.addEventListener("focus", () => el.classList.add("edit-target"));
      pen.addEventListener("blur", () => el.classList.remove("edit-target"));
      pen.addEventListener("click", () => {
        // 편집기에서 Ctrl+F로 바로 찾게 문장 앞부분을 복사해 둔다
        const head = m.text.slice(0, 30);
        navigator.clipboard?.writeText(head).catch(() => {});
        say(`${m.file.split("/").pop()} ${m.line}번째 줄을 엽니다. 문장 앞부분을 복사했습니다(찾기: Ctrl/⌘+F).`);
      });
      layer.append(pen);
      pens.push({ el, pen });
    }
    place();
  };

  let pending = 0;
  const later = () => {
    clearTimeout(pending);
    pending = window.setTimeout(scan, 250);
  };
  new MutationObserver((list) => {
    if (list.every((m) => layer.contains(m.target) || toast.contains(m.target) || m.target === layer || m.target === toast)) return;
    later();
  }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["hidden", "open", "aria-expanded"] });

  let frame = 0;
  const tick = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(place);
  };
  addEventListener("scroll", tick, { passive: true, capture: true });
  addEventListener("resize", tick);
  scan();
}
