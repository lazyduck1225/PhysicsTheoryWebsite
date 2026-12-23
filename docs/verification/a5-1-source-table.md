# A5-1 출처표: [물리 검증] 진술 출처 대조 기록

규칙 문서가 아니라 기록이다. 기준은 R-7 2절(PV-01·PV-04·PV-07)과 5절 A5-1, R-4 4절. 결과는 R-4 "검증" 열에 "출처 대조 ✓ 날짜"로 옮겼다.

- 작성: 2026-12-07 (Claude, A5-1 1차). Jira: IUSK-110.
- **이 기록은 R-7 2절 교차 확인의 1단계(출처 대조·재계산)뿐이다.** `[물리 검증]` 표시는 2단계(다른 AI 모델 2개 이상 교차 검토, A5-2)를 통과해야 지운다. 그래서 R-4의 표시는 그대로 두고 대조 결과만 적었다.

## 0. 판정 기준

| 판정 | 뜻 |
|---|---|
| **확인** | 원문(자료 PDF·논문 초록·공식 자료)을 이번에 직접 열어 같은 내용·숫자를 찾았다 |
| **확인(재계산)** | 숫자를 `src/physics/` 함수나 손 계산으로 다시 계산해 맞았다 |
| **추정** | 원문은 못 열었지만 확립된 사실이고 Claude 지식과 다른 자료가 일치한다. A5-2에서 다른 AI로 한 번 더 본다 |
| **미확인(사유)** | 이번에 확인할 수 없었다. 사유를 적는다 |
| **고칠 것** | 원문과 다르다. R-4를 먼저 고친다 |

**대조에 쓴 자료.** 상현 맥 `sources/files/`의 PDF를 이번 작업에서 처음으로 클라우드에 받아 전문 텍스트로 읽었다: 1905a(영역판), 1905b, 대중서 1924 txt, T&W 1·3·4·L·5·7장. T&W 2·6·8·9장은 이번에 받지 않았다. 웹은 공개 초록·공식 페이지만 썼다(아래 각 행에 주소).

**결과 요약.** 대조한 38개 지점(아래 1~5절 행) 중 **고칠 것 0개**. 확인 34, 추정 3, 미확인 1(일반상대론 뼈대 문장, A6 범위). 확인 행 안에 일부만 추정인 칸은 그 칸에 적었다. 틀린 진술이 없어서 원고(`content/`)는 고치지 않았다.

## 1. 소개 진술 SR-H-01~15 (개요·첫 화면·홈)

