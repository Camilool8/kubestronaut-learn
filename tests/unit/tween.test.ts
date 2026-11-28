// @vitest-environment jsdom
import { iso } from "../../src/engine/iso";
import { bezier, createLoop, EASE, REST, restingOf, setResting, transformAttr, type Segment } from "../../src/engine/tween";

const NS = "http://www.w3.org/2000/svg";

/** A hand-driven clock: frames run only when the test advances time, 16ms apart. */
function clock() {
  let t = 0;
  let id = 0;
  const queue = new Map<number, FrameRequestCallback>();
  let requested = 0;
  return {
    now: () => t,
    frame: (cb: FrameRequestCallback) => {
      requested++;
      queue.set(++id, cb);
      return id;
    },
    cancel: (i: number) => void queue.delete(i),
    pending: () => queue.size,
    requested: () => requested,
    /** Moves time forward in 16ms frames (the last one shorter), running the frame callbacks due. */
    advance(ms: number) {
      const end = t + ms;
      while (t < end) {
        t = Math.min(end, t + 16);
        const cbs = [...queue.values()];
        queue.clear();
        for (const cb of cbs) cb(t);
      }
    },
  };
}

function setup() {
  const c = clock();
  const loop = createLoop({ now: c.now, frame: c.frame, cancel: c.cancel });
  const el = document.createElementNS(NS, "g") as SVGGElement;
  loop.add(el, [0, 0]);
  return { c, loop, el };
}

const close = (a: number, b: number, eps = 1e-6) => Math.abs(a - b) <= eps;

describe("easings", () => {
  test.each(Object.entries(EASE))("%s maps 0 to 0 and 1 to 1", (_name, ease) => {
    expect(close(ease(0), 0)).toBe(true);
    expect(close(ease(1), 1)).toBe(true);
  });

  test("gravity is slow at the top: gravity(0.5) < 0.5", () => {
    expect(EASE.gravity(0.5)).toBeLessThan(0.5);
  });

  test("the cubic in-out is symmetric and the overshoot passes 1 without a tacky bounce", () => {
    expect(EASE.inOut(0.5)).toBeCloseTo(0.5, 5);
    expect(EASE.inOut(0.25) + EASE.inOut(0.75)).toBeCloseTo(1, 5);
    const ref = bezier(0.22, 1.18, 0.36, 1);
    for (const t of [0.2, 0.4, 0.6, 0.8]) expect(EASE.overshoot(t)).toBeCloseTo(ref(t), 9);
    const peak = Math.max(...[0.55, 0.6, 0.65, 0.7, 0.75, 0.8, 0.9].map(EASE.overshoot));
    expect(peak).toBeGreaterThan(1);
    expect(peak).toBeLessThan(1.05);
  });

  test("bezier solves x for t: a curve on the diagonal is linear", () => {
    const diag = bezier(1 / 3, 1 / 3, 2 / 3, 2 / 3);
    for (const t of [0.1, 0.33, 0.5, 0.9]) expect(diag(t)).toBeCloseTo(t, 5);
    // CSS's `ease-out` keyword, cubic-bezier(0, 0, .58, 1), at half time is about 0.6846 (solved by brute force).
    expect(bezier(0, 0, 0.58, 1)(0.5)).toBeCloseTo(0.6846, 3);
  });
});

