// @vitest-environment jsdom
import {
  CAMERA,
  createCamera,
  easeInOutCubic,
  fitFrame,
  labelScale,
  moveFor,
  union,
  type Rect,
} from "../../src/engine/camera";

const NS = "http://www.w3.org/2000/svg";
const makeSvg = (viewBox: string) => {
  const svg = document.createElementNS(NS, "svg") as SVGSVGElement;
  svg.setAttribute("viewBox", viewBox);
  return svg;
};

test("fitFrame adds margins and matches the stage aspect", () => {
  const r = fitFrame({ x: 0, y: 0, w: 200, h: 100 }, { x: -500, y: -300, w: 1200, h: 800 }, 2);
  expect(r.w / r.h).toBeCloseTo(2, 5);
  expect(r.x).toBeLessThanOrEqual(-34);
  expect(r.y).toBeLessThanOrEqual(-70);
  expect(r.y + r.h).toBeGreaterThanOrEqual(100 + 38);
});
test("fitFrame never zooms past 2x the full fit, nor out past the full scene", () => {
  const full = { x: 0, y: 0, w: 1000, h: 500 };
  const tiny = fitFrame({ x: 400, y: 200, w: 10, h: 10 }, full, 2);
  expect(tiny.w).toBeCloseTo(500, 0);
  const huge = fitFrame({ x: -100, y: -100, w: 3000, h: 3000 }, full, 2);
  expect(huge).toEqual(full); // never wider than the whole scene grown to the stage aspect (here: the scene itself)
});
test("fitFrame keeps a clamped frame inside the full fit by shifting it", () => {
  const full = { x: 0, y: 0, w: 1000, h: 500 };
  const r = fitFrame({ x: 960, y: 460, w: 10, h: 10 }, full, 2);
  expect(r.w).toBeCloseTo(500, 5);
  expect(r.x + r.w).toBeLessThanOrEqual(1000 + 1e-9);
  expect(r.y + r.h).toBeLessThanOrEqual(500 + 1e-9);
});
test("moveFor skips moves under 1.5% and zooms in slower than out", () => {
  const a = { x: 0, y: 0, w: 1000, h: 500 };
  expect(moveFor(a, { x: 5, y: 0, w: 1000, h: 500 }).skip).toBe(true);
  expect(moveFor(a, { x: 0, y: 0, w: 600, h: 300 })).toEqual({ skip: false, ms: 860 });
  expect(moveFor({ x: 0, y: 0, w: 600, h: 300 }, a)).toEqual({ skip: false, ms: 620 });
});
test("union and easing", () => {
  expect(union({ x: 0, y: 0, w: 10, h: 10 }, { x: 5, y: -5, w: 20, h: 10 })).toEqual({ x: 0, y: -5, w: 25, h: 15 });
  expect(easeInOutCubic(0)).toBe(0);
  expect(easeInOutCubic(1)).toBe(1);
  expect(easeInOutCubic(0.5)).toBeCloseTo(0.5, 5);
});
test("labelScale grows labels on narrow stages (780px reference), capped at 2.1", () => {
  expect(labelScale(1320)).toBe(1);
  expect(labelScale(780)).toBe(1);
  expect(labelScale(520)).toBeCloseTo(1.5, 5);
  expect(labelScale(390)).toBeCloseTo(2, 5);
  expect(labelScale(200)).toBe(2.1);
});
test("createCamera applies instantly under reduced motion", async () => {
  const svg = makeSvg("0 0 100 100");
  const seen: Rect[] = [];
  const cam = createCamera(svg, { reducedMotion: () => true, onChange: (r) => seen.push(r) });
  await cam.moveTo({ x: 10, y: 10, w: 50, h: 50 });
  expect(svg.getAttribute("viewBox")).toBe("10 10 50 50");
  expect(seen).toHaveLength(1);
});
test("createCamera animates and a new move cancels the one in flight", async () => {
  vi.useFakeTimers();
  try {
    const svg = makeSvg("0 0 1000 500");
    const cam = createCamera(svg, { reducedMotion: () => false, onChange: () => {} });
    const first = cam.moveTo({ x: 0, y: 0, w: 500, h: 250 });
    await vi.advanceTimersByTimeAsync(200);
    const mid = cam.current();
    expect(mid.w).toBeLessThan(1000);
    expect(mid.w).toBeGreaterThan(500);
    const second = cam.moveTo({ x: 100, y: 100, w: 800, h: 400 });
    await first; // resolved by the cancel
    await vi.advanceTimersByTimeAsync(CAMERA.zoomInMs + 100);
    await second;
    expect(svg.getAttribute("viewBox")).toBe("100 100 800 400");
  } finally {
    vi.useRealTimers();
  }
});
test("createCamera skips tiny moves and set() applies at once", async () => {
  const svg = makeSvg("0 0 1000 500");
  const seen: Rect[] = [];
  const cam = createCamera(svg, { reducedMotion: () => false, onChange: (r) => seen.push(r) });
  await cam.moveTo({ x: 5, y: 0, w: 1000, h: 500 });
  expect(cam.current()).toEqual({ x: 5, y: 0, w: 1000, h: 500 });
  cam.set({ x: 1, y: 2, w: 3.456, h: 4 });
  expect(svg.getAttribute("viewBox")).toBe("1 2 3.46 4");
});