| ID | 대조한 것 | 판정 | 근거 |
|---|---|---|---|
| SR-H-01 | 1905년 「움직이는 물체의 전기역학에 대하여」, 베른 특허청, 26살 | 확인 | 논문 제목·연도: 1905a 파일 끝 "About this Document"(Annalen der Physik 17:891, 1905). 접수 1905-06-30, 출생 1879-03-14 → 26살. 특허청 근무: [arXiv:1205.3904](https://arxiv.org/pdf/1205.3904)(특허청 동료 연구), [history.com 1905-06-30](https://www.history.com/this-day-in-history/june-30/einstein-publishes-theory-of-relativity) |
| SR-H-02 | 같은 해 「물체의 관성은 에너지에 달려 있을까」 | 확인 | 1905b 첫머리 "DOES THE INERTIA OF A BODY DEPEND UPON ITS ENERGY-CONTENT? … September 27, 1905". 사이트 제목 번역은 원제와 뜻이 같다 |
| SR-H-03 | 맥스웰 전자기 이론의 빛 = c로 가는 전자기파, 뉴턴식 속도 더하기와 충돌 | 확인 | 1905a 서문(Maxwell's electrodynamics), 대중서 §VII("w = c − v" 딜레마). "19세기 후반" 연대는 추정(맥스웰 1865, 확립된 사실) |
| SR-H-04 | 에테르 속 지구 운동을 찾지 못함(1887 마이컬슨·몰리), 광원 무관 c의 직접 증거는 아님 | 확인 | 1905a 서문 "the unsuccessful attempts to discover any motion of the earth relatively to the 'light medium'". 1887 연도와 "직접 증거 아님" 구분은 추정(확립된 사실, SR-S-26이 직접 증거) |
| SR-H-05 | 에테르 없이 두 전제에서 출발, 절대 시간을 버림 | 확인 | 1905a 서문 "the introduction of a 'luminiferous ether' will prove to be superfluous", §1 동시성 정의 |
| SR-H-06 | 시공간 묶음은 1908년 민코프스키 | 확인 | 쾰른 강연 「Raum und Zeit」 1908-09-21 ([Wikisource 원문](https://de.wikisource.org/wiki/Raum_und_Zeit_(Minkowski)), [St Andrews 9월 21일](https://mathshistory.st-andrews.ac.uk/Miscellaneous/messages/09-21/)). 대중서 §XVII도 민코프스키의 4차원 세계를 소개 |
| SR-H-07 | '특수' = 관성계만, 중력은 안 다룸 | 확인 | 대중서 §XVIII(특수/일반 상대성 원리 구분) |
| SR-H-08 | 저속에서 뉴턴 역학과 거의 같다 | 확인 | 대중서 §XI(v ≪ c에서 갈릴레이 변환), T&W 7장 "Newtonian low-speed limit"(7-12, 7-20) |
| SR-H-09 | 가속기·원자력·태양·GPS(특수+일반) | 추정 | 확립된 사실. 수치 없음(R-4 메모대로). GPS 부분은 아래 3절 GPS 행과 같은 자료로 확인됨 |
| SR-H-10 | '상대성' ≠ 모든 것이 상대적, 불변량이 기둥 | 확인 | 서술 진술. 불변량은 SR-P-01·02, SR-S-14(T&W 3.7, 대중서 부록 I)에 기댄다 |
| SR-H-11 | "누가, 무엇에 대해 움직이며 쟀나"를 붙여 읽기 | 확인 | 대중서 §IX "Every reference-body … has its own particular time"(source-material 2-8) |
| SR-H-12 | 상대성이론 = 특수(1905) + 일반(1915) | 추정 | 확립된 사실(일반상대론 장 방정식 1915년 11월). 원문 대조는 일반상대론 R-4(A6)에서 |
| SR-H-13 | 일반상대론: 중력 = 질량·에너지가 시공간을 휘게 한 결과 | 추정 | 대중서 2부가 출처지만 이번엔 2부를 읽지 않았다. 대중적 설명으로 표준 |
| SR-H-14 | 중력파 2015년 첫 직접 검출(LIGO) | 확인 | 검출 2015-09-14, 발표 2016-02-11 ([LIGO Caltech](https://ligo.caltech.edu/news/ligo20160211), [MIT News](https://news.mit.edu/2016/ligo-first-detection-gravitational-waves-0211)). 사이트는 "2015년 검출"이라 맞다 |
| SR-H-15 | 홈 배너: 판도라 은하단 Abell 2744, 중력 렌즈로 휘고 늘어난 호 | 확인 | ESA/Webb [weic2305a](https://esawebb.org/images/weic2305a/)(2023-02-15): 은하단 질량이 시공간을 휘게 해 뒤쪽 먼 광원을 보여 주는 중력 렌즈, 붉고 늘어난 호 |

## 2. 설명 그림 FIG-01~04

| ID | 대조한 것 | 판정 | 근거 |
|---|---|---|---|
| FIG-01 | 공은 쫓아가며 재면 u − v, 빛은 c | 확인 | SR-S-24(대중서 §VI), SR-P-02, SR-S-29(대중서 §VII "w = c − v"). **의견:** 그림 글 "u − v"는 일상 속도 근사다(SR-S-24). 틀리진 않지만 그림 아래 "일상 속도에서" 한 마디를 넣으면 1장 끝 속도 합성 반전과 덜 부딪힌다 → **반영(2026-12-08 상현): "일상 속도에서 u − v"** |
| FIG-02 | 0.6c, 기차 안 8, 땅 6·8·10, γ = 1.25 | 확인(재계산) | 코드가 `gamma(0.6)`로 t = 8 × 1.25 = 10을 계산(`src/figures/index.ts`). 6² + 8² = 10². 빛시계 출처 T&W 3.7(3 m 거울, 원문 확인) |
| FIG-03 | L₀ = 100 m, 0.8c → 60 m, 0.6c → 80 m | 확인(재계산) | γ(0.8) = 5/3, 100 ÷ 5/3 = 60. γ(0.6) = 1.25, 100 ÷ 1.25 = 80. 코드도 `gamma(v)`로 계산. "눌린 게 아님"은 SR-S-36(T&W 3.5 "measured, not seen") |
| FIG-04 | 1887 / 1905 / 1908 / 1915 / 2015 / 지금 | 확인 | 각 연도는 위 SR-H-04·01·06·12·14 행. 1915만 추정(확립된 사실) |

## 3. PR #2에서 남은 물리 검증 지점 5개

| # | 지점 | 판정 | 근거·처리 |
|---|---|---|---|
| 1 | SR-S-08 뮤온: 수명·생성 고도·속도 | 확인 | 수명 2.1969811(22) μs = [PDG 평균](https://pdglive.lbl.gov/view/S004T). 사이트의 0.998c·10 km는 "설명을 위해 고른 값"으로 3장 `simplified`에 이미 밝혀 있다. γ(0.998) = 15.82, 2.2 × 15.82 ≈ 35 μs(3장 표와 같음, 재계산). T&W SP 3-2는 뮤온이 아니라 0.868c 중간자(반감기 8.5 ns) 예라 **유사 예**로만 맞다(R-4 표기 그대로 유지) |
| 2 | 비행기 시계 각주(속도·중력 나눠 적기) | 확인 | T&W 4.10 원문: 체서피크만 속도 효과 5.7 ns, 중력 효과 52.8 ns, 예측 47.1 vs 측정 47.2 ns. 하펠레-키팅은 4절. 3장 각주 문장은 수치 없이 "두 효과가 함께 재졌고 중력은 일반상대론"이라 R-4 제한 규칙에 맞다 |
| 3 | 유도의 경계: 중학 수학으로 γ 유도가 끝까지 되나 | 확인(재계산) | 빛시계 직각삼각형 (cΔt)² = (vΔt)² + (cΔt₀)² → Δt² (c² − v²) = c²Δt₀² → Δt = Δt₀ / √(1 − v²/c²). 쓰는 것: 피타고라스, 제곱, 분수 약분, 제곱근. 중학 범위 안. 0.6c 단계 숫자 10 = 8 × 1.25도 맞다. AI 교차 검토(A5-2)에서 단계별 문장을 다시 본다 |
| 4 | formula-map 3절 4단계 "승객 시계 한 개로 잰다" | 확인 | T&W 4.7 원문이 같은 방법을 쓴다: "Twenty years later Canopus arrives at the rocket … (99 light-years)(20/101) = 19.6 light-years". 한 시계로 두 사건(지구 지남, 별 도착)을 재고 속도를 곱한다. 단순화가 아니라 교과서 방식 |
| 5 | 일반상대론 뼈대 문장 초안 (A6-1) | 미확인(A6 범위) | 일반상대론 R-4가 아직 없고 대중서 2부를 이번에 읽지 않았다. **의견:** SR-H-13은 "질량과 에너지가"라고 쓰는데 뼈대 초안은 "질량이"만 쓴다. A6에서 맞출 것 → **결정(2026-12-08, 상현 위임): 뼈대는 "질량이" 유지, 에너지는 본문에서** (R-4 6절) |

## 3-1. 움직이는 장면 FIG-05, FIG-07~13 (2026-12-24, 상현 지시, IUSK-148)

**방법.** 화면에 그려진 좌표를 브라우저에서 읽어, `src/physics/`를 쓰지 않고 따로 쓴 식과 대조했다(PV-01). 속도 0, 중간, 최고 속도(PV-03), 넓은 화면과 휴대폰 폭. 출처는 1905a 영역판([피츠버그대 사본](https://sites.pitt.edu/~jdnorton/teaching/Einstein_graduate/pdfs/Einstein_STR_1905_English_reset.pdf))과 대중서 §IX([marxists.org 사본](https://www.marxists.org/reference/archive/einstein/works/1910s/relative/ch09.htm))의 해당 문장을 다시 찾았다. 사본에서 식이 빠진 곳은 문장만 확인했고 식은 재계산으로 확인했다. T&W 원문은 이번에 열지 않았다.

| ID | 대조한 것 | 판정 | 근거·고친 것 |
|---|---|---|---|
| FIG-05 | 땅의 초 ÷ 기차의 초 = γ, 8 : 8γv : 8γ | 고칠 것 → 고침 | 비율은 맞다(1905a §4 움직이는 시계). ① 빛이 다 건너고 그림이 멈춰 선 동안에도 초가 올라가던 것 ② 한 번 건너기(8칸)를 "왕복"이라고 적은 것 ③ 길이 수축 생략을 화면에 안 밝힌 것(PV-08) |
| FIG-07 | (0.9 − v) ÷ (1 − 0.9v) | 확인(재계산) | 1905a §5 속도 합성 |
| FIG-08 | 앞쪽 빛 1 ÷ (1 + v), 뒤쪽 빛 1 ÷ (1 − v) | 고칠 것 → 고침 | 순서는 대중서 §IX "he is hastening towards the beam of light coming from B"와 같다. ① v = 0이면 동시인데 "뒤쪽 빛도 닿았습니다"라고 나오던 것 ② 느린 속도에서 끄는 손잡이가 승객 자리와 어긋나던 것(이제 앞쪽 빛을 끈다) ③ 속도가 달라도 기차 길이를 그대로 그린 것을 안 밝힌 것 |
| FIG-09 | 땅 10초에 기차 10 ÷ γ초, 바늘 각 | 확인(재계산) | 1905a §4. 길이 생략은 3장에 이미 있고, 승객 기준의 땅 시계까지 넓혀 적었다 |
| FIG-10 | L₀ ÷ γ, 높이 그대로 | 고칠 것 → 고침 | 전체 길이와 창은 맞다(1905a §4 "the X dimension appears shortened", Y·Z는 그대로). **앞코만 덜 짧아지던 것**. 같은 그림을 쓰는 FIG-03, 기차와 터널 시뮬레이터도 같이 고쳤다 |
| FIG-11 | t′ = γ(t − vx), x′ = γ(x − vt)가 일정한 선 | 고칠 것 → 고침 | 선의 자리는 맞다. 0보다 작은 쪽은 한 방향 선만 그려져 눈금이 반쪽이던 것을, 땅의 눈금처럼 0 이상인 칸만 그리게 했다 |
| FIG-12 | 나이 비 1 ÷ γ | 확인(재계산) | 1905a §4 돌아온 시계가 늦다. 여행 도중의 나이는 누가 재느냐에 따라 다르다는 것을 6장 "단순화한 점"에 더했다 |
| FIG-13 | (γ − 1)에 비례하는 막대 | 고칠 것 → 고침 | 1905a §10 "when v=c, W becomes infinite". 0.99c에서 **물체와 막대가 벽을 넘어 그려지던 것**. 그림이 0.99c에서 끝날 뿐이라는 것도 7장에 더했다 |

**길이 수축 생략(FIG-05·08·09, 3장 빛시계).** FIG-05와 3장 빛시계는 결과에 영향이 없다: 거울 사이는 운동 방향에 수직이라 변하지 않는다(SR-S-10). FIG-09는 바늘 각을 식에서 바로 구하므로 영향이 없다. FIG-08은 땅에서 잰 길이로 그렸으므로 그 자체로 맞다. 그래서 그리는 방식은 그대로 두고, 생략했다는 것을 화면에 밝혔다.

## 3-2. 웹 출처 2차 대조 (2026-12-24, 상현 지시, IUSK-155)

**방법.** R-4 진술과 화면의 문장·수식·그림 글을 전부 읽고, 숫자는 손으로 다시 계산하고, 웹 출처를 열어 견줬다. 출처 페이지는 요약 도구로 읽었으므로 여기 적은 인용은 짧은 구절만이고, 식이 그림으로 된 페이지(HyperPhysics)는 문장만 확인했다. OpenStax는 AI 투입 금지 조항이라 쓰지 않았다. `[물리 검증]` 표시는 A5-2(다른 AI 교차 검토) 전이라 그대로 둔다.

### 고친 것

| ID | 전 | 왜 틀렸나 | 후 | 근거 |
|---|---|---|---|---|
| SR-S-32 | 어긋남은 거리와 속도에 비례 | 땅에서 동시인 두 사건, 땅에서 잰 거리로는 γvΔx/c²다. 속도에는 비례하지 않는다(0.45c → 0.9c에서 4배 넘게) | 거리에 비례, 속도에는 더 가파르게 | 재계산, T&W 11.8 |
| SR-S-13, F4 | v ≪ c면 갈릴레이 변환 | vx/c²는 x가 크면 남는다. 2장의 200만 광년·0.001c → 약 2000년과 부딪쳤다 | "사건이 아주 멀지 않으면" 조건 | 재계산, [arXiv:2202.10242](https://arxiv.org/pdf/2202.10242) |
| SR-S-38, S, 기호 s | 두 사건을 모두 지나는 시계가 잰 시간 | 돌아온 쌍둥이의 시계도 두 사건을 모두 지나지만 40년이다 | "일정한 속도로" | [T&W 1.3](https://phys.libretexts.org/Bookshelves/Relativity/Spacetime_Physics_(Taylor_and_Wheeler)) "at constant velocity from one event to the other" |
| SR-S-23, F+ | 1 + uv/c²는 늘 1보다 크다 | 반대 방향이면 1보다 작다 | "같은 방향이면" | 재계산, T&W 11.7 |
| SR-H-18 | 중력이 강한 곳일수록 느리다 | 세기가 아니라 퍼텐셜이 정한다. 지구 중심은 중력이 0에 가깝지만 시계는 더 느리다 | 큰 질량에 가까울수록 | [Wikipedia](https://en.wikipedia.org/wiki/Gravitational_time_dilation) |
| SR-H-09, SR-S-21 | 질량과 에너지가 바뀔 수 있다 | 물질이 통째로 에너지가 된다는 오해를 부른다 | 에너지가 나온 만큼 전체 질량이 준다 | [SEP](https://plato.stanford.edu/archives/win2005/entries/equivME/), T&W 8장 |
| SR-H-07·13 | 특수는 일정한 운동만, 일반은 중력과 가속까지 | 가속하는 물체도 관성계에서 재면 특수상대론으로 다룬다. 6장이 실제로 그렇게 한다 | 가르는 선은 중력 | [Physics FAQ](https://math.ucr.edu/home/baez/physics/Relativity/SR/acceleration.html) |
| SR-S-08 | 2.2 μs 살면 사라진다 | 평균 수명이다 | "평균", 다른 입자로 바뀜, 실제 높이는 대개 15 km | [PDG 뮤온](https://pdglive.lbl.gov/Particle.action?node=S004), [PDG 우주선](https://ccwww.kek.jp/pdg/2002/cosmicrayrpp.pdf) |
| SR-S-51 | 한 번은 따라, 한 번은 거슬러. 예측 0.438 | 빛을 나눠 동시에 보내고 간섭으로 견줬다. 1 − 1/1.333² = 0.437 | 고침 | [Fizeau 영역](https://en.wikisource.org/wiki/Hypotheses_on_luminous_ether), [mathpages](https://mathpages.com/home/kmath702/kmath702.htm) |
| SR-S-31 | 같은 시간에 가는지 증명 못 한다 | 틀리지 않지만 왕복은 잴 수 있다는 것이 빠졌다 | 한쪽 길만 못 잰다고 밝힘 | [SEP](https://plato.stanford.edu/ENTRIES/spacetime-convensimul/) |
| SR-S-56 (새로) | 두 출발점을 지키는 규칙은 하나뿐 | 공간과 시간이 고르다는 가정도 쓴다 | 5장 "단순화한 점"에 밝힘 | 1905a §3, T&W 11.4, [arXiv:0708.0988](https://ar5iv.arxiv.org/html/0708.0988) |
| SR-S-36 (4장 3절) | "그사이 기차가 움직였으니" | T&W 3.5도 같은 말을 쓰므로 오류는 아니다. 승객이 재면 움직인 쪽은 땅이라 헷갈린다 | 땅의 표시가 밀려온다고 씀 | T&W 3.5, 재계산 |
| 첫 화면 ⑤ | 차이가 약 1.12배 | 길이는 1.12배가 아니라 1.12로 나눈 값이다 | 시간과 길이를 나눠 씀 | 재계산 |
| 상대성이론 개요 | 출발점은 광속 불변 하나 | 전제는 둘이다 | 둘 다 적음 | T&W 3.1·3.3 |

### 맞다고 확인한 것 (원문을 이번에 연 것)

T&W는 [LibreTexts 판](https://phys.libretexts.org/Bookshelves/Relativity/Spacetime_Physics_(Taylor_and_Wheeler))의 절 번호(11장이 책의 L절), 대중서는 [marxists.org 사본](https://www.marxists.org/reference/archive/einstein/works/1910s/relative/index.htm).

| ID | 출처 | 확인한 말 |
|---|---|---|
| SR-P-01 | T&W 3.1 | "All the laws of physics are the same in every free-float (inertial) reference frame" |
| SR-P-02 | T&W 3.3 | 빛의 속도는 서로 일정하게 움직이는 모든 관성계에서 같다 |
| SR-S-03 | T&W 3.4, 대중서 §IX | 땅에서 동시, 기차에서 앞쪽이 먼저 |
| SR-S-04 | T&W 2.7, 2.6 | 멀리서 눈으로 본 것은 기록으로 치지 않는다. 시계는 빛 신호로 맞춘다 |
| SR-S-05, 14, 55 | T&W 3.7 | 같은 3:4:5 빛 거울 예. 6 m 대 10 m, 36 = 36 |
| SR-S-06 | [피츠버그대 Norton](https://sites.pitt.edu/~jdnorton/teaching/HPS_0410/chapters_June_6_2024/Reciprocity/index.html) | 서로 상대의 시계가 느리다 |
| SR-S-10 | T&W 3.6 | 같은 기차 바퀴와 철길 논증 |
| SR-S-12, 45 | T&W 11.8, 11.7 | 두 줄 식, 속도 합성은 이 식에서 나온다 |
| SR-S-15, 39 | T&W 4.6, 4.9 | 방향을 바꾸지 않은 쪽이 가장 많이 늙는다. 건너뜀은 기준을 바꾼 결과 |
| SR-S-16, 40 | T&W 4.5, 4.9 | 202년과 40년, 3.96년과 198.04년, 차이 194.08년 |
| SR-S-24, 29 | 대중서 §VI, §VII | W = v + w, w = c − v와 상대성 원리의 충돌 |
| SR-S-30 | Fizeau 영역, [Wikipedia](https://en.wikipedia.org/wiki/Fizeau_experiment) | 물의 속도를 다 얻지 못한다. 라우에 1907 |
| SR-S-33, 46~48 | T&W 6.2, 6.3 | 시간꼴·공간꼴·빛꼴, 원뿔은 누가 그려도 같다 |

### 원문을 못 연 것

SR-S-01·07·09·11·17·18·25·27·28·32·36·37·41·43·44·49·50·52~54, SR-H-16은 재계산이나 확립된 사실로만 봤다. 고칠 곳은 못 찾았지만 "출처 대조 ✓"는 달지 않았다.

**의견이 갈리는 곳.** 한쪽 길 빛 속도가 순전히 약속인지는 과학철학에서 아직 논쟁 중이다(SEP). 피조의 측정값 0.23칸은 예측 0.20칸과 조금 어긋나서 화면에는 "거의 맞았습니다"로 쓴다. 정밀한 확인은 1886년 측정이다.

## 4. [짐작] 값 4개 (source-material 2.5절)

| 값 | 짐작이던 것 | 판정 | 근거 |
|---|---|---|---|
| M-11 하펠레-키팅 측정값 | 동 −59 ± 10 ns, 서 +273 ± 7 ns | 확인 | Hafele & Keating, *Science* 177, 166·168 (1972) 초록 인용([HyperPhysics](https://hyperphysics.gsu.edu/hbase/Relativ/airtim.html)): 예측 동 −40 ± 23, 서 +275 ± 21 / 측정 동 −59 ± 10, 서 +273 ± 7. 논문 원문 PDF는 유료라 열지 않았다 |
| M-03 페르미랩 g−2의 γ | 마법 운동량에서 γ ≈ 29.3 | 확인 | 페르미랩 실험 설계 논문 [arXiv:1001.2898](https://arxiv.org/pdf/1001.2898): "γ = 29.3, called 'the magic γ'", p = 3.09 GeV/c, γτ = 64.4 μs. 최종 결과 발표 2025-06-03은 [페르미랩 보도자료](https://news.fnal.gov/?p=333767)로 확인(보도자료엔 γ 언급 없음) |
| M-13 Okun 서지 | *Physics Today* 42(6), 31 (1989) | 확인 | [Physics Today 원문 페이지](https://physicstoday.aip.org/features/the-concept-of-mass): Lev B. Okun, 1989-06-01, 42권 6호, 31–36쪽 |
| GPS 하루 10 km | 38 μs × c ≈ 11 km로 계산한 값 | 확인 | [Ohio State 강의 자료(Pogge)](https://www.astronomy.ohio-state.edu/pogge.1/Ast162/Unit5/gps): 속도 −7 μs/일, 중력 +45 μs/일, 합 +38 μs/일, 보정 안 하면 "about 10 kilometers each day". 재계산 38×10⁻⁶ s × 3×10⁸ m/s ≈ 11.4 km. **쓰는 법:** "약 10 km"로 쓰고 위치 오차는 거리 오차가 쌓인 근사라고 둔다. 지금 원고엔 이 숫자가 없다 |

## 5. 함께 대조한 진술 (원문을 이번에 연 것)

| ID | 판정 | 근거 |
|---|---|---|
| SR-S-19, SR-S-42, F5 | 확인 | T&W 7장 전문을 이번에 읽었다(전에는 앞 40%만). (7-3) "magnitude of momenergy … is identical with the particle mass … totally independent of its state of motion", (7-8) p = mv/(1 − v²)^½, (7-11) E = m/(1 − v²)^½ (c = 1). SR-S-42의 "보존이 모든 관성계에서 성립하려면": 7.1 "when momentum and energy are defined relativistically, then total momentum and total energy … are conserved, no matter what their observed speeds". R-4의 "T&W 7장 미대조" 메모를 지웠다 |
| SR-S-20 | 확인 | 같은 (7-3) 문장 + Okun 1989(M-13) |
| SR-S-22 | 확인 | T&W 7장 저속 극한 E = m + ½mv² + …, 1905a §10 |
| SR-S-26 | 확인 | [Alväger 외 1964 원문 PDF](https://docente.unife.it/guido.zavattini/allegati/alvaeger-pl1964.pdf): 광원 β = 0.99975, c′ = (2.9977 ± 0.0004)×10¹⁰ cm/s. 첫 화면 "99.975%"와 같다 |
| SR-S-34 | 확인 | Bailey 외 1977 초록([CERN 기록](https://ebusca.uv.mx/Record/cern-878581/Details)): γ = 29.33, τ⁺ = 64.419(58) μs, τ⁻ = 64.368(29) μs, 시간 지연 인자 2×10⁻³ 안에서 일치. 재계산 2.19698 × 29.33 = 64.44 μs |
| SR-S-35 | 확인 | Chou 외 2010 ([NIST 보도](https://www.nist.gov/news-events/news/2010/09/nist-pair-aluminum-atomic-clocks-reveal-einsteins-relativity-personal), [Physics Today "time dilation seen at just 10 m/s"](https://physicstoday.aip.org/news/time-dilation-seen-at-just-10-m-s)) |
| SR-S-31 | 확인 | 대중서 §VIII "a stipulation which I can make of my own freewill" |
| SR-S-23, SR-S-02, F+ | 확인 | 1905a §5 원문: V = (v + w)/(1 + vw/c²), c보다 느린 두 속도의 합성은 c보다 느림, c와 합성하면 c |
| 3장 각주 F-1 기호 | 확인 | 1905a는 β = 우리 γ, 영역판 V = 합성 속도(IUSK-29, `sources/sources.md` 메모 정정) |
| BAN-02 적도 시계 | 확인 | 1905a §4 원문 "a balance-clock at the equator must go more slowly … than a precisely similar clock situated at one of the poles". 사이트 원고에 0건(V-15 검색) |

## 6. 인용 금지 표현 검색 (V-15)

`content/`·`src/`에서 "질량이 늘어", "상대론적 질량", "적도", "질량이 커", "질량 증가" 검색: **0건** (2026-12-07). 자동 검사(R-2 5-1)와 별개로 사람 기준(AVOID) 검색도 같은 결과.

## 7. 남은 것

| 무엇 | 왜 남았나 | 다음 |
|---|---|---|
| `[물리 검증]` 표시 지우기 | A5-2(다른 AI 2개 교차 검토)를 아직 안 했다 | 상현이 요청 → Claude가 지적 처리 → 통과한 ID부터 표시 삭제 |
| SR-S-01~45 중 이번에 원문을 안 연 나머지 | 이번 범위는 SR-H·FIG·PR #2 지점·짐작 값이었다. 1~7장 문장별 출처 ID 붙이기(V-13 "표시 없는 문장 0")는 원고 수정(프로토타입 뒤 한꺼번에) 때 같이 | 원고 검토 단계에서 챕터별 2차 |
| T&W 2·6·8·9장 | 이번에 받지 않았다(맥에 있음, iCloud 전용 파일) | 필요할 때 같은 방법으로 받음 |
| 일반상대론 진술 SR-H-12~14 | 일반상대론 R-4로 옮길 진술 | A6 |
