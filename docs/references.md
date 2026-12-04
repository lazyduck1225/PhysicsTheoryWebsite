# 참고 사이트

작성일 2026-12-04 · 원본: 상현이 올린 "상대성이론 사이트 레퍼런스: 검토 후 최종본" (2026-11-30 검토) · 할 일 A1-8 (IUSK-25)

규칙 문서가 아니다. 여기서 뽑은 규칙은 이미 규칙 문서로 옮겼다: 시뮬레이터 공통 규칙은 R-5 FR-S-10~13, 외부 자료 사용은 R-2 7·8절.

확인 수준: **[확인]** 페이지 본문을 열어 봄 / **[부분]** 저장소 README나 검색 요약으로만 확인 / **[미확인]** 열지 못함.

## 1. 원칙

| 원칙 | 내용 |
|---|---|
| 가져오는 것 | 시뮬레이터 구성과 진행 방식만. 설명 구조(뼈대 문장 → 조각 해체 → 6블록, 직관 충돌 지점 명시, 수식 세 층 읽기)는 우리 것이다 |
| 물리 내용 | 외부 사이트의 수식·수치는 검증된 근거로 쓰지 않는다. `src/physics/`에서 다시 계산하고 R-4 출처와 대조한다 (R-2 CW-54) |
| 코드 | 라이선스가 확인된 MIT 저장소(special-relativity-sim)만 재사용 가능. 그 밖은 구성만 참고. 쓰기 전에 `sources/sources.md`에 라이선스를 적는다 (R-2 CW-64) |

## 2. 핵심 4개

