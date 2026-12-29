// @vitest-environment jsdom
import {
  CAMERA,
  createCamera,
  easeInOutCubic,
  fitFrame,
  keepFrame,
  labelScale,
  moveFor,
  union,
  type Rect,
} from "../../src/engine/camera";
import { floor, resource } from "../../src/engine/builders";
import { edgeFade } from "../../src/client/lesson/stage/fade";
import { addMarkers, sizeMarkers } from "../../src/client/lesson/stage/markers";
import { declarations } from "./helpers/css-source";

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
test("labelScale grows labels on narrow stages (780px reference), capped at 2.9", () => {
  expect(labelScale(1320)).toBe(1);
  expect(labelScale(780)).toBe(1);
  expect(labelScale(520)).toBeCloseTo(1.5, 5);
  expect(labelScale(390)).toBeCloseTo(2, 5);
  expect(labelScale(200)).toBe(2.9);
  // A wide, short stage is limited by its height: a small tablet's stage, 770 by 400.
  expect(labelScale(770, 400)).toBeCloseTo(1.3, 5);
  // Less so on a very short one, where labels would cover the objects: a phone in landscape.
  expect(labelScale(464, 184)).toBeCloseTo(780 / (184 * 2.1), 5);
  expect(labelScale(464, 221)).toBeCloseTo(780 / 464, 5);
  expect(labelScale(884, 621)).toBe(1);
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

describe("keepFrame", () => {
  const cur = { x: 0, y: 0, w: 1000, h: 500 };
  const objects = { x: 200, y: 100, w: 500, h: 250 };
  test("identical rects keep the frame", () => {
    expect(keepFrame(cur, cur, objects, objects)).toBe(true);
  });
  test("objects grown 1% on one edge, the new frame 95% of the current width: kept", () => {
    const grown = { ...objects, w: objects.w * 1.01 };
    const next = { x: 25, y: 12.5, w: 950, h: 475 };
    expect(keepFrame(cur, next, objects, grown)).toBe(true);
  });
  test("objects shrunk 20% (an actor left): tightens", () => {
    const shrunk = { ...objects, w: objects.w * 0.8 };
    expect(keepFrame(cur, cur, objects, shrunk)).toBe(false);
  });
  test("the new frame 85% of the current width: tightens", () => {
    const next = { x: 75, y: 37.5, w: 850, h: 425 };
    expect(keepFrame(cur, next, objects, objects)).toBe(false);
  });
  test("a 3-unit change on a 100-unit-wide frame is under the 4-unit floor: kept", () => {
    const small = { x: 0, y: 0, w: 100, h: 50 };
    const obj = { x: 20, y: 10, w: 60, h: 30 };
    expect(keepFrame(small, small, obj, { ...obj, x: obj.x + 3, w: obj.w - 3 })).toBe(true);
  });
});

describe("camera frame rendering optimizations", () => {
  test("createCamera toggles data-cam-moving only while a multi-frame move is running, and clears it on settle or cancel", async () => {
    vi.useFakeTimers();
    try {
      const svg = makeSvg("0 0 1000 500");
      let movingDuringFrame = false;
      const cam = createCamera(svg, {
        reducedMotion: () => false,
        onChange: () => {
          if (cam.current().w > 500 && cam.current().w < 1000) movingDuringFrame = svg.hasAttribute("data-cam-moving");
        },
      });
      // Skipped move (< 1.5%): never sets data-cam-moving.
      await cam.moveTo({ x: 4, y: 0, w: 1000, h: 500 });
      expect(svg.hasAttribute("data-cam-moving")).toBe(false);

      // Active rAF move: sets data-cam-moving immediately, keeps it through frames, clears it on settle.
      const move = cam.moveTo({ x: 0, y: 0, w: 500, h: 250 });
      expect(svg.hasAttribute("data-cam-moving")).toBe(true);
      await vi.advanceTimersByTimeAsync(200);
      expect(movingDuringFrame).toBe(true);
      expect(svg.hasAttribute("data-cam-moving")).toBe(true);
      await vi.advanceTimersByTimeAsync(CAMERA.zoomInMs + 100);
      await move;
      expect(svg.hasAttribute("data-cam-moving")).toBe(false);

      // Cancel clears data-cam-moving immediately.
      const cancelled = cam.moveTo({ x: 0, y: 0, w: 1000, h: 500 });
      expect(svg.hasAttribute("data-cam-moving")).toBe(true);
      cam.cancel();
      await cancelled;
      expect(svg.hasAttribute("data-cam-moving")).toBe(false);

      // Reduced motion cut: never sets data-cam-moving.
      const reducedSvg = makeSvg("0 0 1000 500");
      const reducedCam = createCamera(reducedSvg, { reducedMotion: () => true, onChange: () => {} });
      await reducedCam.moveTo({ x: 0, y: 0, w: 500, h: 250 });
      expect(reducedSvg.hasAttribute("data-cam-moving")).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });

  test("edgeFade skips DOM setAttribute writes when (cx, cy, r, aspect) stay within 0.25 units", () => {
    const svg = makeSvg("0 0 400 200");
    const actors = svg.appendChild(document.createElementNS(NS, "g")) as SVGGElement;
    floor(actors, { x0: 0, y0: 0, x1: 4, y1: 4 });
    const fade = edgeFade(svg, actors, () => 1);
    const grad = svg.querySelector("#ks-fade")!;
    const spy = vi.spyOn(grad, "setAttribute");

    fade({ x: 0, y: 0, w: 400, h: 200 });
    expect(spy).toHaveBeenCalledTimes(4);
    spy.mockClear();

    // Sub-0.25 unit shifts do not invalidate the paint server.
    fade({ x: 0.1, y: -0.1, w: 400.2, h: 200.1 });
    fade({ x: 0.2, y: 0.15, w: 400, h: 200 });
    expect(spy).not.toHaveBeenCalled();

    // A >= 0.25 unit shift writes again.
    fade({ x: 2, y: 0, w: 400, h: 200 });
    expect(spy).toHaveBeenCalledWith("cx", "202");
  });

  test("edgeFade keeps the floor's lines one pixel wide on screen, in scene units, at every scale", () => {
    // WebKit places the gradient of a non-scaling stroke in screen pixels, so the floor's lines must scale (scene.css).
    const svg = makeSvg("0 0 400 200");
    const actors = svg.appendChild(document.createElementNS(NS, "g")) as SVGGElement;
    floor(actors, { x0: 0, y0: 0, x1: 4, y1: 4 });
    let scale = 0.5;
    const fade = edgeFade(svg, actors, () => scale);
    const grid = svg.querySelector<SVGPathElement>(".ground-grid")!;
    fade({ x: 0, y: 0, w: 400, h: 200 });
    expect(grid.style.strokeWidth).toBe("2px");
    // The same frame on a larger stage.
    scale = 2;
    fade({ x: 0, y: 0, w: 400, h: 200 });
    expect(grid.style.strokeWidth).toBe("0.5px");
    // No usable stage yet: the width stays.
    scale = 0;
    fade({ x: 0, y: 0, w: 400, h: 200 });
    expect(grid.style.strokeWidth).toBe("0.5px");
  });

  test("sizeMarkers sets --marker-scale once on svg (skipping changes < 0.005) instead of mutating circle r or text font-size", () => {
    const svg = makeSvg("0 0 400 200");
    const actors = svg.appendChild(document.createElementNS(NS, "g")) as SVGGElement;
    resource(actors, { kind: "controller", at: { x: 0, y: 0, z: 0 }, size: { w: 2, d: 2, h: 0.5 }, sticker: { title: "a", offset: [20, -20] } });
    resource(actors, { kind: "pod", at: { x: 3, y: 0, z: 0 }, size: { w: 1, d: 1, h: 1 }, sticker: { title: "b", offset: [20, -20] } });
    const markers = addMarkers(actors);
    expect(markers).toHaveLength(2);
    for (const m of markers) {
      expect(m.circle.getAttribute("r")).toBe("11");
      expect(m.text.hasAttribute("font-size")).toBe(false);
    }

    const circleSpy = vi.spyOn(markers[0]!.circle, "setAttribute");
    const textSpy = vi.spyOn(markers[0]!.text, "setAttribute");
    const propSpy = vi.spyOn(svg.style, "setProperty");

    sizeMarkers(svg, 0.8); // 1 / 0.8 = 1.25
    expect(svg.style.getPropertyValue("--marker-scale")).toBe("1.25");
    expect(propSpy).toHaveBeenCalledTimes(1);

    // Unchanged within 0.005 (1 / 0.798 = 1.2531...): skipped.
    sizeMarkers(svg, 0.798);
    expect(propSpy).toHaveBeenCalledTimes(1);

    // Changed by >= 0.005 (1 / 0.5 = 2): written.
    sizeMarkers(svg, 0.5);
    expect(svg.style.getPropertyValue("--marker-scale")).toBe("2");
    expect(propSpy).toHaveBeenCalledTimes(2);
    expect(circleSpy).not.toHaveBeenCalled();
    expect(textSpy).not.toHaveBeenCalled();
  });

  test("scene.css defines optimizeSpeed during camera motion and CSS scale for .caption-marker", async () => {
    const fsMod = "node:fs";
    const fs = (await import(/* @vite-ignore */ fsMod)) as { readFileSync(p: string, enc: string): string };
    const css = fs.readFileSync("src/styles/scene.css", "utf8");
    const rule = (sel: string) =>
      Object.fromEntries(declarations(css, "src/styles/scene.css").filter((d) => d.selector === sel).map((d) => [d.prop, d.value]));
    expect(rule(".scene[data-cam-moving] text")).toEqual({ "text-rendering": "optimizeSpeed" });
    expect(rule(".scene .caption-marker")).toEqual({
      "transform-box": "fill-box",
      "transform-origin": "center",
      scale: "var(--marker-scale, 1)",
    });
  });
});
