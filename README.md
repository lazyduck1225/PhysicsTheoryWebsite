# PhysicaLab

호기심 많은 평범한 사람들을 위한 물리 실험실. 이름 규칙은 R-5 FR-W-10.

물리를 모르는 일반인이 과학 이론의 수식을 직접 풀지는 못해도 **읽고, 그 수식이 어디서 어떻게 나오는지 따라갈 수 있게** 만드는 인터랙티브 사이트. 수식은 보여주고, 계산은 화면이 한다. 1차 특수상대론, 2차 일반상대론, 그 뒤 다른 이론을 더한다. 사이트 정의는 `docs/plan.md`.

## 실행

Node.js 22 이상이 필요하다.

```bash
npm install      # 처음 한 번
npm run dev      # 개발 서버 (http://localhost:5173/PhysicsTheoryWebsite/)
npm test         # 수식·내용·규칙 자동 테스트
npm run build    # 배포용 빌드 → dist/
```

`main`에 푸시하면 GitHub Actions가 테스트 → 빌드 → GitHub Pages 배포를 한다. 테스트가 실패하면 배포되지 않는다.

## 사이트에서 문장 고치기 (편집 모드, R-5 FR-W-11)

1. 사이트 주소 끝에 `?edit=1`을 붙여 연다. 예: `https://lazyduck1225.github.io/PhysicsTheoryWebsite/?edit=1`. 이 브라우저에 기억되니 다른 페이지로 옮겨도 켜져 있다.
2. 고칠 글 오른쪽 위의 연필(✎)을 누르면 GitHub 웹 편집기가 그 글이 있는 `content/` 파일의 그 줄로 열린다. 문장 앞부분이 복사돼 있으니 줄이 어긋나면 찾기(Ctrl/⌘+F)에 붙여 넣는다.
3. 따옴표 안 글만 고친다(따옴표·쉼표는 그대로). `==형광펜==`, `**굵게**` 표시는 유지한다.
4. "Commit changes…" → **Create a new branch for this commit and start a pull request** → "Propose changes" → "Create pull request". `main`에 바로 커밋하지 않는다(R-1 6절).
5. PR에서 테스트(금지 표현·용어 등)가 돈다. 실행 요약에 AI 티 후보가 적힌다. 초록이면 머지한다.
6. 끄기: 화면 아래 띠의 "편집 모드 끄기" 또는 `?edit=0`.

## 폴더

| 위치 | 내용 |
|---|---|
| `src/physics/` | 계산 함수. 화면과 테스트가 같은 함수를 쓴다 |
| `src/pages/`, `src/ui/`, `src/sims/`, `src/figures/` | 페이지, 공통 컴포넌트, 시뮬레이터 SIM-1~9, 그림. 입구는 `src/entry.ts` |
| `src/edit/` | 문장 편집 모드 (위 절) |
| `src/build/` | 빌드 때만 쓰는 순수 함수: 페이지마다 설명과 본문 글(`page-text.ts`), 미리보기 그림 목록(`og.ts`). `vite.config.ts`가 부른다 (R-5 NFR-P-03·04) |
| `content/site.ts` | 사이트 이름과 홈 문구 |
| `content/<이론>/` | 뼈대 문장·조각·용어·챕터·수식 데이터. 새 이론은 폴더 하나 + `content/theories.ts`에 한 줄 |
| `tests/` | 자동 테스트. 기대값은 `docs/formula-map.md` 8절 |
| `public/prototype/` | 기획 단계의 단일 HTML 프로토타입 (원본 그대로) |
| `scripts/ai-tells.mjs` | 원고의 AI 티 후보 찾기 (R-2 5-3절) |
| `scripts/og-images.mjs` | 링크 미리보기 그림 만들기 (`npm run build` 뒤에). 장·이론 제목이 바뀌면 다시 돌려 `public/og/`를 커밋한다. Playwright 필요 |
| `docs/` | 기획안, 화면, 사이트맵, 수식 지도, 아키텍처(`architecture.md`) |
| `docs/rules/` | **규칙 문서.** 제작의 단일 기준. 목록과 변경 절차는 `CLAUDE.md` |

런타임 외부 라이브러리는 쓰지 않는다. 예외는 수식 렌더러 KaTeX 하나이고, CDN 없이 빌드에 포함한다 (R-5 NFR-D-01, D-16). Vite·TypeScript·Vitest는 개발 도구로만 쓴다.