| # | 사이트 | 확인 | 가져올 것 | 우리 문서에 반영한 곳 | 주의 |
|---|---|---|---|---|---|
| 1 | [Relativity (Anna & Bob)](https://kbhadury.github.io/Relativity/) · [소스](https://github.com/kbhadury/Relativity) | 부분 (README만) | 야구공 vs 손전등 빛 대비. 개념 → 수식 → 시뮬레이터 순서. 시계 여러 개(앞·중간·뒤)로 동시성 어긋남까지 한 화면에 | 첫 화면 ② 공 vs 빛 비교표, SIM-3·SIM-4 시계 배치 | 라이선스 표기 없음. 코드 복사 금지 |
| 2 | [special-relativity-sim](https://vivekmisra15.github.io/special-relativity-sim/) · [소스](https://github.com/vivekmisra15/special-relativity-sim) | 확인 | 관찰자 전환 인터랙션. 마지막을 실제 실험 증거(1977 CERN 뮤온 저장 링)로 끝내기. 프레임워크 없는 canvas 구현 | R-5 FR-S-10 관찰자 전환, 뮤온 섹션 3장 (D-11, R-4 SR-S-08) | 개인 프로젝트(스타 1). 물리 계산은 검산. MIT |
| 3 | [Relativity Lab (위트레흐트대 프로이덴탈 연구소)](https://www.fisme.science.uu.nl/toepassingen/29246) · [논문](https://link.springer.com/article/10.1007/s10956-023-10059-8) | 확인 | 워크시트 순서: 비상대론 상대 운동 → 빛 공준 → 동시성 → 시간 지연 (일상 직관을 먼저 확인시킨 뒤 깬다). 논문의 학습 난점 정리. 기준틀 전환을 핵심 조작으로 | 첫 화면 ①→② 순서(속도는 재는 사람에 따라 다름 → 빛만은 예외), R-5 FR-S-10. 학습 난점은 A3 원고의 ② 직관 충돌 재료 | 앱 언어·무료 여부 명시 없음 |
| 4 | [Einstein Light (UNSW)](https://newt.phys.unsw.edu.au/einsteinlight/) | 확인 | 짧은 개요 → 심화 링크의 층 구조. 심화를 "수학 포함 / 수학 없이"로 나눠 표시. 갈릴레오에서 출발 | 6블록의 "무엇을 말하나 / 왜 그런가(접힘)", 유도 따라가기 기본 접힘과 "범위 밖" 배지 (R-5 FR-F-09, FR-U-05) | 인터랙티브 시뮬레이터 없음. 일부 Flash |

## 3. 보조 3개

| # | 사이트 | 확인 | 가져올 것 | 우리 문서에 반영한 곳 |
|---|---|---|---|---|
| 5 | [Relativity Park](https://rivendell.dmitrybrant.com/relativity/) | 확인 | 효과를 하나씩 켜고 끄는 토글. "What's NOT accurate" 섹션(시뮬레이터가 실제와 다른 점 명시). "무엇을 해보라"는 필드 가이드 | R-5 FR-S-11 효과별 토글, FR-S-12 단순화한 점 명시, FR-S-13 "이걸 해보세요". 3D 1인칭 체험은 범위 밖 |
| 6 | [PanPhy: The Lorentz Transformation](https://panphy.github.io/simulations/lorentz_learn.html) | 미확인 (리다이렉트) | (검색 요약상) 수식을 그대로 보여주면서 읽히게 푸는 방식, 속도별 γ 값 표 | 아직 없음. 직접 열어 보고 쓸지 정한다 |
| 7 | [자바실험실](https://javalab.org/en/tag/relativity/) | 부분 | 한국어 용어 확인용. 개념별 낱개 시뮬레이터. 길이 수축 페이지의 "시뮬레이션만으로는 특수상대성을 설명하기 어렵다" 주의문 | R-3 용어 대조 후보. 국내 유사 사이트는 이곳뿐이고, 설명 흐름 + 수식 읽기 구조는 국내외 모두 없다 |

형식 참고(상대성이론 밖): [Bartosz Ciechanowski](https://ciechanow.ski) 인터랙티브 에세이. 개념을 잘게 쪼개고 슬라이더로 설명하는 페이지 배치 [미확인].

화면 참고 사례인 Terence Tao 시공간 다이어그램은 `architecture.md` "참고 사례"에 있다.

## 4. 버린 것

| 사이트 | 버린 이유 |
|---|---|
| Zachary Hall SR Lesson | 뒤로 갈수록 k-calculus, 쌍곡함수, 적분. 앱은 Java 설정 필요. 일반인 대상과 반대 방향 |
| Lorentz Transformation Animations (취리히대) | 브라우저에서 안 돌아감 (로컬 Java) |
| 싱가포르 교육부 디지털 교과서 | 상대성 분량 부족, 절반은 양자 |
| Gravity isn't a "pull" | 시뮬레이션 없음, 캡션이 모호. 일반상대성 (2차 때 다시 볼 수는 있음) |
| Relativistic Odyssey | 라이브 데모 없음, 라이선스 없음 |
| Lorentz interactive, Spacetime Globe | 시공간 다이어그램은 Tao 시뮬레이터로 충분 |
| Einstein Online | 구조 확인 못 함. 챕터 제목 참고 정도 |
| World Science U | 영상 강의. "함정(Pitfalls)을 별도 챕터로" 아이디어만 채택 |
| Space Time Travel | 오래된 영상 포맷, 1인칭 시각화 |
| Velocity Raptor, A Slower Speed of Light | 게임 |
| 시간 지연 계산기, simulations4all, PhET 한국어판 | 범용 도구·번역. 고유하게 배울 점 없음 |
| Fourmilab, Relativity for People in a Hurry, Relativistic spaceflight simulator | 일반상대성, 강연 보조자료, 체험형. 범위 밖 |

## 5. 원본의 적용 지침과 지금 상태

| 원본 지침 | 지금 |
|---|---|
| 챕터 순서 초안: 상대 운동 → 빛 공준 → 동시성 → 시간 지연 → 길이 수축 → 실제 증거 | 챕터 7개는 A1에서 확정(1 광속 불변 … 7 E = mc²). 실제 증거(뮤온)는 독립 챕터가 아니라 3장 섹션 (D-11) |
| 각 챕터: 한 문장 정의 → 풀어쓴 설명 → 깊은 설명(수학 있는/없는 표시) | 챕터 구조(조각 펼치기)와 조각 6블록은 다른 층위다. 챕터는 뼈대 문장의 조각 하나를 펼치고(R-2 CW-10), 깊은 설명은 유도 따라가기(접힘)와 "범위 밖" 배지로 |
| 시뮬레이터 공통 규칙 4개 | R-5 FR-S-10~13 |
| 직관 충돌 지점은 별도 블록 | 6블록의 ② 직관 충돌 (R-2 3절) |
| 외부 코드는 MIT만 | 1절 원칙 |
| 외부 물리 내용은 근거로 쓰지 않음 | 1절 원칙, R-7 물리 검증 |
