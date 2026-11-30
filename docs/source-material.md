# 참고 자료에서 뽑은 챕터 재료

작성일 2026-11-30 · 대상: 특수상대론 1~7챕터 · 짝 문서: `formula-map.md`(수식별 "출처" 항목), `sources/sources.md`(자료 목록)

## 0. 읽는 법

- 인용은 영어 원문 그대로, 짧게. 바로 옆에 한국어 요지.
- 블록 이름은 `screens.md`의 챕터 블록을 따른다: **질문**(예측 질문 재료) / **직관 충돌** / **비교 장면** / **짧은 설명**. 추가로 **증거**(실험·숫자)와 **용어**를 쓴다.
- **[짐작]** 은 원문 근거 없이 내 판단으로 쓴 부분. **[주의]** 는 그대로 쓰면 틀리거나 오해를 부르는 부분.
- 출처 약어

| 약어 | 자료 | 파일 (`sources/files/` 아래) | 위치 표기 |
|---|---|---|---|
| **대중서** | Einstein, *Relativity: The Special and General Theory* (1924 개정판, Lawson 영역) | `einstein/einstein-relativity-1924-pg30155.html` (.txt 같음) | 절 번호 §I~§XXXII, 부록 App I~V |
| **1905a** | Einstein, *On the Electrodynamics of Moving Bodies* (1923 영역, fourmilab판) | `einstein/einstein-1905-electrodynamics-moving-bodies.pdf` | §1~§10 |
| **1905b** | Einstein, *Does the Inertia of a Body Depend upon its Energy-Content?* | `einstein/einstein-1905-inertia-energy-content.pdf` | 쪽 |
| **T&W** | Taylor & Wheeler, *Spacetime Physics* 2판 (1992) | `taylor-wheeler/01_chapter1.pdf` ~ `04_chapter4.pdf`, `04a_special_topic.pdf` | 절 번호 1.1, 3.7, L.2 등. Sample Problem은 SP |

이번에 본 범위: 대중서 1부 §III~§XVII + 부록 I·II 전부, 1905a·1905b 전부(전기역학 §6~§9는 훑기만), T&W 1~4장 + 특별 주제 L(로렌츠 변환). T&W 5~7장은 안 열었다.

## 1. 먼저 알아야 할 것 (자료를 읽고 나온 지적)

1. **아인슈타인 대중서에는 빛시계가 없다.** 시간 지연과 길이 수축은 §XII에서 로렌츠 변환 식에 숫자를 넣어 바로 꺼낸다. 사이트 3장의 "빛시계 + 피타고라스" 유도의 출처는 **T&W 3.7**(3m 높이 거울, 로켓 6m / 실험실 10m)이다. 아인슈타인을 빛시계의 출처로 쓰면 틀린 표기다.
2. **대중서에는 쌍둥이 역설도, 기차·터널도 없다.** 쌍둥이의 원형은 1905a §4(왕복한 시계가 늦어진다)이고, 사이트용 장면과 숫자는 T&W 4장(카노푸스 여행)이 거의 전부다. 기차·터널(4장)은 세 자료 어디에도 없는 사이트 자체 장면이다. 숫자는 formula-map 자체 계산이 출처다.
3. **대중서의 수식은 전부 그림 파일(image003 등)인데, 받은 파일에 그림 폴더가 없다.** 이 문서와 formula-map의 대중서 수식 형태는 본문 문장("first and fourth equations" 등)과 표준 판본 지식으로 복원한 것이다. 원본 대조가 필요하다면 Gutenberg에서 그림을 받아야 한다(이 스레드에서는 Gutenberg 접속이 막혀 있었다).
4. **[주의] 대중서와 1905a는 "질량이 속도·에너지에 따라 변한다"는 옛 표현을 쓴다.** 1905a §10 "longitudinal / transverse mass", 대중서 §XV "the inertial mass of a body is not a constant". formula-map은 m을 "속도에 따라 안 변하는 값"으로 쓰기로 했다. 아인슈타인 문장을 7장에 인용할 때 이 충돌을 각주 없이 넣으면 독자가 두 정의를 섞는다.
5. **[주의] 1905a §4 끝의 "적도의 시계가 극지방 시계보다 느리다"는 결론은 인용하면 안 된다.** 지구 표면(지오이드) 위의 시계는 속도 효과와 중력 효과가 상쇄되어 같은 빠르기로 간다는 게 지금의 이해다. 아인슈타인 본인의 1905년 오류로 알려진 부분이다. [짐작: 상쇄 설명은 일반상대론 지식 기반. 감수자 확인 권장]
6. **기호 β가 자료마다 다르다.** 1905a의 β = 1/√(1 − v²/c²)는 **우리의 γ**다. T&W와 현대 교과서에서 β는 v/c(빛 속도 대비 비율)다. 사이트에서 β를 쓸 거면 한쪽 뜻만 쓰고, 1905 원문을 보여줄 때 "논문의 β = 이 사이트의 γ"를 반드시 붙인다.
7. **sources.md 메모 정정 필요.** "1905 논문은 광속을 V로 쓴다"는 독일어 원문(1905) 기준이고, 우리가 받은 1923 영역판은 c를 쓴다(1905a 끝 "About this Document"). 오히려 영역판의 V는 §5에서 **합성된 속도**를 뜻한다. 메모를 그대로 믿고 V를 광속으로 읽으면 속도 합성 식을 잘못 읽는다.
8. **"본다"와 "잰다"를 구분해야 한다.** T&W 2.7·3.5는 상대론 효과가 눈으로 "보이는" 게 아니라 시계 격자로 "재진다"고 못 박는다. 사이트 문장에서 "짧아 보여요"는 피하고 "짧게 재져요"를 쓰는 게 맞다. formula-map은 이미 "재진다"를 쓴다. screens.md·index.html 문장도 같은 기준으로 점검할 것 [짐작: 아직 대조 안 함].

---

## 2. 챕터별 재료

### 1장. 광속 불변

