# 한 문장으로 읽는 상대성이론

일반인이 과학 이론의 수식을 풀지는 못해도 **읽을 수 있게** 돕는 인터랙티브 시뮬레이터 사이트. 1차 특수상대론, 2차 일반상대론.

## 실행

Node.js 22 이상이 필요하다.

```bash
npm install      # 처음 한 번
npm run dev      # 개발 서버 (http://localhost:5173/PhysicsTheoryWebsite/)
npm test         # 수식 자동 테스트
npm run build    # 배포용 빌드 → dist/
```

`main`에 푸시하면 GitHub Actions가 테스트 → 빌드 → GitHub Pages 배포를 한다. 테스트가 실패하면 배포되지 않는다.

## 폴더

| 위치 | 내용 |
|---|---|
| `src/physics/` | 계산 함수. 화면과 테스트가 같은 함수를 쓴다 |
| `content/<이론>/` | 한 문장·조각·용어·챕터·수식 데이터. 새 이론은 폴더 하나 + `content/theories.ts`에 한 줄 |
| `tests/` | 자동 테스트. 기대값은 `docs/formula-map.md` 8절 |
| `public/prototype/` | 기획 단계의 단일 HTML 프로토타입 (원본 그대로) |
| `docs/` | 기획안, 화면, 사이트맵, 수식 지도, 아키텍처(`architecture.md`) |
| `docs/rules/` | **규칙 문서.** 제작의 단일 기준. 목록과 변경 절차는 `CLAUDE.md` |

런타임 외부 라이브러리는 쓰지 않는다 (요구사항 NFR-D-01). Vite·TypeScript·Vitest는 개발 도구로만 쓴다.
