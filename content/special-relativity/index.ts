// 특수상대론 데이터. 규칙: docs/rules/ (진술 R-4, 용어 R-3, 문장 R-2). 원본: docs/rules/requirements.md FR-H, docs/formula-map.md
// 6블록 본문(질문·직관 충돌·설명 등)은 public/prototype/index.html에서 단계적으로 옮겨 온다.
import type { Theory } from "../types";

export const specialRelativity: Theory = {
  id: "special-relativity",
  title: "특수상대성이론",
  sentence:
    "빛의 속도는 서 있는 사람이 재도, 달리는 사람이 재도 똑같다. 이걸 받아들이면, 서로 다르게 움직이는 사람들의 시간과 공간은 같을 수 없다.",
  pieces: [
    {
      text: "빛의 속도는 서 있는 사람이 재도, 달리는 사람이 재도 ",
      topic: "속도는 누가 재느냐",
      term: { name: "관찰자", plain: "속도, 시간, 길이를 재는 사람이에요." },
      formulas: [],
      chapters: [1],
    },
    {
      text: "똑같다. ",
      topic: "빛만은 예외",
      term: { name: "광속 불변", plain: "빛의 속도는 재는 사람이 어떻게 움직이든 같다는 사실이에요." },
      formulas: [],
      chapters: [1],
    },
    {
      text: "이걸 받아들이면, 서로 다르게 움직이는 사람들의 시간과 ",
      topic: "시간이 어긋난다",
      term: { name: "시간 지연", plain: "나에 대해 움직이는 시계가 내 시계보다 느리게 가는 현상이에요." },
      formulas: ["time"],
      chapters: [2, 3, 6],
    },
    {
      text: "공간은 ",
      topic: "길이도 어긋난다",
      term: { name: "길이 수축", plain: "나에 대해 움직이는 물체가 움직이는 방향으로 짧게 재지는 현상이에요." },
      formulas: ["length"],
      chapters: [4],
    },
    {
      text: "같을 수 없다.",
      topic: "얼마나?",
      term: { name: "감마(γ)", plain: "시간과 길이가 얼마나 달라지는지 알려 주는 배율이에요." },
      formulas: ["gamma"],
      chapters: [3, 4, 5],
    },
  ],
  chapters: [
    { slug: "1-light", title: "광속 불변" },
    { slug: "2-simultaneity", title: "동시성" },
    { slug: "3-time", title: "시간 지연" },
    { slug: "4-length", title: "길이 수축" },
    { slug: "5-spacetime", title: "시공간 다이어그램" },
    { slug: "6-twins", title: "쌍둥이 역설" },
    { slug: "7-energy", title: "E = mc²" },
  ],
  formulas: [
    { id: "gamma", name: "감마", expr: "γ = 1/√(1 − v²/c²)", spoken: "감마는 1 나누기 루트 1 빼기 v 제곱 나누기 c 제곱", meaning: "빛 속도에 가까울수록 시간과 길이가 얼마나 달라지는지 알려 주는 배율이에요." },
    { id: "time", name: "시간 지연", expr: "Δt = γ·Δt₀", spoken: "델타 t는 감마 곱하기 델타 t 영", meaning: "움직이는 시계의 1초는 바깥에서 재면 γ초예요." },
    { id: "length", name: "길이 수축", expr: "L = L₀/γ", spoken: "L은 L 영 나누기 감마", meaning: "움직이는 물체는 움직이는 방향으로 γ분의 1로 짧게 재져요." },
    { id: "lorentz", name: "로렌츠 변환", expr: "t′ = γ(t − vx/c²),  x′ = γ(x − vt)", spoken: "t 프라임은 감마 곱하기 t 빼기 v x 나누기 c 제곱, x 프라임은 감마 곱하기 x 빼기 v t", meaning: "한 사람이 잰 언제·어디를 다른 사람의 언제·어디로 바꾸는 규칙이에요." },
    { id: "energy", name: "에너지-운동량", expr: "E² = (pc)² + (mc²)²", spoken: "E 제곱은 p c 제곱 더하기 m c 제곱의 제곱", meaning: "멈춰 있어도 질량만큼 에너지가 있고, 움직이면 그 위에 운동 몫이 더해져요." },
  ],
};