| # | 원문 (짧게) | 요지 | 출처 | 블록 | 메모 |
|---|---|---|---|---|---|
| 1-1 | "I stand at the window of a railway carriage which is travelling uniformly, and drop a stone on the embankment" / "there is no such thing as an independently existing trajectory" | 기차 창밖으로 돌을 떨어뜨리면 나는 직선, 길가 사람은 포물선을 본다. 궤적은 "누구 기준이냐"에 따라 다르다 | 대중서 §III | 질문 | "돌은 진짜로 어떤 길로 떨어졌을까요?" 예측 질문으로 1장 첫머리에. 운동이 상대적이라는 감각을 상대론 없이 먼저 잡는다 |
| 1-2 | "natural phenomena run their course with respect to K′ according to exactly the same general laws as with respect to K" | 일정하게 움직이는 기차 안에서도 자연법칙은 땅과 똑같다 (전제 1) | 대중서 §V | 짧은 설명 | 전제 1의 원전 문장. 1905a §2의 정의("The laws by which the states of physical systems undergo change are not affected…")와 짝 |
| 1-3 | "our earth is comparable with a railway carriage travelling with a velocity of about 30 kilometres per second" | 지구 자체가 초속 30km로 달리는 기차다. 그런데 방향에 따른 차이가 한 번도 안 잡혔다 | 대중서 §V | 직관 충돌 | "우리는 지금 초속 30km로 달리고 있어요. 느껴지나요?" 숫자 하나로 전제 1을 몸으로 느끼게 하는 장면 |
| 1-4 | "W = v + w" | 기차(v) 안에서 앞으로 걷는 사람(w)은 땅에서 v + w | 대중서 §VI | 비교 장면 | handoff의 야구공 덧셈 장면과 같은 구조. 아인슈타인도 "We shall see later that this result … cannot be maintained"라고 미리 복선을 깐다 |
| 1-5 | "w = c – v" / "Who would imagine that this simple law has plunged the conscientiously thoughtful physicist into the greatest intellectual difficulties?" | 같은 덧셈을 빛에 쓰면 기차에서 잰 빛은 c보다 느려야 한다. 그런데 그러면 전제 1과 충돌한다 | 대중서 §VII | 질문 · 직관 충돌 | 1장의 핵심 질문을 그대로 가져올 수 있다. "기차에서 잰 빛의 속도는?" ① c − v ② c ③ c + v |
| 1-6 | "there appears to be nothing else for it than to abandon either the principle of relativity or the simple law of the propagation of light" | 둘 중 하나를 버려야 할 것 같은 딜레마 | 대중서 §VII | 짧은 설명 | 1장 끝 "둘 다 지키려면 시간과 공간이 바뀌어야 한다"로 넘기는 다리 |
| 1-7 | "the velocity of propagation of light cannot depend on the velocity of motion of the body emitting the light" | 쌍성 관측으로, 빛 속도는 빛을 낸 별의 움직임과 무관하다는 게 확인됐다 (드 시터) | 대중서 §VII | 증거 | "왜 빛은 공처럼 안 더해지나"에 대한 관측 근거 한 줄 |
| 1-8 | "light is always propagated in empty space with a definite velocity c which is independent of the state of motion of the emitting body" / "only apparently irreconcilable" | 1905년 논문의 두 번째 전제. 첫 전제와 "겉보기에만" 충돌한다 | 1905a 서문, §2 | 짧은 설명 | **[주의]** 원전의 광속 전제는 "광원이 움직여도 c"다. 사이트 한 문장의 "서 있는 사람이 재도, 달리는 사람이 재도 똑같다"(관측자 무관)는 두 전제를 합친 결과다. 1장에서 "아인슈타인의 두 전제"를 원문대로 소개할 거면 이 차이를 알고 써야 한다 |
| 1-9 | "Add 4/5 liter of alcohol to 4/5 liter of water. The result? Less than 8/5" | 알코올 0.8L + 물 0.8L는 1.6L가 안 된다. 수학의 덧셈이 세상에서 늘 성립하진 않는다 | T&W L.2 | 비교 장면 (속도 합성 반전) | FM-4 안 A(1장 끝 "공도 130이 아니다") 재료로 좋다. **[주의]** 섞이면 줄어드는 이유(분자 사이 틈)와 속도가 안 더해지는 이유는 전혀 다르다. "덧셈이 안 되는 예가 일상에도 있다"까지만 쓰고 이유를 닮은 것처럼 쓰면 정확한 비교 원칙 위반 |
| 1-10 | "you measure this bullet to streak forward at 4/5 + 4/5 = 8/5 = 1.6 light speed" → "40/41 = 0.9756" | 0.8c 로켓에서 0.8c로 쏜 총알은 땅에서 0.9756c | T&W L.2 | 질문 | 예측 질문 숫자. formula-map 5절의 0.5c + 0.5c = 0.8c 예제와 같이 쓸 수 있다 |
| 1-11 | "Experiment decides in favour of equation (B) … to within one per cent" | 흐르는 물 속 빛의 속도(피조 실험)가 상대론의 합성 식과 1% 안에서 맞는다 | 대중서 §XIII | 증거 | 속도 합성의 실험 근거. 1장 반전에 "실제로 재봤어요" 한 줄로 |

### 2장. 동시성