describe("the loop", () => {
  test("a rising opacity with opaqueBy 0.4 is at full opacity at 40% of the segment", () => {
    const { c, loop, el } = setup();
    loop.snap(el, { o: 0 });
    void loop.run(el, [{ to: { o: 1 }, ms: 1000, ease: EASE.inOut, opaqueBy: 0.4 }]);
    c.advance(200);
    expect(loop.props(el).o).toBeCloseTo(0.5, 5);
    c.advance(200);
    expect(loop.props(el).o).toBe(1);
    c.advance(300);
    expect(loop.props(el).o).toBe(1);
  });

  test("a falling opacity follows the segment's ease, not opaqueBy", () => {
    const { c, loop, el } = setup();
    void loop.run(el, [{ to: { o: 0 }, ms: 1000, ease: EASE.linear, opaqueBy: 0.4 }]);
    c.advance(400);
    expect(loop.props(el).o).toBeCloseTo(0.6, 5);
  });

  test("a path is sampled at equal arc length: it passes through each point at its share of the length", () => {
    const { c, loop, el } = setup();
    // From (0,0,0) through (1,0,0) and (1,2,0) to (3,2,0): legs of 1, 2 and 2 tiles, 5 in all.
    void loop.run(el, [{ to: { x: 3, y: 2, z: 0 }, ms: 1000, ease: EASE.linear, path: [[1, 0, 0], [1, 2, 0]] }]);
    c.advance(200);
    expect(loop.props(el).x).toBeCloseTo(1, 6);
    expect(loop.props(el).y).toBeCloseTo(0, 6);
    expect(loop.props(el).z).toBeCloseTo(0, 6);
    c.advance(200);
    expect(loop.props(el).x).toBeCloseTo(1, 6);
    expect(loop.props(el).y).toBeCloseTo(1, 6);
    c.advance(200);
    expect(loop.props(el).x).toBeCloseTo(1, 6);
    expect(loop.props(el).y).toBeCloseTo(2, 6);
    c.advance(400);
    expect(loop.props(el)).toMatchObject({ x: 3, y: 2, z: 0 });
  });

  test("arc 0.4 lifts z by 0.4 at the midpoint and by 0 at both ends", () => {
    const { c, loop, el } = setup();
    void loop.run(el, [{ to: { x: 1 }, ms: 1000, ease: EASE.linear, arc: 0.4 }]);
    expect(loop.props(el).z).toBeCloseTo(0, 6);
    c.advance(496);
    c.advance(4);
    expect(loop.props(el).z).toBeCloseTo(0.4, 6);
    expect(loop.props(el).x).toBeCloseTo(0.5, 6);
    c.advance(500);
    expect(loop.props(el)).toMatchObject({ x: 1, z: 0 });
  });

  test("props in `named` follow `ease`, the others `restEase` (and `ease` when there is none)", () => {
    const { c, loop, el } = setup();
    const lin = (t: number) => t;
    const half = (t: number) => (t < 0.5 ? 0 : 1);
    void loop.run(el, [{ to: { s: 2, x: 1, o: 0 }, ms: 1000, ease: lin, named: ["s"], restEase: half }]);
    c.advance(400);
    expect(loop.props(el).s).toBeCloseTo(1.4, 6);
    expect(loop.props(el).x).toBe(0);
    expect(loop.props(el).o).toBe(1);
    c.advance(200);
    expect(loop.props(el).s).toBeCloseTo(1.6, 6);
    expect(loop.props(el).x).toBe(1);
    expect(loop.props(el).o).toBe(0);
    // Without `restEase`, every prop follows `ease`.
    void loop.run(el, [{ to: { x: 0 }, ms: 1000, ease: lin, named: ["s"] }]);
    c.advance(400);
    expect(loop.props(el).x).toBeCloseTo(0.6, 6);
  });

  test("segments run in order, each from where the last ended, and run resolves when the last one ends", async () => {
    const { c, loop, el } = setup();
    let done = false;
    const p = loop.run(el, [
      { to: { x: 1 }, ms: 100, ease: EASE.linear },
      { to: { y: 2 }, ms: 100, ease: EASE.linear },
    ]);
    void p.then(() => (done = true));
    c.advance(150);
    expect(loop.props(el).x).toBe(1);
    expect(loop.props(el).y).toBeCloseTo(1, 6);
    await Promise.resolve();
    expect(done).toBe(false);
    c.advance(60);
    await p;
    expect(loop.props(el)).toMatchObject({ x: 1, y: 2 });
  });

  test("a 0ms segment applies at once, before the next frame", () => {
    const { c, loop, el } = setup();
    void loop.run(el, [{ to: { z: 1, o: 0 }, ms: 0 }, { to: { z: 0, o: 1 }, ms: 400 }]);
    expect(loop.props(el)).toMatchObject({ z: 1, o: 0 });
    expect(el.getAttribute("opacity")).toBe("0");
    c.advance(400);
    expect(loop.props(el)).toMatchObject({ z: 0, o: 1 });
  });

  test("a run halted at 50% and followed by a new run starts from the 50% props: no jump", async () => {
    const { c, loop, el } = setup();
    let halted = false;
    void loop.run(el, [{ to: { x: 2, o: 0 }, ms: 1000, ease: EASE.linear }]).then(() => (halted = true));
    c.advance(500);
    const mid = loop.props(el);
    expect(mid.x).toBeCloseTo(1, 6);
    expect(mid.o).toBeCloseTo(0.5, 6);
    loop.halt(el);
    await Promise.resolve();
    expect(halted).toBe(true);
    expect(loop.props(el)).toEqual(mid);
    c.advance(100);
    expect(loop.props(el)).toEqual(mid); // halted: nothing moves
    void loop.run(el, [{ to: { x: 0, o: 1 }, ms: 1000, ease: EASE.linear }]);
    expect(loop.props(el)).toEqual(mid);
    c.advance(16);
    expect(Math.abs(loop.props(el).x - mid.x)).toBeLessThan(0.05);
    expect(Math.abs(loop.props(el).o - mid.o)).toBeLessThan(0.02);
  });

  test("a new run replaces the running one, which resolves", async () => {
    const { c, loop, el } = setup();
    let first = false;
    void loop.run(el, [{ to: { x: 2 }, ms: 1000 }]).then(() => (first = true));
    c.advance(100);
    const second = loop.run(el, [{ to: { y: 1 }, ms: 100 }]);
    await Promise.resolve();
    expect(first).toBe(true);
    c.advance(100);
    await second;
    expect(loop.props(el).y).toBe(1);
    expect(loop.props(el).x).toBeGreaterThan(0);
    expect(loop.props(el).x).toBeLessThan(2);
  });

  test("the loop requests no frame while idle, and stops requesting once every run ends", () => {
    const { c, loop, el } = setup();
    expect(loop.idle()).toBe(true);
    loop.snap(el, { x: 1, o: 0.5 });
    expect(c.requested()).toBe(0);
    void loop.run(el, [{ to: { x: 0 }, ms: 100 }]);
    expect(loop.idle()).toBe(false);
    expect(c.pending()).toBe(1);
    c.advance(100);
    expect(loop.idle()).toBe(true);
    expect(c.pending()).toBe(0);
    const n = c.requested();
    c.advance(500);
    expect(c.requested()).toBe(n);
    // Two elements share one frame chain.
    const other = document.createElementNS(NS, "g") as SVGGElement;
    void loop.run(el, [{ to: { x: 1 }, ms: 100 }]);
    void loop.run(other, [{ to: { x: 1 }, ms: 100 }]);
    expect(c.pending()).toBe(1);
  });

  test("destroy halts every run and cancels the pending frame", async () => {
    const { c, loop, el } = setup();
    const p = loop.run(el, [{ to: { x: 1 }, ms: 1000 }]);
    c.advance(100);
    loop.destroy();
    await p;
    expect(c.pending()).toBe(0);
    expect(loop.idle()).toBe(true);
  });

  test("a destroyed loop stays dead: run resolves at once and requests no frame; add and snap do nothing", async () => {
    const { c, loop, el } = setup();
    loop.destroy();
    const asked = c.requested();
    const late = document.createElementNS(NS, "g") as SVGGElement;
    loop.add(late, [0, 0]);
    loop.snap(late, { o: 0.5 });
    await loop.run(el, [{ to: { x: 1 }, ms: 1000 }]);
    expect(c.requested()).toBe(asked);
    expect(c.pending()).toBe(0);
    expect(loop.size()).toBe(0);
    expect(late.hasAttribute("opacity")).toBe(false);
    expect(el.hasAttribute("transform")).toBe(false);
  });

  test("writes one transform (translate to iso(x, y, z), then scale about the pivot) and opacity, rounded to 0.01", () => {
    const { loop, el } = setup();
    loop.add(el, [10.004, 20.555]);
    loop.snap(el, { x: 1 / 3, y: 0, z: 0.5, s: 1.23456, sx: 1, sy: 1, o: 0.123456 });
    const [tx, ty] = iso(1 / 3, 0, 0.5);
    const r = (n: number) => String((Math.sign(n) * Math.round(Math.abs(n) * 100)) / 100 || 0);
    expect(el.getAttribute("transform")).toBe(`translate(${r(tx)} ${r(ty)}) translate(10 20.56) scale(1.23 1.23) translate(-10 -20.56)`);
    expect(el.getAttribute("opacity")).toBe("0.12");
    for (const n of el.getAttribute("transform")!.match(/-?\d+(\.\d+)?/g)!) expect(n.split(".")[1]?.length ?? 0).toBeLessThanOrEqual(2);
    // Axis scale multiplies the uniform one.
    loop.snap(el, { x: 0, z: 0, s: 2, sx: 1.08, sy: 0.88 });
    expect(el.getAttribute("transform")).toBe("translate(0 0) translate(10 20.56) scale(2.16 1.76) translate(-10 -20.56)");
  });

  test("at rest the element carries no transform; opacity is written only when it changes", () => {
    const { loop, el } = setup();
    loop.snap(el, { x: 1 });
    expect(el.hasAttribute("transform")).toBe(true);
    loop.snap(el, REST);
    expect(el.hasAttribute("transform")).toBe(false);
    expect(el.hasAttribute("opacity")).toBe(false); // never left 1
    const set = vi.spyOn(el, "setAttribute");
    loop.snap(el, { o: 0.4 });
    loop.snap(el, { o: 0.4 });
    expect(set.mock.calls.filter(([k]) => k === "opacity")).toEqual([["opacity", "0.4"]]);
  });

  test("a translation alone writes only the translate", () => {
    expect(transformAttr({ ...REST, x: 1 }, [5, 5])).toBe(`translate(${iso(1, 0, 0).map((n) => Math.round(n * 100) / 100).join(" ")})`);
    expect(transformAttr(REST, [5, 5])).toBeNull();
  });

  test("an element never added runs about [0, 0]", async () => {
    const { c, loop } = setup();
    const el = document.createElementNS(NS, "g") as SVGGElement;
    expect(loop.props(el)).toEqual(REST);
    const p = loop.run(el, [{ to: { s: 2 }, ms: 16 }]);
    c.advance(16);
    await p;
    expect(el.getAttribute("transform")).toBe("translate(0 0) translate(0 0) scale(2 2) translate(0 0)");
  });

  test("an empty run resolves at once", async () => {
    const { loop, el } = setup();
    await expect(loop.run(el, [] as Segment[])).resolves.toBeUndefined();
    expect(loop.idle()).toBe(true);
  });
});

