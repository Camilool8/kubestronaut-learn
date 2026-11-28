// @vitest-environment jsdom
import { ACTION_MS, BEAT_GAP_MS, createTweenAnimator, DIM_OPACITY, PRESETS, REDUCED_MS, TERMINATING_OPACITY } from "../../src/engine/motion";
import { place, setOpacity } from "../../src/engine/scene";
import { MAX_STEP_MS, type Phase, type PhaseAction } from "../../src/engine/timeline";
import { createLoop, EASE, REST, type Segment } from "../../src/engine/tween";

const NS = "http://www.w3.org/2000/svg";
const ACTIONS = Object.keys(ACTION_MS) as PhaseAction[];

const phase = (action: PhaseAction, duration = ACTION_MS[action], extra: Partial<Phase> = {}): Phase => ({
  at: 0,
  actor: "a",
  action,
  duration,
  ...extra,
});

const total = (segs: Segment[]) => segs.reduce((n, s) => n + s.ms, 0);

test("durations follow the motion table, with move, shake and hop", () => {
  expect(ACTION_MS).toEqual({
    enter: 940,
    stamp: 400,
    show: 560,
    hide: 420,
    dim: 420,
    undim: 420,
    pulse: 560,
    ready: 520,
    terminate: 560,
    remove: 560,
    move: 820,
    shake: 480,
    hop: 420,
  });
  expect(BEAT_GAP_MS).toBe(120);
  expect(REDUCED_MS).toBe(150);
});

describe("PRESETS, at the motion table's durations", () => {
  test.each(ACTIONS)("%s lasts its phase's duration and scales with it, capped at MAX_STEP_MS", (action) => {
    expect(total(PRESETS[action](phase(action)))).toBeCloseTo(ACTION_MS[action], 6);
    expect(total(PRESETS[action](phase(action, 300)))).toBeCloseTo(300, 6);
    expect(total(PRESETS[action](phase(action, 99999)))).toBeLessThanOrEqual(MAX_STEP_MS + 1e-6);
  });

  test("enter: from one tile up and transparent, drops on gravity to land at 480 of 940, opaque within 40% of the drop, then a damped squash over 460ms", () => {
    const [from, drop, ...squash] = PRESETS.enter(phase("enter"));
    expect(from).toEqual({ to: { z: 1, o: 0, s: 1, sx: 1, sy: 1 }, ms: 0 });
    expect(drop).toEqual({ to: { z: 0, o: 1 }, ms: 480, ease: EASE.gravity, opaqueBy: 0.4 });
    expect(squash.map((s) => [s.to.sx, s.to.sy])).toEqual([
      [1.08, 0.88],
      [0.97, 1.04],
      [1.01, 0.99],
      [1, 1],
    ]);
    expect(total(squash)).toBeCloseTo(460, 6);
    for (const s of squash) expect(s.ease).toBe(EASE.out);
  });

  test("stamp: from 30% and transparent to rest on an overshoot, fully visible by 40%", () => {
    expect(PRESETS.stamp(phase("stamp"))).toEqual([
      { to: { s: 0.3, o: 0 }, ms: 0 },
      { to: { s: 1, o: 1 }, ms: 400, ease: EASE.overshoot, opaqueBy: 0.4 },
    ]);
  });

  test("show: fades in by 40% and rises 0.15 tile (6px) into place, cubic in-out", () => {
    expect(PRESETS.show(phase("show"))).toEqual([
      { to: { z: -0.15, o: 0 }, ms: 0 },
      { to: { z: 0, o: 1 }, ms: 560, ease: EASE.inOut, opaqueBy: 0.4 },
    ]);
  });

  test.each([
    ["hide", 0],
    ["dim", DIM_OPACITY],
    ["undim", 1],
    ["terminate", TERMINATING_OPACITY],
  ] as const)("%s eases its opacity to %s, cubic in-out", (action, o) => {
    expect(PRESETS[action](phase(action))).toEqual([{ to: { o }, ms: ACTION_MS[action], ease: EASE.inOut }]);
  });

  test("remove lifts 0.45 tile (18px) and fades out, cubic in-out", () => {
    expect(PRESETS.remove(phase("remove"))).toEqual([{ to: { o: 0, z: 0.45 }, ms: 560, ease: EASE.inOut }]);
  });

  test("pulse scales to 1.06 at 45% and back, cubic in-out", () => {
    const [up, down] = PRESETS.pulse(phase("pulse"));
    expect(up).toEqual({ to: { s: 1.06 }, ms: 0.45 * 560, ease: EASE.inOut });
    expect(down).toEqual({ to: { s: 1 }, ms: 0.55 * 560, ease: EASE.inOut });
  });

  test("ready pops the light to 1.45 at 40% and back, ease-out", () => {
    const [up, down] = PRESETS.ready(phase("ready"));
    expect(up).toEqual({ to: { s: 1.45 }, ms: 0.4 * 520, ease: EASE.out });
    expect(down).toEqual({ to: { s: 1 }, ms: 0.6 * 520, ease: EASE.out });
  });

  test("move travels to the phase's `to` over 820ms, cubic in-out, along its path or arc", () => {
    const path: [number, number, number][] = [[1, 0, 0]];
    expect(PRESETS.move(phase("move", 820, { to: { x: 2, y: 1, z: 0 }, path, arc: 0.5 }))).toEqual([
      { to: { x: 2, y: 1, z: 0 }, ms: 820, ease: EASE.inOut, path, arc: 0.5 },
    ]);
    expect(PRESETS.move(phase("move"))[0]!.to).toEqual({});
  });

  test("shake: six swings on x of at most 0.08 tile, alternating and decaying, back to rest", () => {
    const segs = PRESETS.shake(phase("shake"));
    expect(segs).toHaveLength(6);
    const xs = segs.map((s) => s.to.x!);
    expect(xs[0]).toBe(0.08);
    expect(xs.at(-1)).toBe(0);
    for (let i = 1; i < 5; i++) {
      expect(Math.sign(xs[i]!)).toBe(-Math.sign(xs[i - 1]!));
      expect(Math.abs(xs[i]!)).toBeLessThan(Math.abs(xs[i - 1]!));
    }
    for (const s of segs) expect(s.ms).toBeCloseTo(80, 9);
  });

  test("hop: an arc of 0.4 tile over 420ms that lands where it started", () => {
    expect(PRESETS.hop(phase("hop"))).toEqual([{ to: {}, ms: 420, ease: EASE.linear, arc: 0.4 }]);
  });
});