| # | 원문 (짧게) | 요지 | 출처 | 블록 | 메모 |
|---|---|---|---|---|---|
| 2-1 | "If, for instance, I say, 'That train arrives here at 7 o'clock,' I mean something like this: 'The pointing of the small hand of my watch to 7 and the arrival of the train are simultaneous events.'" | "기차가 7시에 도착한다"는 말은 사실 "내 시계 바늘이 7을 가리키는 것과 기차 도착이 동시"라는 뜻이다 | 1905a §1 | 질문 (도입) | 2장 첫 문장으로 최적. 일상어로 시작하고, "동시"라는 단어 하나만 새로 붙잡게 한다 |
| 2-2 | "Lightning has struck the rails on our railway embankment at two places A and B far distant from each other. I make the additional assertion that these two lightning flashes occurred simultaneously." | 멀리 떨어진 두 곳에 번개가 "동시에" 쳤다. 이 말에 뜻이 있나? | 대중서 §VIII | 질문 | 번개 장면의 원전. 기차와 둑 둘 다 여기서 시작 |
| 2-3 | "(I would ask the reader not to proceed farther until he is fully convinced on this point.)" | 이 점을 납득하기 전엔 넘어가지 말라 | 대중서 §VIII | 짧은 설명 | 아인슈타인 본인이 "예측 먼저" 원칙을 쓴 셈. 사이트 원칙의 근거로 인용 가치 있음 |
| 2-4 | "an observer placed at the mid-point M … If the observer perceives the two flashes of lightning at the same time, then they are simultaneous." | 두 곳 한가운데 선 사람에게 두 빛이 같이 도착하면 "동시"로 정한다 | 대중서 §VIII | 짧은 설명 | 동시성의 정의. 시뮬레이터 첫 화면(둑 위 M) |
| 2-5 | "neither a supposition nor a hypothesis about the physical nature of light, but a stipulation which I can make of my own freewill" | 빛이 양쪽에서 같은 시간 걸린다는 건 가설이 아니라 "약속"이다 | 대중서 §VIII | 짧은 설명 | "모름 3종" 중 ② 이론의 출발점 표시에 딱 맞는 문장. 왕복 약속의 식 형태는 1905a §1 "tB − tA = t′A − tB" |
| 2-6 | "the 'time' of an event the reading … of that one of these clocks which is in the immediate vicinity (in space) of the event" | 사건의 시각 = 그 사건 바로 옆 시계의 눈금 | 대중서 §VIII | 짧은 설명 | T&W 2.6 "only the nearest clock records an event"(시계 격자)와 같은 생각. 5장 다이어그램 격자로 이어진다 |
| 2-7 | "he is hastening towards the beam of light coming from B, whilst he is riding on ahead of the beam of light coming from A. Hence the observer will see the beam of light emitted from B earlier" | 기차 한가운데 사람은 B(앞쪽) 빛 쪽으로 달려가고 A(뒤쪽) 빛에서는 달아난다. 그래서 B 빛을 먼저 받는다 | 대중서 §IX | 비교 장면 | **2장의 핵심 장면.** 원문 그림 Fig. 1은 파일에 없음. 둑 기준에선 동시, 기차 기준에선 B가 먼저. formula-map 4절 예제 B("앞쪽 번개가 먼저")와 방향 일치 확인함 |
| 2-8 | "Every reference-body (co-ordinate system) has its own particular time; unless we are told the reference-body to which the statement of time refers, there is no meaning in a statement of the time of an event." | 기준마다 자기 시간이 있다. 어느 기준인지 말하지 않으면 "몇 시에"는 뜻이 없다 | 대중서 §IX | 짧은 설명 (챕터 결론) | 2장 마지막 한 줄 후보. 첫 화면 한 문장 "시간과 공간은 같을 수 없다"와 바로 연결 |
| 2-9 | "Did the two lightning bolts strike the front and the back of the train simultaneously? Or did they strike at different times? Decide!" | 동시였나, 아니었나? 골라보라 | T&W 3.4 | 질문 | 예측 질문 문장으로 그대로 쓸 만하다. T&W는 번개가 기차와 선로 둘 다에 탄 자국을 남긴다는 설정을 추가해서 "같은 두 사건"임을 분명히 한다. 사이트 그림에 넣을 것 |
| 2-10 | "let the train be a cylinder without windows — in other words a spaceship!" | 기차 승객이 땅을 못 보게 창문을 없애라 | T&W 3.4 | 짧은 설명 | "승객은 땅 덕분에 아는 게 아니라 자기 기차 안 측정만으로 결론 낸다"를 보여주는 장치 |
| 2-11 | "Almost without exception, every puzzle and apparent paradox used to 'disprove' the theory of relativity hinges on some misconception about the relativity of simultaneity" | 상대론 "역설"은 거의 전부 동시성 오해에서 나온다 | T&W 3.4 | 짧은 설명 | 4장(기차·터널)과 6장(쌍둥이)에서 "답은 2장에 있어요" 링크의 근거 문장 |
| 2-12 | "We see these two events in the 'wrong order' compared with observations recorded by our far-flung latticework of recording clocks." | 눈으로 보는 순서는 빛이 오는 시간 때문에 틀릴 수 있다. 그래서 관측자는 "눈"이 아니라 "시계 격자의 기록"이다 | T&W 2.7 | 직관 충돌 | **[주의]** 2-7 장면에서 기차 승객은 "빛을 먼저 받는다"로 시작하지만, 결론은 "거리가 같고 빛 속도가 같으니 앞쪽이 먼저 쳤다"는 계산이다. 받은 순서 = 일어난 순서로 오해하지 않게 한 줄 필요 |
| 2-13 | "Is there some way we can use the laws of relativity to save his life?" (Caesar) / speed 0.001 | 안드로메다(200만 광년)를 빛 속도의 0.1%로 날면, 그 우주선 기준 "지금"이 지구의 2000년 전(카이사르 암살)과 동시가 된다. 그래도 경고는 못 보낸다 | T&W SP L-2 | 직관 충돌 | 멀리 떨어질수록 "동시"가 크게 어긋난다는 걸 느린 속도로 보여주는 장면. 2장 끝 또는 5장. 인과(6장 T&W)까지 건드리므로 "왜 경고를 못 보내나"는 링크로 미룰 것 |

### 3장. 시간 지연

