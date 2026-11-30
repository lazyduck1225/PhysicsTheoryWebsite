#!/usr/bin/env bash
# 상대성이론 기준 자료 받기. 라이선스가 확인된 공식 출처만 받는다 (sources.md 참고).
# 사용법: 저장소 루트에서  bash sources/download.sh
# 각 파일은 빈 임시 폴더에 먼저 받고, 형식(PDF/HTML)을 확인한 뒤에만 옮긴다. 받은 파일은 실행하지 않는다.
set -euo pipefail
cd "$(dirname "$0")"

fetch() {  # fetch <dest path> <pdf|html|txt> <url1> [url2 ...]  앞 URL이 실패하면 다음 URL(미러)로
  local dest="$1" kind="$2"; shift 2
  if [[ -s "$dest" ]]; then echo "있음  $dest (건너뜀)"; return; fi
  local url tmp
  for url in "$@"; do
    tmp="$(mktemp -d)"
    if curl -fsSL --retry 2 --retry-delay 3 --max-time 300 -o "$tmp/f" "$url" && valid "$tmp/f" "$kind"; then
      mkdir -p "$(dirname "$dest")"
      mv "$tmp/f" "$dest"; rm -rf "$tmp"
      echo "받음  $dest  <- $url"; return
    fi
    echo "  실패, 다음 출처 시도  $url"
    rm -rf "$tmp"; sleep 2
  done
  echo "최종 실패  $dest"; FAILED=1
}

valid() {  # 내용 형식 확인. 아니면 버린다
  case "$2" in
    pdf)  head -c 4 "$1" | grep -q '%PDF' ;;
    html) grep -qi '<html' "$1" && grep -qi 'einstein' "$1" ;;
    txt)  grep -qi 'einstein' "$1" && ! grep -qi '<html' "$1" ;;
  esac
}

FAILED=0
# Gutenberg 공식 미러 (gutenberg.org/MIRRORS.ALL 의 HTTPS 미러). 책 번호 경로: 30155 -> 3/0/1/5/30155
M1=https://aleph.gutenberg.org
M2=https://gutenberg.pglaf.org
M3=https://www.gutenberg.org

# 1. Einstein 1905 두 논문 (Perrett & Jeffery 1923 영역, fourmilab 판, 공개 저작물)
fetch files/einstein/einstein-1905-electrodynamics-moving-bodies.pdf pdf https://www.fourmilab.ch/etexts/einstein/specrel/specrel.pdf
fetch files/einstein/einstein-1905-inertia-energy-content.pdf      pdf https://www.fourmilab.ch/etexts/einstein/E_mc2/e_mc2.pdf

# 2. Einstein 대중서 (Lawson 영역, Project Gutenberg, 미국 내 공개 저작물)
fetch files/einstein/einstein-relativity-1924-pg30155.html html \
  $M1/cache/epub/30155/pg30155-images.html $M2/cache/epub/30155/pg30155-images.html \
  $M1/3/0/1/5/30155/30155-h/30155-h.htm    $M2/3/0/1/5/30155/30155-h/30155-h.htm \
  $M3/files/30155/30155-h/30155-h.htm      $M3/cache/epub/30155/pg30155-images.html
# 1924판 txt, 1920판(PG #5001)은 받지 않기로 함 (2026-11-30, 503으로 실패). 링크는 sources.md 3b

# 4. Taylor & Wheeler, Spacetime Physics 2판 (저자 사이트, CC BY 4.0). 장별 PDF
TW=https://www.eftaylor.com/spacetimephysics
for f in 00_cover_toc 01_chapter1 02_chapter2 03_chapter3 04_chapter4 04a_special_topic \
         05_chapter5 06_chapter6 07_chapter7 08_chapter8 09_chapter9 10_index 10a_answers; do
  fetch "files/taylor-wheeler/$f.pdf" pdf "$TW/$f.pdf"
done

echo
echo "총 용량:"; du -sh files 2>/dev/null || true
du -sh files/* 2>/dev/null || true
[[ $FAILED -eq 0 ]] || echo "일부 실패. 같은 명령을 다시 돌리면 실패한 것만 재시도함."
