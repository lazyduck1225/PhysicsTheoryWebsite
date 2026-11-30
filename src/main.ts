// 임시 첫 화면: 데이터(content/)와 계산 함수(src/physics/)가 연결되는지 확인하는 용도.
// 실제 첫 화면은 public/prototype/index.html을 이 구조로 옮기면서 대체한다.
import { theories } from "../content/theories";
import { gamma } from "./physics/special-relativity";

const theory = theories[0];

const sentenceEl = document.getElementById("sentence")!;
for (const piece of theory.pieces) {
  const span = document.createElement("span");
  span.className = "piece";
  span.textContent = piece.text;
  span.title = `${piece.topic} · 용어: ${piece.term.name}`;
  sentenceEl.append(span);
}

const slider = document.getElementById("v") as HTMLInputElement;
const vOut = document.getElementById("v-out")!;
const vSub = document.getElementById("v-sub")!;
const gOut = document.getElementById("g-out")!;

function update(): void {
  const v = Number(slider.value);
  vOut.textContent = v.toFixed(3);
  vSub.textContent = String(v);
  gOut.textContent = gamma(v).toFixed(4);
}
slider.addEventListener("input", update);
update();
