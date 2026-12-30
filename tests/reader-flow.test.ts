// 처음 온 사람이 읽는 흐름 (R-5 FR-C-06·FR-S-02·SIM-4 점 찍기 0.37, IUSK-152)
import { beforeEach, describe, expect, it, vi } from "vitest";
import { theories } from "../content/theories";
import { markOpen, markRead, openSections, readCountText, setLast } from "../src/progress";
import { addPoint, clockText, MAX_POINTS, snap, type Point } from "../src/sims/sim4-points";
import { fitScale } from "../src/ui/math";
import { resumeSpot } from "../src/ui/resume";
import { activeIndex } from "../src/ui/spy";

const t = theories[0];

beforeEach(() => {
  const box = new Map<string, string>();
  vi.stubGlobal("localStorage", { getItem: (k: string) => box.get(k) ?? null, setItem: (k: string, v: string) => void box.set(k, v), removeItem: (k: string) => void box.delete(k) });
});

describe("이어 읽기 (FR-C-06)", () => {
  it("연 절은 장마다 따로 기억한다", () => {
    markOpen(t.id, 3, 2);
    markOpen(t.id, 3, 1);
    markOpen(t.id, 3, 2);
    expect([...openSections(t.id, 3)]).toEqual([1, 2]);
    expect(openSections(t.id, 4).size).toBe(0);
  });

  it("기록이 없으면 이어 읽기가 없다", () => {
    expect(resumeSpot(t)).toBeNull();
  });

  it("안 읽은 첫 장이 읽던 장이면 읽던 절로 간다", () => {
    markRead(t.id, 1);
    markRead(t.id, 2);
    setLast(t.id, 3, 2);
    const spot = resumeSpot(t)!;
    expect(spot.href).toMatch(/#s2$/);
    expect(spot.label).toBe(`이어 읽기: 3장 2. ${t.chapters[2].sections[1].title}`);
  });

  it("첫 번째 안 읽은 장으로 간다", () => {
    for (const n of [1, 2, 5, 6, 7]) markRead(t.id, n);
    for (const last of [1, 5, 7]) {
      setLast(t.id, last, 2);
      expect(resumeSpot(t)!.short).toBe("이어 읽기: 3장");
      expect(resumeSpot(t)!.href).not.toContain("#");
    }
  });

  it("모두 읽었으면 1장부터 다시 보기", () => {
    t.chapters.forEach((_, i) => markRead(t.id, i + 1));
    expect(resumeSpot(t)!.short).toBe("다시 보기");
    expect(resumeSpot(t)!.href).toContain(t.chapters[0].slug);
  });

  it("읽은 장 수", () => {
    expect(readCountText(7, 5)).toBe("7개 장 중 5개 읽음");
  });
});

describe("지금 읽는 절 (FR-W-04 0.41)", () => {
  it("제목이 화면을 스치지 않고 건너뛰어도 현재 위치로 정한다", () => {
    expect(activeIndex([-900, 2000, 5000], 300)).toBe(0);
    expect(activeIndex([-9000, -6000, -900], 300)).toBe(2);
    expect(activeIndex([800, 2000, 5000], 300)).toBe(0);
  });
});

describe("SIM-4 점 찍기", () => {
  it("시각을 말로 적는다", () => {
    expect([0, 0.5, 1, 2.5].map(clockText)).toEqual(["낮 12시", "낮 12시 30분", "오후 1시", "오후 2시 30분"]);
  });

  it("30분·0.5 km에 맞추고 그림 밖으로 나가지 않는다", () => {
    expect(snap({ t: 1.3, x: 3.7 })).toEqual({ t: 1.5, x: 3.5 });
    expect(snap({ t: -2, x: 99 })).toEqual({ t: 0, x: 10 });
  });

  it("같은 자리에 겹쳐 찍히지 않고, 정한 개수에서 멈춘다", () => {
    let list: Point[] = [{ t: 0, x: 4 }];
    expect(addPoint(list, { t: 0.1, x: 4.1 })).toBe(list);
    for (let x = 0; x < 10; x++) list = addPoint(list, { t: 2, x });
    expect(list).toHaveLength(MAX_POINTS);
  });
});

describe("긴 수식 (FR-S-02)", () => {
  it("칸에 맞으면 그대로, 넘치면 3/4까지 줄인다", () => {
    expect(fitScale(300, 280)).toBe(1);
    expect(fitScale(300, 340)).toBeCloseTo(0.88, 2);
    expect(fitScale(300, 900)).toBe(0.75);
  });
});