| # | 원문 (짧게) | 요지 | 출처 | 블록 | 메모 |
|---|---|---|---|---|---|
| 3-1 | "Let a flash of light bounce back and forth between parallel mirrors separated by 0.5 meter … we call the stretch of time between ticks 1 meter of light-travel time" | 거울 두 장 사이를 빛이 오가는 시계. 한 번 왕복이 "1미터만큼의 시간" | T&W 1.4, Fig. 1-3 | 짧은 설명 · 용어 | 빛시계를 "시계"로 먼저 소개하는 장면. 동시에 "시간을 미터로 잰다"(c = 1 약속, FM-6) 재료 |
| 3-2 | "Riding with the rocket, we examine that portion of the flash that flies straight 'up' 3 meters to a mirror" / "the profile of a tent, with its right-hand corner … 8 meters to the right" | 로켓 안: 빛이 3m 올라갔다 내려옴, 시간 6m. 실험실: 같은 빛이 "텐트 모양"으로 옆으로 8m 가며 오르내림, 빗변 5m + 5m = 10m | T&W 3.7, Fig. 3-4·3-6, Table 3-1 | 비교 장면 | **3장 빛시계의 출처.** 숫자가 3-4-5라 손 계산이 깔끔하다. 속도 = 8/10 = 0.8c, 시간 비 10/6 = 1.667 = γ(0.8). formula-map 2절 예제(6년 → 10년)와 숫자가 같다 |
| 3-3 | "a staggering result that stood physics on its ear when first proposed. There is no way out." | 물리학을 뒤집어 놓은 결과. 빠져나갈 길이 없다 | T&W 3.7 | 직관 충돌 | 빛시계 결론 직후 한 줄 |
| 3-4 | "one elementary triangle in Figure 3-6 displays four great ideas … invariance of perpendicular distance, invariance of the speed of light, dependence of space and time separations upon the frame of reference, and invariance of the interval" | 삼각형 하나에 상대론 핵심 넷이 다 들어 있다 | T&W 3.8 끝 | 짧은 설명 | formula-map 7절 "세 개의 같은 삼각형" 장치(FM-7)의 근거로 쓸 만하다 |
| 3-5 | "As a consequence of its motion the clock goes more slowly than when at rest." | 움직이는 시계는 멈춘 시계보다 느리게 간다 | 대중서 §XII | 짧은 설명 | 아인슈타인의 시간 지연 문장. 단 로렌츠 변환에서 바로 꺼낸 결론이다(1절 지적 1) |
| 3-6 | "in practice we can move clocks and measuring-rods only with velocities that are small compared with the velocity of light" | 우리가 움직일 수 있는 시계는 너무 느려서 효과를 직접 못 본다 | 대중서 §XIII | 직관 충돌 | "왜 아무도 못 느꼈나"에 대한 답. KTX 숫자(formula-map 2절)와 붙이면 좋다 |
| 3-7 | John 33.6900 ns / Mary 33.0228 ns, 2.0000 m vs 0 m | 복도 끝 소화기까지 스파크 두 번. 실험실 33.69ns, 로켓 33.02ns. 2% 차이 | T&W 1.2, Table 1-3·1-4 | 비교 장면 | 빛 속도의 약 20%(0.198c)일 때 차이가 2%라는 실감용 숫자. "누가 맞나"가 아니라 "둘 다 맞다"를 표로 보여주는 형식이 사이트 "정확한 비교" 원칙과 같다 |
| 3-8 | "In Einstein's German, the word for proper time is Eigenzeit, or 'own-time,' implying 'one's very own time.'" | 고유 시간은 독일어로 "자기 시간" | T&W 1.3 | 용어 | formula-map이 "고유 시간" 대신 "자기 시계로 잰 시간"을 쓰기로 한 것의 근거로 좋다. T&W도 "wristwatch time(손목시계 시간)"으로 부른다 |
| 3-9 | "The time read on a wristwatch carried between two events … is independent of all laboratory and rocket reference frames." | 두 사건 사이를 직접 따라간 손목시계 눈금은 누구에게나 같다 | T&W 1.3 | 짧은 설명 | 6장 쌍둥이 결론("손목시계 시간이 진짜 나이")의 복선 |
| 3-10 | meson v = 0.868, 9 m, 1000 → 250 counts, half-life 8.5 ns | 0.868c 입자가 9m 지나는 동안 4분의 1만 남음 = 반감기 두 번. 입자 시계로 반감기 8.5ns | T&W SP 3-2 | 증거 | formula-map의 뮤온 예시를 대신하거나 보탤 실험형 숫자. 입자 이름은 PDF 글자가 깨져 있다. 반감기 8.5ns로 보아 K⁺ 중간자로 보인다 [짐작] |
| 3-11 | "the airborne clocks lost an average of 5.6 nanoseconds … The expected special-relativity difference … is 5.7 nanoseconds" / "52.8 − 5.7 = 47.1 nanoseconds … measured value of 47.2" | 1975년 체서피크만 비행기 시계 실험. 속도 효과 5.7ns 늦음. 그런데 높이(중력) 효과로 52.8ns 빨라져서 실제로는 47ns 앞섬 | T&W 4.10 | 증거 · 직관 충돌 | **[주의]** 실제 비행기 시계는 "느려진다"가 아니라 중력 효과 때문에 "빨라진다". 3장에서 "비행기 탄 시계는 느려진다"만 쓰면 틀린 그림. 대신 일반상대론(2차)로 넘어가는 다리로 쓸 수 있다 |
| 3-12 | "τ = t √(1 − v²/c²) … slow by 1 − √(1 − v²/c²) seconds per second, or … by ½v²/c²" | 움직이는 시계는 1초에 ½(v/c)²초씩 늦는다 (느린 속도 근사) | 1905a §4 | 짧은 설명 | 원전 형태. KTX 같은 저속 예시 계산의 원전 근거 |

### 4장. 길이 수축

