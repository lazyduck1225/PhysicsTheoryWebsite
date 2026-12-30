// 지금 읽는 절 (R-5 FR-W-04 0.41). 스크롤할 때마다 현재 위치로 계산한다.
// IntersectionObserver는 제목이 화면을 스치지 않고 건너뛰면 불리지 않아서 쓰지 않는다.

/** 기준선을 지난 마지막 절. 아직 하나도 지나지 않았으면 첫 절 */
export function activeIndex(tops: readonly number[], line: number): number {
  let k = 0;
  tops.forEach((top, i) => {
    if (top < line) k = i;
  });
  return k;
}

/** 지금 절이 바뀔 때마다 부른다. 기준선은 화면 위 1/3 */
export function watchSections(heads: readonly HTMLElement[], start: number, onChange: (i: number) => void): void {
  let current = start;
  let waiting = false;
  const update = () => {
    waiting = false;
    const k = activeIndex(heads.map((el) => el.getBoundingClientRect().top), innerHeight / 3);
    if (k === current) return;
    current = k;
    onChange(k);
  };
  const ask = () => {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(update);
  };
  addEventListener("scroll", ask, { passive: true });
  addEventListener("resize", ask);
}