test("resting values default to REST and merge per call", () => {
  const el = document.createElementNS(NS, "g");
  expect(restingOf(el)).toEqual(REST);
  setResting(el, { o: 0 });
  setResting(el, { x: 2 });
  expect(restingOf(el)).toEqual({ ...REST, o: 0, x: 2 });
});

describe("forgetting a node", () => {
  test("forget ends the node's run (its promise resolves) and drops it; its attributes stay", async () => {
    const { c, loop, el } = setup();
    let done = false;
    void loop.run(el, [{ to: { x: 1 }, ms: 400 }]).then(() => (done = true));
    c.advance(200);
    const transform = el.getAttribute("transform");
    expect(loop.size()).toBe(1);
    loop.forget(el);
    await Promise.resolve();
    expect(done).toBe(true);
    expect(loop.size()).toBe(0);
    expect(loop.idle()).toBe(true);
    expect(el.getAttribute("transform")).toBe(transform);
    c.advance(400);
    expect(el.getAttribute("transform")).toBe(transform);
    expect(loop.props(el)).toEqual(REST);
    loop.forget(el); // forgetting an unknown node does nothing
    expect(loop.size()).toBe(0);
  });
});

describe("pausing the loop", () => {
  test("setPaused(true) cancels pending rAF, freezes props at 0 frames, and resumes seamlessly without jumping", async () => {
    const { c, loop, el } = setup();
    let done = false;
    const p = loop.run(el, [{ to: { x: 2 }, ms: 1000, ease: EASE.linear }]);
    void p.then(() => (done = true));
    c.advance(250);
    expect(loop.props(el).x).toBeCloseTo(0.5, 6);
    expect(c.pending()).toBe(1);

    loop.setPaused(true);
    expect(c.pending()).toBe(0);
    const asked = c.requested();
    c.advance(2000);
    loop.setPaused(true); // idempotent while already paused: keeps original pausedAt
    c.advance(1000);
    expect(c.requested()).toBe(asked);
    expect(loop.props(el).x).toBeCloseTo(0.5, 6);
    expect(done).toBe(false);

    loop.setPaused(false);
    expect(c.pending()).toBe(1);
    loop.setPaused(false); // idempotent while unpaused
    c.advance(250);
    expect(loop.props(el).x).toBeCloseTo(1, 6);
    c.advance(500);
    await p;
    expect(done).toBe(true);
    expect(loop.props(el).x).toBe(2);
    expect(c.pending()).toBe(0);
  });

  test("a run started while paused requests no frame until resumed, then plays its full duration", async () => {
    const { c, loop, el } = setup();
    loop.setPaused(true);
    c.advance(500);
    const asked = c.requested();
    const p = loop.run(el, [
      { to: { o: 0 }, ms: 0 },
      { to: { x: 1, o: 1 }, ms: 400, ease: EASE.linear },
    ]);
    expect(loop.props(el)).toMatchObject({ x: 0, o: 0 });
    expect(c.pending()).toBe(0);
    c.advance(1000);
    expect(c.requested()).toBe(asked);
    expect(loop.props(el)).toMatchObject({ x: 0, o: 0 });

    loop.setPaused(false);
    expect(c.pending()).toBe(1);
    c.advance(200);
    expect(loop.props(el).x).toBeCloseTo(0.5, 6);
    c.advance(200);
    await p;
    expect(loop.props(el)).toMatchObject({ x: 1, o: 1 });
  });

  test("resuming when idle or after destroy requests no frame", () => {
    const { c, loop, el } = setup();
    loop.setPaused(true);
    c.advance(100);
    loop.setPaused(false);
    expect(c.requested()).toBe(0);

    void loop.run(el, [{ to: { x: 1 }, ms: 500 }]);
    loop.setPaused(true);
    loop.destroy();
    const asked = c.requested();
    loop.setPaused(false);
    expect(c.requested()).toBe(asked);
    expect(c.pending()).toBe(0);
  });
});