| # | 원문 (짧게) | 요지 | 출처 | 블록 | 메모 |
|---|---|---|---|---|---|
| 4-1 | "two particular points on the train … e.g. the middle of the first and of the hundredth carriage" | 기차 1번 칸 가운데와 100번 칸 가운데 사이 거리를 재보자 | 대중서 §X | 질문 | 4장 첫 장면 후보. 승객은 자를 바닥에 대어 잰다. 땅 사람은 "같은 순간" 두 지점이 지나는 둑 위치를 표시해서 잰다 |
| 4-2 | "A priori it is by no means certain that this last measurement will supply us with the same result as the first." | 두 방법의 답이 같다는 보장은 처음부터 없다 | 대중서 §X | 직관 충돌 | "길이는 하나" 직관을 흔드는 문장. 결론을 말하기 전에 의심만 심는다 |
| 4-3 | operation (a) "measures the length of the rod directly by superposing the measuring-rod" / (b) "ascertains at what points of the stationary system the two ends of the rod … are located at a definite time" | 길이를 재는 두 방법: (a) 같이 타고 자 대기 (b) 같은 순간 양 끝 위치 표시 | 1905a §2 | 비교 장면 | 4-1과 같은 내용의 원전. (b)에 "같은 순간"이 들어간다는 게 2장과 4장을 잇는 고리 |
| 4-4 | "The rigid rod is thus shorter when in motion than when at rest, and the more quickly it is moving, the shorter is the rod." | 움직이는 막대는 짧게 재지고, 빠를수록 더 짧다 | 대중서 §XII | 짧은 설명 | 아인슈타인의 길이 수축 문장 |
| 4-5 | "for still greater velocities the square-root becomes imaginary … the velocity c plays the part of a limiting velocity" | v > c면 식이 망가진다. 그래서 c는 넘을 수 없는 한계 | 대중서 §XII | 짧은 설명 | formula-map 1절 경계 처리(v/c = 1에서 슬라이더 막기)의 원전 근거 |
| 4-6 | "For v = c all moving objects … shrivel up into plane figures." | 빛 속도면 모든 물체가 납작한 평면이 된다 | 1905a §4 | 직관 충돌 | 슬라이더 끝에서 쓸 문장. **[주의]** "viewed from"은 "재면"으로 옮길 것 |
| 4-7 | "for a co-ordinate system moving with the earth the mirror system of Michelson and Morley is not shortened, but it is shortened for a co-ordinate system which is at rest relatively to the sun" | 같은 장치가 지구 기준으론 안 줄고, 태양 기준으론 준다 | 대중서 §XVI | 직관 충돌 | formula-map 3절 "물체가 눌려 찌그러지는 게 아니다"의 원전 근거. 길이는 물건이 아니라 관계 |
| 4-8 | "See here! Your front mark was made before the back mark … Therefore your measurement of the length of the train is too small." | 기차 승객: "당신의 앞쪽 자국이 먼저 찍혔잖아요. 그사이 기차가 움직였으니 당신이 잰 길이는 너무 짧아요." | T&W 3.5 | 비교 장면 | 기차·터널 질문("들어간 거야 만 거야?")의 답을 2장 번개 장면으로 돌려보내는 데 그대로 쓸 수 있다 |
| 4-9 | "We have been careful to say that the relativity of simultaneity and the Lorentz contraction are measured, not seen with the eye." | 길이 수축은 눈으로 "보이는" 게 아니라 "재지는" 것 | T&W 3.5 | 직관 충돌 | 1절 지적 8. 4장 시뮬레이터 화면 설명문에 "이 그림은 사진이 아니라 같은 순간의 기록이에요" 같은 한 줄 필요 [짐작] |
| 4-10 | "the right and left wheels of the train would come closer and closer together … finally slipping off between the tracks" vs "outside the tracks" | 빠른 기차가 옆으로도 가늘어진다면, 땅 기준으로는 바퀴가 레일 안쪽으로, 기차 기준으로는 바깥쪽으로 빠진다. 둘 다일 순 없으니 옆 방향은 안 변한다 | T&W 3.6, Fig. 3-2 | 질문 | 예측 질문 "빠른 기차는 옆으로도 가늘어질까요?" 재료. formula-map 3절 [짐작] "위아래(빛시계 높이)는 안 줄어든다"의 근거가 된다. 1905a §3의 φ(v) = 1 논증도 같은 내용(수직 막대) |
| 4-11 | "Canopus much closer for astronaut" / "(99 light-years)(20/101) = 19.6 light-years" | 지구에서 99광년인 별이 0.98c 우주선에서 재면 19.6광년 | T&W 4.7 | 비교 장면 | 4장과 6장 겸용. 시간 지연(승객 시계 20년)과 길이 수축(19.6광년)이 같은 이야기의 두 얼굴이라는 걸 보여준다 |

### 5장. 시공간 다이어그램