/** An animator on a hand-driven loop that records every run. */
function rig() {
  let t = 0;
  const frames: FrameRequestCallback[] = [];
  const loop = createLoop({ now: () => t, frame: (cb) => frames.push(cb), cancel: () => {} });
  const runs: { el: Element; segs: Segment[] }[] = [];
  const run = loop.run.bind(loop);
  loop.run = (el, segs) => (runs.push({ el, segs }), run(el, segs));
  const animator = createTweenAnimator(loop);
  const advance = (ms: number) => {
    const end = t + ms;
    while (t < end) {
      t = Math.min(end, t + 16);
      for (const cb of frames.splice(0)) cb(t);
    }
  };
  const actor = (light = false) => {
    const g = document.createElementNS(NS, "g") as SVGGElement;
    if (light) {
      const c = document.createElementNS(NS, "circle");
      c.setAttribute("class", "status-light");
      g.appendChild(c);
    }
    document.body.appendChild(g);
    return g;
  };
  return { loop, runs, animator, advance, actor };
}

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

describe("createTweenAnimator", () => {
  test("exposes its loop (one per scene: createScene's default)", () => {
    const loop = createLoop();
    expect(createTweenAnimator(loop).loop).toBe(loop);
    expect(createTweenAnimator().loop).toBeDefined();
  });

  test("ready pops the status light, not the actor", () => {
    const { runs, animator, actor } = rig();
    const g = actor(true);
    void animator.play(g, phase("ready"), false);
    expect(runs[0]!.el).toBe(g.firstElementChild);
  });

  test("a hidden actor enters from its start (one tile up, transparent) and lands at rest", async () => {
    const { loop, animator, advance, actor } = rig();
    const g = actor();
    loop.snap(g, { o: 0 });
    const done = animator.play(g, phase("enter"), false)!;
    expect(loop.props(g)).toMatchObject({ z: 1, o: 0 });
    advance(940);
    await done;
    expect(loop.props(g)).toEqual(REST);
  });

  test("an actor already on screen skips the entrance's start: show only brings its opacity up, without the rise", () => {
    const { loop, runs, animator, advance, actor } = rig();
    const g = actor();
    loop.snap(g, { o: TERMINATING_OPACITY });
    void animator.play(g, phase("show"), false);
    expect(runs[0]!.segs).toHaveLength(1);
    expect(loop.props(g).o).toBe(TERMINATING_OPACITY);
    advance(100);
    expect(loop.props(g).z).toBe(0);
    expect(loop.props(g).o).toBeGreaterThan(TERMINATING_OPACITY);
  });

  test("preset positions are offsets from the actor's resting place; a move's `to` is not", () => {
    const { runs, animator, actor } = rig();
    const g = actor();
    place(g, { x: 2, y: 1, z: 0.5 });
    void animator.play(g, phase("remove"), false);
    expect(runs[0]!.segs[0]!.to).toEqual({ o: 0, x: 2, y: 1, z: 0.95, s: 1, sx: 1, sy: 1 });
    void animator.play(g, phase("move", 820, { to: { x: 4, y: 0, z: 0 } }), false);
    expect(runs[1]!.segs[0]!.to).toEqual({ x: 4, y: 0, z: 0, o: 1, s: 1, sx: 1, sy: 1 });
  });

  test("a prop the preset leaves out goes from where it is to its resting value over the whole phase", () => {
    const { loop, runs, animator, actor } = rig();
    const g = actor();
    loop.snap(g, { o: 0.4, z: -0.1 }); // left part-way by an interrupt
    void animator.play(g, phase("pulse"), false);
    const [up, down] = runs[0]!.segs;
    expect(up!.to.s).toBe(1.06);
    // On one cubic in-out over the whole phase: at the first leg's end (45% of the phase), inOut(0.45) of the way.
    expect(up!.to.o).toBeCloseTo(0.4 + 0.6 * EASE.inOut(0.45), 9);
    expect(up!.to.z).toBeCloseTo(-0.1 * (1 - EASE.inOut(0.45)), 9);
    expect(down!.to).toEqual({ ...REST });
    // A named prop keeps its preset values: dim ends at 0.4 whatever render says the actor rests at.
    setOpacity(g, 1);
    void animator.play(g, phase("dim"), false);
    expect(runs[1]!.segs.at(-1)!.to.o).toBe(DIM_OPACITY);
  });

  // A multi-leg preset carries a prop it does not name on one in-out curve over the whole phase, each leg following
  // its own slice of that curve (motion.ts settleOn, slice): it never stops at a leg's boundary (an in-out per leg
  // would bring it to rest at each one), never turns back and never passes rest.
  for (const [action, left] of [
    ["shake", { o: 0.4, z: -0.2 }],
    ["enter", { o: 0.5, x: 0.6 }],
  ] as const) {
    test(`${action}: a prop the preset does not name moves on through every leg boundary, monotone, to rest`, async () => {
      const { loop, runs, animator, advance, actor } = rig();
      const g = actor();
      loop.snap(g, left); // left part-way by an interrupt (on screen: the entrance skips its 0ms start)
      const done = animator.play(g, phase(action), false)!;
      const legs = runs[0]!.segs;
      expect(legs.length).toBeGreaterThan(2);
      const prop = (Object.keys(left) as (keyof typeof left)[]).find((p) => !legs[0]!.named!.includes(p as never))!;
      const start = left[prop as keyof typeof left] as number;
      const goal = REST[prop as keyof typeof REST];
      const at: number[] = [start];
      const ms = total(legs);
      for (let t = 0; t < ms; t += 16) {
        advance(16);
        at.push(loop.props(g)[prop as keyof typeof REST]);
      }
      await done;
      const dir = Math.sign(goal - start);
      for (let i = 1; i < at.length; i++) {
        expect((at[i]! - at[i - 1]!) * dir).toBeGreaterThanOrEqual(-1e-9);
        expect((at[i]! - goal) * dir).toBeLessThanOrEqual(1e-9);
      }
      expect(at.at(-1)).toBeCloseTo(goal, 9);
      // One cubic in-out over the whole phase.
      at.forEach((v, i) => expect(v).toBeCloseTo(start + (goal - start) * EASE.inOut(Math.min(1, (16 * i) / ms)), 6));
      // At each boundary inside the phase, the frame before it and the one after it move at least half the leg's own
      // average per frame: no stop.
      let edge = 0;
      for (const [i, leg] of legs.entries()) {
        const next = legs[i + 1];
        edge += leg.ms;
        if (!next || leg.ms < 32 || next.ms < 32 || edge % 16 !== 0) continue;
        const k = edge / 16;
        const legMove = Math.abs((leg.to[prop as keyof typeof REST] ?? 0) - (i ? legs[i - 1]!.to[prop as keyof typeof REST]! : start));
        const nextMove = Math.abs(next.to[prop as keyof typeof REST]! - leg.to[prop as keyof typeof REST]!);
        expect(Math.abs(at[k]! - at[k - 1]!)).toBeGreaterThanOrEqual((0.5 * legMove * 16) / leg.ms);
        expect(Math.abs(at[k + 1]! - at[k]!)).toBeGreaterThanOrEqual((0.5 * nextMove * 16) / next.ms);
      }
    });
  }

  test("after an interrupt, props a phase does not name never overshoot", async () => {
    const { loop, animator, advance, actor } = rig();
    const g = actor();
    place(g, { x: 1, y: 0, z: 0 });
    loop.snap(g, { x: 1.5 }); // left half a tile off by an interrupt
    const done = animator.play(g, phase("stamp"), false)!; // the stamp's own scale overshoots
    const xs = [loop.props(g).x];
    for (let t = 0; t < ACTION_MS.stamp; t += 16) {
      advance(16);
      xs.push(loop.props(g).x);
    }
    await done;
    for (let i = 1; i < xs.length; i++) {
      expect(xs[i]!).toBeLessThanOrEqual(xs[i - 1]! + 1e-9);
      expect(xs[i]!).toBeGreaterThanOrEqual(1 - 1e-9);
    }
    expect(xs.at(-1)).toBe(1);
  });

  test("an entrance that keeps its 0ms leg snaps unnamed props while invisible", async () => {
    const { loop, animator, advance, actor } = rig();
    const g = actor();
    place(g, { x: 2, y: 0, z: 0 });
    loop.snap(g, { o: 0, x: 3 }); // hidden, a tile off its place
    const done = animator.play(g, phase("enter"), false)!;
    expect(loop.props(g).o).toBe(0);
    expect(loop.props(g).x).toBe(2);
    advance(ACTION_MS.enter);
    await done;
    expect(loop.props(g)).toEqual({ ...REST, x: 2 });
  });

  test("dev: a phase ending away from its resting value is reported", async () => {
    const reported = vi.fn();
    vi.stubGlobal("reportError", reported);
    const { animator, advance, actor } = rig();
    const g = actor();
    place(g, { x: 1, y: 0, z: 0 }); // render places the actor one tile over; the move goes two
    let done = animator.play(g, phase("move", 820, { to: { x: 2, y: 0, z: 0 } }), false)!;
    advance(820);
    await done;
    await animator.rest(g, 0); // the runner rests the actor on what render recorded
    expect(reported).toHaveBeenCalledTimes(1);
    const msg = String(reported.mock.calls[0]![0]);
    for (const word of ['"a"', "move", "x"]) expect(msg).toContain(word);
    // A move that ends where render placed it, and a removal that ends lifted while render hides it, are not.
    reported.mockClear();
    place(g, { x: 2, y: 0, z: 0 });
    done = animator.play(g, phase("move", 820, { to: { x: 1, y: 0, z: 0 } }), false)!;
    place(g, { x: 1, y: 0, z: 0 });
    advance(820);
    await done;
    await animator.rest(g, 0);
    setOpacity(g, 1);
    done = animator.play(g, phase("remove"), false)!;
    setOpacity(g, 0);
    advance(ACTION_MS.remove);
    await done;
    await animator.rest(g, 0);
    expect(reported).not.toHaveBeenCalled();
  });

  test.each(ACTIONS)("reduced %s changes opacity only, within REDUCED_MS", async (action) => {
    const { loop, runs, animator, advance, actor } = rig();
    const g = actor(true);
    const done = animator.play(g, phase(action, 900, { to: { x: 1, y: 0, z: 0 } }), true)!;
    const { segs, el } = runs[0]!;
    expect(total(segs)).toBeCloseTo(REDUCED_MS, 6);
    // An actor at rest keeps its place and size through every timed leg: only the opacity changes. (Only a move's
    // own jump to its new place sets a position, and only at once: a 0ms leg, while transparent.)
    let place: [number, number, number] = [0, 0, 0];
    for (const s of segs) {
      const xyz: [number, number, number] = [s.to.x!, s.to.y!, s.to.z!];
      if (s.ms > 0) {
        expect(xyz).toEqual(place);
        expect([s.to.s, s.to.sx, s.to.sy]).toEqual([1, 1, 1]);
      }
      place = xyz;
      expect(s.arc ?? 0).toBe(0);
    }
    advance(REDUCED_MS);
    await done;
    if (action !== "move") expect(el.hasAttribute("transform")).toBe(false);
    expect(loop.idle()).toBe(true);
  });

  test("rest tweens an actor (and its light) to the resting values render recorded; ms 0 snaps", async () => {
    const { loop, animator, advance, actor } = rig();
    const g = actor(true);
    const light = g.firstElementChild as SVGGraphicsElement;
    loop.snap(g, { o: 0.2, z: 0.5 });
    loop.snap(light, { s: 1.3 });
    setOpacity(g, 1);
    const done = animator.rest(g, 180);
    advance(90);
    expect(loop.props(g).o).toBeGreaterThan(0.2);
    expect(loop.props(g).o).toBeLessThan(1);
    advance(90);
    await done;
    expect(loop.props(g)).toEqual(REST);
    expect(loop.props(light)).toEqual(REST);
    setOpacity(g, 0);
    await animator.rest(g, 0);
    expect(loop.props(g).o).toBe(0);
    expect(g.getAttribute("opacity")).toBe("0");
  });

  test("under reduced motion, rest snaps position and scale and eases only the opacity", async () => {
    const { loop, animator, advance, actor } = rig();
    const g = actor(true);
    const light = g.firstElementChild as SVGGraphicsElement;
    loop.snap(g, { o: 0.2, z: 0.5, x: 0.3, s: 1.2 });
    loop.snap(light, { s: 1.3 });
    setOpacity(g, 1);
    const done = animator.rest(g, 180, true);
    // Position and scale are at rest at once (no slide, no shrink): only the opacity is still on its way.
    expect(loop.props(g)).toMatchObject({ x: 0, y: 0, z: 0, s: 1, sx: 1, sy: 1 });
    expect(loop.props(light)).toEqual(REST);
    expect(loop.props(g).o).toBe(0.2);
    advance(90);
    expect(loop.props(g).o).toBeGreaterThan(0.2);
    expect(loop.props(g).o).toBeLessThan(1);
    advance(90);
    await done;
    expect(loop.props(g)).toEqual(REST);
  });

  test.each(["pulse", "shake", "hop", "move"] as const)(
    "reduced %s after an interrupt ends at the resting opacity, not where the interrupt left it",
    async (action) => {
      const { loop, runs, animator, advance, actor } = rig();
      const g = actor();
      setOpacity(g, 1);
      loop.snap(g, { o: 0.4 }); // left part-way by an interrupt
      const done = animator.play(g, phase(action, 560, { to: { x: 1, y: 0, z: 0 } }), true)!;
      expect(runs[0]!.segs.at(-1)!.to.o).toBe(1);
      advance(REDUCED_MS);
      await done;
      expect(loop.props(g).o).toBe(1);
    },
  );

  test("halt stops the actor and its light where they are", () => {
    const { loop, animator, advance, actor } = rig();
    const g = actor(true);
    const light = g.firstElementChild as SVGGraphicsElement;
    void animator.play(g, phase("pulse"), false);
    void animator.play(g, phase("ready"), false);
    advance(100);
    animator.halt(g);
    const [a, b] = [loop.props(g), loop.props(light)];
    expect(loop.idle()).toBe(true);
    advance(100);
    expect(loop.props(g)).toEqual(a);
    expect(loop.props(light)).toEqual(b);
    expect(() => animator.halt(actor())).not.toThrow();
  });
});
