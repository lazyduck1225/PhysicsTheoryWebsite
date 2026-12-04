// SIM-7 속도 합성 (formula-map 7절 덤, R-4 F+). 1장 끝(결과), 5장(출처). 조각 ①의 "속도 더하기 계산기"도 여기서 만든다.
// 아주 느린 속도에서 깎이는 양은 additionShortfall로 자릿수를 살려 보여 준다 (FR-S-05, NFR-Q-05).
import { add, additionShortfall } from "../physics/special-relativity";
import { h, s } from "../ui/dom";
import { fix, plain } from "../ui/num";
import { C_KMH, cell, type Frame, label, line, makeFrame } from "./frame";

export function sim7(spec: string, simplified?: string[]): HTMLElement {
  return spec.includes("계산기") ? walker(simplified) : bars(simplified);
}

function bars(simplified?: string[]): HTMLElement {
  return makeFrame({
    title: "속도 합성: 그냥 더한 막대와 실제 막대 (SIM-7)",
    W: 640,
    H: 220,
    speed: { v0: 0.5, max: 0.99, label: "기차 속도" },
    simplified,
    opt: { u: 0.5 },
    formula: (f) => {
      const u = Number(f.opt.u);
      return `w = \\frac{u + v}{1 + uv/c^2} = \\frac{${fix(u, 3)} + ${fix(f.v, 3)}}{1 + ${fix(u, 3)} \\times ${fix(f.v, 3)}} = ${plain(add(u, f.v), 4)}`;
    },
    draw: (f) => {
      const u = Number(f.opt.u);
      const w = add(u, f.v);
      const X = (x: number) => 40 + (x / 2) * 560; // 0 ~ 2c
      const rows: [string, number, string][] = [
        ["그냥 더하면", u + f.v, "fill-muted"],
        ["실제로 재면", w, "fill-ground"],
      ];
      rows.forEach(([name, val, cls], k) => {
        const y = 40 + k * 70;
        f.svg.append(
          label(40, y - 8, `${name} ${plain(val, 4)}c`, "small"),
          s("rect", { x: X(0), y, width: Math.max(1, X(val) - X(0)), height: 30, rx: 4, class: cls }),
        );
      });
      f.svg.append(
        line(X(1), 20, X(1), 190, "stroke-light", 2),
        label(X(1) + 6, 200, "빛의 속도 c", "small"),
        label(X(0), 200, "0", "small", "middle"),
        label(X(2), 200, "2c", "small", "end"),
      );
      f.readout.replaceChildren(
        cell("기차", `${plain(f.v, 3)}c`),
        cell(u === 1 ? "기차에서 쏜 빛" : "기차 안에서 던진 공", `${plain(u, 3)}c`),
        cell("땅에서 재면", `${plain(w, 4)}c`),
        cell("덜 더해진 양", `${plain(additionShortfall(u, f.v), 3)}c`),
      );
    },
    extra: (f) => [uControl(f)],
  }).root;
}

/** 두 번째 속도(기차 안에서 잰 공) 슬라이더 + "공 대신 빛" */
function uControl(f: Frame): HTMLElement {
  const out = h("span", {});
  const r = h("input", { type: "range", min: 0, max: 0.99, step: 0.01, value: Number(f.opt.u), "aria-label": "기차 안에서 잰 공의 속도 (빛 속도의 몇 배)" });
  const light = h("button", { type: "button", class: "btn", "aria-pressed": "false" }, "공 대신 빛");
  const sync = () => {
    out.textContent = f.opt.u === 1 ? "기차에서 쏜 빛 1c" : `기차 안에서 던진 공 ${fix(Number(f.opt.u), 2)}c`;
    light.setAttribute("aria-pressed", String(f.opt.u === 1));
  };
  r.addEventListener("input", () => {
    f.opt.u = Number(r.value);
    sync();
    f.redraw();
  });
  light.addEventListener("click", () => {
    f.opt.u = f.opt.u === 1 ? Number(r.value) : 1;
    sync();
    f.redraw();
  });
  sync();
  return h("div", { class: "controls" }, h("div", { class: "v-label" }, out), r, h("div", { class: "btn-row" }, light));
}

/** 조각 ①: 시속 300 km 기차 안에서 시속 5 km로 걷기. 앞/뒤 */
function walker(simplified?: string[]): HTMLElement {
  const TRAIN = 300;
  const WALK = 5;
  return makeFrame({
    title: "속도 더하기 계산기",
    W: 640,
    H: 150,
    simplified,
    opt: { back: false },
    draw: (f) => {
      const dir = f.opt.back ? -1 : 1;
      const groundKmh = add(dir * (WALK / C_KMH), TRAIN / C_KMH) * C_KMH;
      const y = 90;
      f.svg.append(
        line(20, y + 30, 620, y + 30, "stroke-ink", 2),
        s("rect", { x: 160, y: y - 20, width: 320, height: 46, rx: 8, class: "fill-train", opacity: 0.85 }),
        s("polygon", { points: `480,${y - 20} 500,${y + 3} 480,${y + 26}`, class: "fill-train" }),
        s("circle", { cx: 320, cy: y - 2, r: 10, class: "fill-surface" }),
        line(320, y - 2, 320 + dir * 40, y - 2, "stroke-ink", 3),
        s("polygon", { points: `${320 + dir * 48},${y - 2} ${320 + dir * 38},${y - 8} ${320 + dir * 38},${y + 4}`, class: "fill-ink" }),
        label(320, 40, `기차 시속 ${TRAIN} km →`, "small", "middle"),
        label(320 + dir * 60, y - 14, f.opt.back ? "뒤로 걷기" : "앞으로 걷기", "small", "middle"),
      );
      f.readout.replaceChildren(
        cell("옆자리 승객이 재면", `시속 ${WALK} km`),
        cell("땅에 선 사람이 재면", `시속 ${plain(groundKmh, 6)} km`),
      );
    },
    extra: (f) => {
      const b = h("button", { type: "button", class: "btn", "aria-pressed": "false" }, "뒤로 걷기");
      b.addEventListener("click", () => {
        f.opt.back = !f.opt.back;
        b.setAttribute("aria-pressed", String(!!f.opt.back));
        f.redraw();
      });
      return [h("div", { class: "btn-row" }, b)];
    },
  }).root;
}