| # | 원문 (짧게) | 요지 | 출처 | 블록 | 메모 |
|---|---|---|---|---|---|
| 5-1 | Daytime surveyor (magnetic north) / Nighttime surveyor (North-Star north), stake C → "SAME DISTANCE … 4450 meters" | 낮 측량사와 밤 측량사가 "북쪽"을 1.15도 다르게 잡아서 말뚝 좌표가 서로 다르다. 그런데 마일을 미터로 바꿔(k = 1609.344) 피타고라스로 재면 거리는 둘 다 4450m | T&W 1.1, Fig. 1-1·1-2, Table 1-1·1-2 | 비교 장면 | **5장 도입 최적.** "기록은 달라도 안 변하는 값이 있다"를 수학 공포 없이 보여준다. 표 1-2가 이미 손 계산 단계표 형식이다 |
| 5-2 | "Who tells us to SUBTRACT the square of the space separation … ? Shocked? Then you're well on the way to understanding" | 피타고라스는 더하는데 시공간은 뺀다. 놀랐다면 제대로 가고 있다 | T&W 1.2 | 직관 충돌 | 5-1 비유의 한계를 T&W 스스로 짚는다. FM-7(빼기를 더하기로 헷갈릴 위험)에 대한 답으로 이 문장을 같이 쓰면 된다 |
| 5-3 | "The conversion factor between seconds and meters is the speed of light" / "a factor that arose out of historical accident … like the factor of conversion between miles and meters" | 빛 속도는 초를 미터로 바꾸는 환산 숫자일 뿐이다. 마일↔미터처럼 | T&W 1.2 | 짧은 설명 | FM-6(c = 1 단위 약속을 언제 꺼내나) 재료. 측량사 비유의 "마일을 미터로"와 정확히 짝이라 5장 도입에서 같이 꺼내면 자연스럽다 [짐작] |
| 5-4 | "An event marks a location in spacetime; it is like a steel stake driven into spacetime." | 사건 = 시공간에 박은 말뚝 | T&W 1.3 | 용어 | "사건"이라는 새 용어 하나를 측량 비유 안에서 붙일 수 있다(용어 하나 원칙) |
| 5-5 | (5 m)² − (4 m)² = (3 m)² / "the rocket time between sparks … 3 meters" / "4/5 light speed" | 실험실에서 4m 떨어진 두 스파크 사이 시간 5m. 간격 3m. 로켓 안에선 같은 자리에서 3m 시간 | T&W SP 1-1 | 비교 장면 | 또 3-4-5. 0.8c 기준점. 다이어그램 첫 예제 사건 쌍으로 쓰기 좋다 |
| 5-6 | rocket 6 m / lab 10 m, 8 m / super-rocket 20.88 m, 20 m → interval 6 m | 같은 두 사건(빛 쏨, 빛 받음)을 세 기준에서 기록. 시간·거리는 다 다른데 간격은 6m로 같다 | T&W 3.8, Fig. 3-5 | 비교 장면 · 그림 설명 | Fig. 3-5는 같은 빛 경로를 실험실(네모 격자)·로켓(동그라미)·슈퍼로켓(세모) 세 판에 나란히 그린 그림. 슈퍼로켓에서는 받는 사건이 쏜 사건보다 **왼쪽**에 찍힌다. 5장 시뮬레이터에서 v 슬라이더로 이 세 판을 연속으로 보여주는 설계 근거 |
| 5-7 | "How are we to find the place and time of an event in relation to the train, when we know the place and time of the event with respect to the railway embankment?" | 둑에서 적은 "언제, 어디서"를 기차의 "언제, 어디서"로 어떻게 바꾸나 | 대중서 §XI | 질문 | 로렌츠 변환의 질문 형태. formula-map 4절 "번역 공식" 한 문장과 같다 |
| 5-8 | "The Galilei transformation can be obtained from the Lorentz transformation by substituting an infinitely large value for the velocity of light c" | 빛 속도를 무한대로 놓으면 옛 상식 규칙(x′ = x − vt, t′ = t)이 된다 | 대중서 §XI | 비교 장면 | 다이어그램에서 "상식 버전 vs 실제 버전" 두 그림을 토글로 보여주는 근거 |
| 5-9 | "if we substitute for x the value ct … x′ = ct′ immediately follows" | 땅에서 x = ct로 가는 빛은 기차에서도 x′ = ct′ | 대중서 §XI | 짧은 설명 | 시뮬레이터 요구사항 "빛의 길(45도 선)은 v를 바꿔도 안 움직임"의 원전 근거 |
| 5-10 | "The non-mathematician is seized by a mysterious shuddering when he hears of 'four-dimensional' things … And yet there is no more common-place statement" | "4차원"이라는 말에 오싹해지지만, 이것만큼 평범한 말도 없다 | 대중서 §XVII | 직관 충돌 (도입) | 사건 하나 = 숫자 넷(x, y, z, t). 5장 도입 위트 문장 |
| 5-11 | "Pure 'space-distance' of two events with respect to K results in 'time-distance' of the same events with respect to K" | 한 기준에서 시간차 없이 떨어진 두 사건이 다른 기준에선 시간차를 갖는다 | 대중서 §XVII | 짧은 설명 | **[주의]** 받은 파일 원문이 두 번 다 K로 적혀 있다. 뜻상 뒤쪽은 K′여야 한다(번역·전사 오류로 보임). 인용할 거면 고쳐서 쓰고 표시할 것 |
| 5-12 | "Henceforth space by itself, and time by itself, are doomed to fade away into mere shadows" / "It is wrong to say that time is identical in quality with space." | 민코프스키: 시간과 공간은 따로는 그림자가 된다. T&W: 그렇다고 시간이 공간과 같은 성질인 건 아니다 | T&W 1.5 | 짧은 설명 | 유명 인용 + 그 과장을 바로잡는 문장을 짝으로. 정확성 면에서 둘 다 넣는 게 낫다 |
| 5-13 | "the Lorentz transformation corresponds to a 'rotation' of the co-ordinate system in the four-dimensional 'world.'" | 로렌츠 변환은 4차원 세계에서 좌표축을 "돌린" 것 | 대중서 App II | 짧은 설명 | **[주의]** 아인슈타인은 시간을 허수(√−1 · ct)로 놓고 이 말을 한다. 사이트 다이어그램에서 기차 축은 "돌아가는" 게 아니라 양쪽이 45도 선 쪽으로 **오므라든다**. "회전"이라고 쓰면 그림과 안 맞는다. 허수 시간은 사이트에서 쓰지 말 것 [짐작: 현대 입문서 관례 기준] |
| 5-14 | "The reader may wish to read it now, or skip it altogether, or defer it until after Chapter 4, 5, or 6. The later the better, in our opinion." / "useful but not fundamental" | T&W는 로렌츠 변환을 본문이 아니라 별도 주제로 빼고, "늦게 볼수록 좋다"고 한다 | T&W L.1 | (설계 근거) | FM-2(로렌츠 변환은 다이어그램 뒤에) 의견을 교과서 저자도 지지한다는 근거 |
| 5-15 | bullet: rocket (x′ = 4 m, t′ = 5 m), lab (x = 40/3 m, t = 41/3 m) | 같은 "총알 명중" 사건을 로켓·총알·실험실 세 기준에서 적은 표 | T&W L.2, Table L-1 | 비교 장면 | 사건 하나의 좌표가 기준마다 다르다는 걸 표 한 장으로. 숫자는 formula-map 테스트 후보로 옮김 |

> 5장 그림 재료로 T&W의 본진은 5장(Trekking Through Spacetime: 시공간 지도, 세계선, 불변 쌍곡선)과 6장(광원뿔)이다. 이번 범위 밖이라 안 열었다. 5장 시뮬레이터 설계 직전에 그 두 장을 따로 뽑는 걸 권한다.

### 6장. 쌍둥이 역설

| # | 원문 (짧게) | 요지 | 출처 | 블록 | 메모 |
|---|---|---|---|---|---|
| 6-1 | "If one of two synchronous clocks at A is moved in a closed curve with constant velocity until it returns to A … the travelled clock on its arrival at A will be ½tv²/c² second slow." | 같이 맞춘 두 시계 중 하나를 한 바퀴 돌려 오면 그 시계가 늦어 있다 | 1905a §4 | 짧은 설명 (원전) | 쌍둥이 역설의 원형. 바로 뒤 "적도 시계" 문장은 인용 금지(1절 지적 5) |
| 6-2 | "Approximately ninety-nine light-years from Earth lies the star Canopus." / "We have only a little over forty more years to live." | 99광년 떨어진 별. 남은 수명 40년. 빛 속도로 가도 99년 걸리는데 갔다 올 수 있을까? | T&W 4.1 | 질문 | 6장 첫 예측 질문으로 최적. **[주의]** 카노푸스까지 거리는 지금 측정값으로 약 310광년이다 [짐작: 기억 기반, 확인 필요]. 사이트에선 "99광년 떨어진 별"로 이름을 빼거나 가상의 별로 쓰는 게 안전 |
| 6-3 | "Have we actually covered a distance of 8 light-years from Earth in a time of 6 years? Can this mean we have traveled faster than light?" | 6년 만에 8광년? 빛보다 빠른 것 아닌가 | T&W 4.3 | 직관 충돌 | 답: 거리는 지구 기준, 시간은 로켓 기준을 섞었다. 같은 기준으로 재면 8광년/10년 = 0.8c |
| 6-4 | "Why not take what I paid for fuel for my car last week and divide it by the number of gallons you bought today for your car" | 내가 지난주 낸 기름값을 네가 오늘 산 기름 양으로 나누는 셈 | T&W 4.7 | 비교 장면 | 기준 섞기 오류를 일상어로. 해요체로 옮기기 쉬움 |
| 6-5 | 99/101 light speed, 101 Earth years each way, "(101 years)² − (99 years)² = 400 years² = (20 years)²" / "astronaut's aging during trip, 40 years" vs 202 | 0.98c로 왕복. 지구 202년, 우주인 40년 | T&W 4.5 | 비교 장면 | 6장 핵심 숫자. 간격 계산이 또 깔끔하다(101² − 99² = 20²) |
| 6-6 | Laredo → Duluth 2000 km vs via Cincinnati 1400 + 1400 = 2800 km / "In spacetime the greatest aging between two events is experienced by the traveler who does not change direction." | 꺾어 간 길은 지도에선 더 길다. 시공간에선 꺾어 간 사람이 덜 늙는다. 차이는 더하기(+)와 빼기(−) | T&W 4.6 | 비교 장면 · 직관 충돌 | "누가 꺾었나"가 핵심이라는 formula-map 2절 메모의 출처. 한국 지명으로 바꾸면 좋다(예: 서울→부산 직행 vs 대전 경유) [짐작] |
| 6-7 | "Outgoing rocket: As it arrives at Canopus, Earth clock reads 3.96 years" / "Returning rocket: As it leaves Canopus, Earth clock reads 198.04 years" / "a difference of 194.08 years" | 가는 로켓 기준으로는 그 순간 지구 시계가 3.96년, 오는 로켓 기준으로는 198.04년. 갈아타는 순간 지구 시계가 194년 "건너뛴다" | T&W 4.9, Table 4-1 | 비교 장면 · 그림 설명 | **6장 시뮬레이터 핵심.** Fig. 4-1: 지구-카노푸스 선 위에 지구 감시소(동그라미), 가는 로켓 감시소(세모), 오는 로켓 감시소(뒤집힌 세모) 세 줄을 위아래로 벌려 그린 개략도. "두 로켓 사이를 갈아탄다"로 비대칭을 보여준다. 2장 동시성과 직접 연결 |
| 6-8 | "Don't you need general relativity to analyze events in accelerated reference frames?" / "so can special relativity if we take it in easy steps" (freight yard) | 방향 바꾸는 가속 때문에 일반상대론이 필요하지 않나? 아니다. 조금씩 다른 속도의 화물열차를 건너가는 걸로 특수상대론만으로 된다 | T&W 4.9 상자 | 직관 충돌 | "가속해서 나이가 덜 먹는다"는 흔한 오해를 바로잡는 재료. 2차 일반상대론과 범위를 가르는 문장으로도 쓸 수 있다 |
| 6-9 | "You can't go backward in time. Time won't reverse." / 9999/10001 → "3.96 rocket years and 198 Earth years" | 미래로는 갈 수 있지만 돌아오는 표는 없다 | T&W 4.8 | 짧은 설명 | 6장 마무리. "시간 여행은 편도" |
| 6-10 | "Proper times provide a universal language independent of reference frame." | 모두가 동의하는 건 각자의 손목시계 시간이다 | T&W 4.9 끝 | 짧은 설명 (챕터 결론) | 3-9와 짝 |
| 6-11 | starship 0.95c, Proxima Centauri 4.3 ly → Earth 4.53 years, ship 1.42 years / "Travel to stay young!" | 0.95c로 프록시마 센타우리까지: 지구 4.53년, 우주선 1.42년 | T&W SP 1-2c | 비교 장면 | **[주의]** T&W가 중간에 반올림해서 1.42년이다. 정확히는 1.413년. 테스트에 쓸 땐 1.413 |

### 7장. E = mc²

| # | 원문 (짧게) | 요지 | 출처 | 블록 | 메모 |
|---|---|---|---|---|---|
| 7-1 | "the kinetic energy of a material point of mass m is no longer given by the well-known expression [½mv²] but by the expression [mc²/√(1 − v²/c²)]" | 학교에서 배운 ½mv²는 근사였다 | 대중서 §XV | 비교 장면 | 식은 그림 파일이라 문맥 복원(1절 지적 3). **[주의]** 아인슈타인은 정지 에너지까지 포함한 이 식을 "kinetic energy"라 부른다. 지금 용어(운동 에너지 = (γ − 1)mc²)와 다르다 |
| 7-2 | "If we develop the expression for the kinetic energy in the form of a series … The first term mc² does not contain the velocity" | 펼쳐 쓰면 mc² + ½mv² + … 첫 항은 속도와 상관없다 | 대중서 §XV | 질문 | "속도가 0이어도 남는 이 mc²는 뭘까요?" 7장 첫 질문 재료. 아인슈타인도 "We shall speak of its essential significance later"로 뜸을 들인다 |
| 7-3 | "Before the advent of relativity, physics recognised two conservation laws … By means of the theory of relativity they have been united into one law." | 에너지 보존과 질량 보존이 하나로 합쳐졌다 | 대중서 §XV | 짧은 설명 | 7장 결론 문장 후보 |
| 7-4 | "[E₀/c²] is too small in comparison with the mass m … It is owing to this circumstance that classical mechanics was able to establish successfully the conservation of mass" | 일상의 에너지 변화로 생기는 질량 변화는 너무 작아서 아무도 몰랐다 | 대중서 §XV | 직관 충돌 | "그럼 왜 몰랐나"의 답. 1g = TNT 21.5킬로톤(formula-map 6절)과 대비 |
| 7-5 | "[Note] The equation E = mc2 has been thoroughly proved time and again since this time." | 그 뒤로 E = mc²는 거듭 확인됐다 | 대중서 §XV 각주 | 증거 | 1924판 각주. 1920년엔 "직접 비교 불가"였다는 본문과 짝 |
| 7-6 | "If a body gives off the energy L in the form of radiation, its mass diminishes by L/c²." / "The mass of a body is a measure of its energy-content" | 빛으로 에너지 L을 내보내면 질량이 L/c²만큼 준다. 질량은 에너지의 척도다 | 1905b 2쪽 | 짧은 설명 (원전) | E = mc²의 원전 문장. **[주의]** 원문에 E = mc²라는 식은 없다. 기호도 에너지가 L. "E = mc²"로 다시 쓴 건 편집자 주 |
| 7-7 | "It is not impossible that with bodies whose energy-content is variable to a high degree (e.g. with radium salts) the theory may be successfully put to the test." | 라듐 같은 물질로 시험할 수 있을지도 | 1905b 2쪽 | 증거 (역사) | 예측 먼저, 확인 나중의 실제 역사 사례 |

> E² = (pc)² + (mc²)² 꼴은 대중서·1905 어디에도 없다. 출처는 T&W 7장(Momenergy)이다. 이번 범위 밖이라 안 열었다.

---

## 3. T&W 그림 설명 (시뮬레이터 참고용)

그림 자체는 PDF에서 글자만 뽑아서 형태는 캡션과 본문으로 확인했다. 사이트에 옮길 땐 다시 그리고 CC BY 4.0 출처 표기(sources.md 메모).

| 그림 | 무엇을 그렸나 | 사이트 용도 |
|---|---|---|
| Fig. 1-1 / 1-2 | 같은 마을 지도를 자북 기준·북극성 기준 두 판으로. 북문 왼쪽·오른쪽을 각각 스치는 두 "북쪽" 선. 말뚝 A~D | 5장 도입 측량사 비유 |
| Fig. 1-3 | 0.5m 떨어진 거울 두 장 사이를 오가는 빛. 오른쪽 거울이 빛을 1% 흘려서 눈에 1m 시간마다 깜빡임이 보임 | 3장 빛시계 첫 그림, c = 1 약속 |
| Fig. 3-1 | 기차 위·아래 세 장면: 번개 순간(기차·선로에 탄 자국), 승객 쪽 앞쪽 빛 도착, 땅 사람에게 두 빛 동시 도착 | 2장 번개 시뮬레이터 컷 구성 |
| Fig. 3-2 | 기차 정면도 두 장, 둘 다 "WRONG!": 바퀴가 레일 안쪽으로 / 바깥쪽으로 빠짐 | 4장 "옆으로도 가늘어질까" 예측 질문 |
| Fig. 3-3 | 체크무늬 관과 줄무늬 관이 마주 날아오는 그림, 어느 쪽이 안으로 들어가나 | 같은 질문의 두 번째 그림(선택) |
| Fig. 3-4 | 실험실 기준 아래→위로 시간 순 4컷: 출발, 거울 도달, 돌아옴, 도착. 로켓 시계(동그라미)가 실험실 시계(네모)를 지나감 | 3장 빛시계 애니메이션 순서 |
| Fig. 3-5 | 같은 빛 경로를 실험실·로켓·슈퍼로켓 세 판에 | 5장 "같은 사건, 다른 기록" |
| Fig. 3-6 | 텐트 모양 경로: 3m 오르며 4m 옆으로, 빗변 5m. 총 10m | 3장 3-4-5 삼각형 |
| Fig. 4-1 | 지구-카노푸스 선 위 감시소 세 줄(지구·가는 로켓·오는 로켓) | 6장 갈아타기 시뮬레이터 |

## 4. 대중서 2부 (일반상대론, 2차용 메모)

이번 범위 밖이지만 위치만 적는다: §XX 상자(chest)를 줄로 끌어올리는 장면(등가 원리), §XXIII 회전 원판 위의 시계와 자(원판 가장자리 시계가 느리게 감), 부록 III 실험적 확인. T&W 9장(Gravity: Curved Spacetime in Action) 부제 "Gravity is not a force reaching across space but a distortion — curvature! — of spacetime"는 메모리의 일반상대론 한 문장 초안과 거의 같다.

## 5. 상현이 판단할 것

1. **3장 빛시계 출처를 T&W로 표기할지.** 아인슈타인 대중서에 빛시계가 없다. 사이트가 "아인슈타인이 설명한 방식"처럼 보이면 틀린 표기다.
2. **6장을 T&W 카노푸스 구조로 갈지.** 숫자(99/101, 202년 vs 40년, 3.96 → 198.04 점프)가 이미 다 맞게 짜여 있고, "갈아타기"로 동시성과 이어진다. 다만 카노푸스 실제 거리가 다르니 이름은 빼는 걸 권한다.
3. **비행기 시계 실험(3-11)을 3장에 넣을지.** 넣으면 "실제론 중력 효과가 더 크다"를 같이 말해야 한다. 안 넣으면 뮤온·중간자 예시로 충분하다.
4. **아인슈타인 원문의 "질량 증가" 표현을 7장에 인용할지.** 인용하면 각주가 필요하다.
5. **T&W 5~7장을 다음에 뽑을지.** 5장(시공간 다이어그램)과 7장(E²=(pc)²+(mc²)²)의 본진이 거기다.
