// @vitest-environment jsdom
import { createScene, place, REST_MS, setOpacity, type Animator, type SceneEffects, type SceneScript } from "../../src/engine/scene";
import { createTweenAnimator, REDUCED_MS, REDUCED_STEP_MS } from "../../src/engine/motion";
import { MAX_STEP_MS, type Phase } from "../../src/engine/timeline";
import { createLoop, REST } from "../../src/engine/tween";
import { flow, spot } from "../../src/engine/builders";

const NS = "http://www.w3.org/2000/svg";

/** Counter scene: plan(a, b) is one "enter" per increment, 100ms apart; reduce adds 1. */
function counterScript(
  opts: { ghost?: number; throwOnRender?: number; throwOnPlan?: boolean; duration?: number; effects?: SceneScript<number>["effects"] } = {},
) {
  const renders: number[] = [];
  const script: SceneScript<number> = {
    labelKeys: [],
    build(root) {
      const m = new Map<string, SVGGElement>();
      for (let i = 1; i <= 10; i++) {
        const g = document.createElementNS(NS, "g") as SVGGElement;
        root.appendChild(g);
        m.set(`pod${i}`, g);
      }
      return m;
    },
    render(_actors, s) {
      renders.push(s);
      if (s === opts.throwOnRender) throw new Error("render failed");
    },
    plan(a, b) {
      if (opts.throwOnPlan) throw new Error("plan failed");
      const t: Phase[] = [];
      for (let i = a + 1; i <= b; i++) {
        t.push({ at: (i - a - 1) * 100, actor: i === opts.ghost ? "ghost" : `pod${i}`, action: "enter", duration: opts.duration ?? 100 });
      }
      return t;
    },
    view: () => ({}),
    reduce(s) {
      return s + 1;
    },
    ...(opts.effects ? { effects: opts.effects } : {}),
  };
  return { script, renders };
}

/** Animator whose phases finish only when the test resolves them; records halts and rests. */
function fakeAnimator() {
  const started: { el: SVGGElement; phase: Phase; reduced: boolean; resolve: () => void }[] = [];
  const halted: SVGGElement[] = [];
  const rests: { el: SVGGElement; ms: number; reduced?: boolean }[] = [];
  const animator: Animator = {
    play(el, phase, reduced) {
      let resolve!: () => void;
      const done = new Promise<void>((r) => (resolve = r));
      started.push({ el, phase, reduced, resolve });
      return done;
    },
    halt(el) {
      halted.push(el);
    },
    rest(el, ms, reduced) {
      rests.push(reduced ? { el, ms, reduced } : { el, ms });
      return Promise.resolve();
    },
  };
  return { animator, started, halted, rests, resolveAll: () => started.forEach((s) => s.resolve()) };
}

function setup(scriptOpts?: Parameters<typeof counterScript>[0], reduced = false) {
  const svg = document.createElementNS(NS, "svg") as SVGSVGElement;
  document.body.appendChild(svg);
  const { script, renders } = counterScript(scriptOpts);
  const fa = fakeAnimator();
  const scene = createScene(svg, script, { animator: fa.animator, reducedMotion: () => reduced });
  const events: (number | string)[] = [];
  scene.onPhase((phase, s) => events.push(phase ? s : `settled ${s}`));
  /** Resolve every started animation and advance the clock until the plan has played out. */
  const drive = async (ms = 1000) => {
    for (let t = 0; t < ms; t += 50) {
      fa.resolveAll();
      await vi.advanceTimersByTimeAsync(50);
    }
    fa.resolveAll();
    await vi.advanceTimersByTimeAsync(0);
  };
  return { svg, scene, renders, events, fa, drive };
}

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

test("build receives a <g> inside the svg and every actor is tagged with its id", () => {
  const { svg } = setup();
  const root = svg.querySelector(":scope > g.scene-actors");
  expect(root).not.toBeNull();
  expect(root!.children[0].getAttribute("data-actor")).toBe("pod1");
});

test("build receives the labels passed to createScene, and an empty map by default", () => {
  const seen: Record<string, string>[] = [];
  vi.stubGlobal("reportError", () => {}); // the default {} has no "title"; reporting is covered below
  const script: SceneScript<number> = {
    labelKeys: ["title"],
    build(_root, labels) {
      seen.push(labels);
      return new Map();
    },
    render() {},
    plan: () => [],
    view: () => ({}),
    reduce: (s) => s,
  };
  const svg = () => document.body.appendChild(document.createElementNS(NS, "svg")) as SVGSVGElement;
  createScene(svg(), script, { labels: { title: "Deployment web" } });
  createScene(svg(), script);
  expect(seen).toEqual([{ title: "Deployment web" }, {}]);
});

test("a declared label key with no label is reported, and the scene still builds", () => {
  const reported: unknown[] = [];
  vi.stubGlobal("reportError", (e: unknown) => reported.push(e));
  const script: SceneScript<number> = {
    labelKeys: ["title", "sub"],
    build: () => new Map(),
    render() {},
    plan: () => [],
    view: () => ({}),
    reduce: (s) => s,
  };
  const svg = document.body.appendChild(document.createElementNS(NS, "svg")) as SVGSVGElement;
  createScene(svg, script, { labels: { title: "Deployment web", sub: " " } });
  expect(reported).toHaveLength(1);
  expect(String(reported[0])).toContain('scene label "sub" is missing');
  expect(svg.querySelector("g.scene-actors")).not.toBeNull();
});

test("an animated show emits 1, 2, 3 then a settled 3, in order", async () => {
  const { scene, renders, events, drive } = setup();
  const p = scene.show(3, { from: 0, animate: true });
  await drive();
  await expect(p).resolves.toBeUndefined();
  expect(events).toEqual([1, 2, 3, "settled 3"]);
  expect(renders.at(-1)).toBe(3);
});

test("phases start at their `at` and events keep timeline order when animations finish out of order", async () => {
  const { scene, events, fa } = setup();
  const p = scene.show(3, { from: 0 });
  expect(fa.started.map((s) => s.phase.actor)).toEqual(["pod1"]);
  await vi.advanceTimersByTimeAsync(100);
  expect(fa.started.map((s) => s.phase.actor)).toEqual(["pod1", "pod2"]);
  await vi.advanceTimersByTimeAsync(100);
  expect(fa.started.map((s) => s.phase.actor)).toEqual(["pod1", "pod2", "pod3"]);
  fa.started[2].resolve();
  fa.started[1].resolve();
  await vi.advanceTimersByTimeAsync(0);
  expect(events).toEqual([]);
  fa.started[0].resolve();
  await p;
  expect(events).toEqual([1, 2, 3, "settled 3"]);
});

test("Review Focus 1: a second show mid-animation halts the first where it is and plays 4, 5, settled 5", async () => {
  const { svg, scene, renders, events, fa, drive } = setup();
  const p1 = scene.show(3, { from: 0, animate: true });
  const restsBefore = fa.rests.length;
  const haltsBefore = fa.halted.length;
  const p2 = scene.show(5, { from: 3, animate: true });
  // Every actor is halted where it is (values stay) and eases to the new start's resting values over REST_MS.
  const actors = [...svg.querySelectorAll("[data-actor]")];
  expect(fa.halted.slice(haltsBefore)).toEqual(actors);
  expect(fa.rests.slice(restsBefore).map((r) => r.ms)).toEqual(actors.map(() => REST_MS));
  const mark = events.length;
  await drive();
  await expect(p1).resolves.toBeUndefined();
  await expect(p2).resolves.toBeUndefined();
  expect(events.slice(mark)).toEqual([4, 5, "settled 5"]);
  expect(events.at(-1)).toBe("settled 5");
  expect(renders.at(-1)).toBeLessThanOrEqual(5);
  expect(renders.at(-1)).toBe(5);
});

test("an interrupted show never emits after the new call starts, even when its animations finish later", async () => {
  const { scene, renders, events, fa, drive } = setup();
  const p1 = scene.show(3, { from: 0 });
  await vi.advanceTimersByTimeAsync(150);
  fa.started[0].resolve();
  await vi.advanceTimersByTimeAsync(0);
  expect(events).toEqual([1]);
  const pod2 = fa.started[1].el;

  const p2 = scene.show(5, { from: 3 });
  expect(fa.halted).toContain(pod2);
  expect(renders.at(-1)).toBe(3);
  await expect(p1).resolves.toBeUndefined();

  const mark = events.length;
  fa.started[1].resolve();
  await vi.advanceTimersByTimeAsync(0);
  expect(events.slice(mark)).toEqual([]);

  await drive();
  await p2;
  expect(events.slice(mark)).toEqual([4, 5, "settled 5"]);
});

test("an interrupt keeps on-screen values and still emits `(null, from)` before show returns", async () => {
  const { scene, renders, events, fa, drive } = setup();
  scene.show(3, { from: 0 });
  fa.resolveAll();
  await vi.advanceTimersByTimeAsync(0);
  expect(events).toEqual([1]);
  const rendersBefore = renders.length;
  const restsBefore = fa.rests.length;
  const p2 = scene.show(5, { from: 3 });
  expect(events).toEqual([1, "settled 3"]);
  expect(renders.slice(rendersBefore)).toEqual([3]); // one paint, no double paint
  // Nothing snaps: every rest after the interrupt eases (REST_MS); none jumps (0).
  expect(fa.rests.slice(restsBefore).every((r) => r.ms === REST_MS)).toBe(true);
  await drive();
  await p2;
  expect(events).toEqual([1, "settled 3", 4, 5, "settled 5"]);
});

test("under reduced motion the rests after an interrupt are reduced ones (place and scale snap, opacity eases)", async () => {
  const { scene, fa, drive } = setup(undefined, true);
  scene.show(3, { from: 0 });
  fa.resolveAll();
  await vi.advanceTimersByTimeAsync(0);
  const restsBefore = fa.rests.length;
  const p2 = scene.show(5, { from: 3 });
  const after = fa.rests.slice(restsBefore);
  expect(after.length).toBeGreaterThan(0);
  expect(after.every((r) => r.ms === REST_MS && r.reduced === true)).toBe(true);
  await drive();
  await p2;
});

test("a show without a run in progress does not emit a start event", async () => {
  const { scene, events, drive } = setup();
  const p = scene.show(2, { from: 0 });
  expect(events).toEqual([]);
  await drive();
  await p;
  expect(events).toEqual([1, 2, "settled 2"]);
});

test("a listener that calls show during a phase event stops the stale event reaching later listeners", async () => {
  const svg = document.createElementNS(NS, "svg") as SVGSVGElement;
  const { script, renders } = counterScript();
  const fa = fakeAnimator();
  const scene = createScene(svg, script, { animator: fa.animator, reducedMotion: () => false });
  let jumped = false;
  scene.onPhase((ph, s) => {
    if (ph && s === 1 && !jumped) {
      jumped = true;
      void scene.show(9, { animate: false });
    }
  });
  const seen: (number | string)[] = [];
  scene.onPhase((ph, s) => seen.push(ph ? s : `settled ${s}`));
  const p = scene.show(3, { from: 0 });
  for (let i = 0; i < 10; i++) {
    fa.resolveAll();
    await vi.advanceTimersByTimeAsync(100);
  }
  await p;
  expect(seen).toEqual(["settled 9"]);
  expect(renders.at(-1)).toBe(9);
});

test("a listener that calls show during a settled event stops the stale event reaching later listeners", async () => {
  const svg = document.createElementNS(NS, "svg") as SVGSVGElement;
  const { script, renders } = counterScript();
  const scene = createScene(svg, script, { animator: fakeAnimator().animator, reducedMotion: () => false });
  scene.onPhase((ph, s) => {
    if (!ph && s === 2) void scene.show(8, { animate: false });
  });
  const seen: (number | string)[] = [];
  scene.onPhase((ph, s) => seen.push(ph ? s : `settled ${s}`));
  await scene.show(2, { animate: false });
  expect(seen).toEqual(["settled 8"]);
  expect(renders.at(-1)).toBe(8);
});

test("a plan longer than MAX_STEP_MS is reported, not thrown, and still plays", async () => {
  const report = vi.fn();
  vi.stubGlobal("reportError", report);
  const { scene, events, drive } = setup();
  // plan(0, 90): phases at 0..8900ms, each 100ms, so the step ends at 9000ms.
  const p = scene.show(90, { from: 0 });
  expect(report).toHaveBeenCalledTimes(1);
  expect(report.mock.calls[0][0]).toBeInstanceOf(RangeError);
  expect(String(report.mock.calls[0][0].message)).toContain(String(MAX_STEP_MS));
  await drive(10000);
  await expect(p).resolves.toBeUndefined();
  expect(events).toHaveLength(91);
  expect(events.at(-1)).toBe("settled 90");

  report.mockClear();
  const q = scene.show(92, { from: 90 });
  await drive();
  await q;
  expect(report).not.toHaveBeenCalled();
});

test("Next pressed five times in a second ends on the last requested step", async () => {
  const { scene, renders, events, fa } = setup();
  const ps: Promise<void>[] = [];
  for (let i = 0; i < 5; i++) {
    ps.push(scene.show(i + 1, { from: i, animate: true }));
    await vi.advanceTimersByTimeAsync(i % 2 ? 50 : 0);
    if (i === 2) fa.resolveAll();
  }
  const mark = events.length;
  fa.resolveAll();
  await vi.advanceTimersByTimeAsync(1000);
  await Promise.all(ps);
  expect(events.slice(mark)).toEqual([5, "settled 5"]);
  expect(renders.at(-1)).toBe(5);
  // No orphan motion: every actor started along the way was halted by a later show.
  for (const s of fa.started) expect(fa.halted).toContain(s.el);
});

test("show without animation renders the target and emits exactly one settled event", async () => {
  const { scene, renders, events, fa } = setup();
  await scene.show(7, { animate: false });
  expect(renders).toEqual([7]);
  expect(events).toEqual(["settled 7"]);
  expect(fa.started).toEqual([]);

  await scene.show(2);
  expect(renders.at(-1)).toBe(2);
  expect(events).toEqual(["settled 7", "settled 2"]);
});

test("a jump while a step plays halts it, renders the jump target, snaps to rest and emits one settled event", async () => {
  const { svg, scene, renders, events, fa, drive } = setup();
  const p1 = scene.show(3, { from: 0 });
  const mark = events.length;
  const restsBefore = fa.rests.length;
  await scene.show(9, { from: 3, animate: false });
  await expect(p1).resolves.toBeUndefined();
  expect(fa.halted).toContain(fa.started[0].el);
  const actors = [...svg.querySelectorAll("[data-actor]")];
  expect(fa.rests.slice(restsBefore)).toEqual(actors.map((el) => ({ el, ms: 0 })));
  expect(renders).toEqual([0, 9]);
  await drive();
  expect(events.slice(mark)).toEqual(["settled 9"]);
  expect(renders.at(-1)).toBe(9);
});

test("destroy cancels timers, halts every actor and makes later shows resolve immediately", async () => {
  const { scene, renders, events, fa, drive } = setup();
  const p1 = scene.show(4, { from: 0 });
  await vi.advanceTimersByTimeAsync(150);
  const running = fa.started.map((s) => s.el);
  expect(running).toHaveLength(2);
  const mark = events.length;
  scene.destroy();
  expect(vi.getTimerCount()).toBe(0);
  for (const el of running) expect(fa.halted).toContain(el);
  await expect(p1).resolves.toBeUndefined();

  await drive();
  expect(events.slice(mark)).toEqual([]);

  const rendersBefore = renders.length;
  const startedBefore = fa.started.length;
  await expect(scene.show(6, { from: 4 })).resolves.toBeUndefined();
  await expect(scene.show(2, { animate: false })).resolves.toBeUndefined();
  expect(renders.length).toBe(rendersBefore);
  expect(fa.started.length).toBe(startedBefore);
  expect(events.slice(mark)).toEqual([]);
  expect(() => scene.destroy()).not.toThrow();
});

test("a phase whose actor is missing is skipped but still reduced", async () => {
  const { scene, events, fa, drive } = setup({ ghost: 2 });
  const p = scene.show(3, { from: 0 });
  await drive();
  await p;
  expect(fa.started.map((s) => s.phase.actor)).toEqual(["pod1", "pod3"]);
  expect(events).toEqual([1, 2, 3, "settled 3"]);
});

test("an animator that cannot animate (play returns null) still steps the clock by `at`", async () => {
  const svg = document.createElementNS(NS, "svg") as SVGSVGElement;
  const { script, renders } = counterScript();
  const scene = createScene(svg, script, {
    animator: { play: () => null, halt: () => {}, rest: () => Promise.resolve() },
    reducedMotion: () => false,
  });
  const events: (number | string)[] = [];
  scene.onPhase((ph, s) => events.push(ph ? s : `settled ${s}`));
  const p = scene.show(3, { from: 0 });
  await vi.advanceTimersByTimeAsync(0);
  expect(events).toEqual([1]);
  await vi.advanceTimersByTimeAsync(200);
  await p;
  expect(events).toEqual([1, 2, 3, "settled 3"]);
  expect(renders.at(-1)).toBe(3);
});

test("reducedMotion option is passed to the animator", async () => {
  const { scene, fa, drive } = setup(undefined, true);
  const p = scene.show(2, { from: 0 });
  await drive();
  await p;
  expect(fa.started.map((s) => s.reduced)).toEqual([true, true]);
});

/**
 * A three-phase plan stretched to 6000ms (Roll back runs about 7.6s of `at` and duration), played by an animator that
 * runs each phase for REDUCED_MS under reduced motion and for its own duration otherwise; records when each phase
 * starts and each event fires.
 */
function longPlan(reduced: boolean) {
  const svg = document.createElementNS(NS, "svg") as SVGSVGElement;
  document.body.appendChild(svg);
  const ats = [0, 2400, 6000];
  const script: SceneScript<number> = {
    labelKeys: [],
    build(root) {
      const m = new Map<string, SVGGElement>();
      for (const i of [1, 2, 3]) m.set(`pod${i}`, root.appendChild(document.createElementNS(NS, "g")) as SVGGElement);
      return m;
    },
    render() {},
    plan: () => ats.map((at, i) => ({ at, actor: `pod${i + 1}`, action: "enter", duration: 900 })),
    view: () => ({}),
    reduce: (s) => s + 1,
  };
  const t0 = Date.now();
  const starts: number[] = [];
  const animator: Animator = {
    play(_el, phase, r) {
      starts.push(Date.now() - t0);
      return new Promise<void>((res) => setTimeout(res, r ? REDUCED_MS : phase.duration));
    },
    halt() {},
    rest: () => Promise.resolve(),
  };
  const scene = createScene(svg, script, { animator, reducedMotion: () => reduced });
  const events: { at: number; e: number | string }[] = [];
  scene.onPhase((ph, s) => events.push({ at: Date.now() - t0, e: ph ? s : `settled ${s}` }));
  return { scene, starts, events };
}

test("reduced motion compresses a long step to REDUCED_STEP_MS, keeping its phases' order and spacing", async () => {
  expect(REDUCED_STEP_MS).toBe(1200);
  const { scene, starts, events } = longPlan(true);
  let done = false;
  void scene.show(3, { from: 0 }).then(() => (done = true));
  await vi.advanceTimersByTimeAsync(REDUCED_STEP_MS);
  expect(done).toBe(true);
  expect(events.map((x) => x.e)).toEqual([1, 2, 3, "settled 3"]);
  expect(events.at(-1)!.at).toBeLessThanOrEqual(REDUCED_STEP_MS);
  // Every `at` scaled by the same factor, (1200 - 150) / 6000: the last phase starts so that it ends at 1200ms.
  const k = (REDUCED_STEP_MS - REDUCED_MS) / 6000;
  expect(starts).toEqual([0, 2400 * k, 6000 * k].map(Math.round));
  expect(events.at(-1)!.at).toBeGreaterThanOrEqual(REDUCED_STEP_MS - 1);
});

test("reduced motion leaves a step that already fits in REDUCED_STEP_MS on its own clock", async () => {
  const { scene, fa, drive } = setup(undefined, true);
  const t0 = Date.now();
  const starts: number[] = [];
  const play = fa.animator.play;
  fa.animator.play = (el, phase, r) => (starts.push(Date.now() - t0), play(el, phase, r));
  const p = scene.show(3, { from: 0 });
  await drive();
  await p;
  expect(starts).toEqual([0, 100, 200]);
});

test("without reduced motion a long step keeps its own clock", async () => {
  const { scene, starts, events } = longPlan(false);
  void scene.show(3, { from: 0 });
  await vi.advanceTimersByTimeAsync(7000);
  expect(starts).toEqual([0, 2400, 6000]);
  expect(events.at(-1)).toEqual({ at: 6900, e: "settled 3" });
});

test("default reduced motion reads prefers-reduced-motion at every show and survives a missing matchMedia", async () => {
  const svg = document.createElementNS(NS, "svg") as SVGSVGElement;
  const { script } = counterScript();
  const fa = fakeAnimator();
  const scene = createScene(svg, script, { animator: fa.animator });
  vi.stubGlobal("matchMedia", undefined);
  let p = scene.show(1, { from: 0 });
  fa.resolveAll();
  await p;

  let reduce = true;
  const mm = vi.fn((q: string) => ({ matches: q === "(prefers-reduced-motion: reduce)" && reduce }));
  vi.stubGlobal("matchMedia", mm);
  p = scene.show(2, { from: 1 });
  fa.resolveAll();
  await p;
  reduce = false;
  p = scene.show(3, { from: 2 });
  fa.resolveAll();
  await p;
  expect(fa.started.map((s) => s.reduced)).toEqual([false, true, false]);
  expect(mm).toHaveBeenCalledWith("(prefers-reduced-motion: reduce)");
});

test("onPhase returns an unsubscribe function", async () => {
  const { scene, events } = setup();
  const other: unknown[] = [];
  const off = scene.onPhase((ph) => other.push(ph));
  off();
  await scene.show(1, { animate: false });
  expect(events).toEqual(["settled 1"]);
  expect(other).toEqual([]);
});

test("a render error never rejects show: it is reported and the clock keeps running", async () => {
  const report = vi.fn();
  vi.stubGlobal("reportError", report);
  const { scene, events, drive } = setup({ throwOnRender: 4 });
  await expect(scene.show(4, { animate: false })).resolves.toBeUndefined();
  expect(report).toHaveBeenCalledTimes(1);
  expect(events).toEqual(["settled 4"]);
  const p = scene.show(5, { from: 3 });
  await drive();
  await expect(p).resolves.toBeUndefined();
  expect(events).toEqual(["settled 4", 4, 5, "settled 5"]);
});

test("a plan error never rejects show: it is reported and the scene jumps to the target", async () => {
  const report = vi.fn();
  vi.stubGlobal("reportError", report);
  const { scene, renders, events } = setup({ throwOnPlan: true });
  await expect(scene.show(3, { from: 0 })).resolves.toBeUndefined();
  expect(report).toHaveBeenCalledTimes(1);
  expect(renders.at(-1)).toBe(3);
  expect(events).toEqual(["settled 3"]);
});

test("after a phase, an actor that owes no more phases snaps to rest; one still owed a phase is left alone", async () => {
  const { svg, scene, fa } = setup();
  const actor = (i: number) => svg.querySelector(`[data-actor="pod${i}"]`)!;
  void scene.show(3, { from: 0 });
  const mark = fa.rests.length;
  fa.started[0]!.resolve();
  await vi.advanceTimersByTimeAsync(0);
  const after = fa.rests.slice(mark);
  expect(after).toContainEqual({ el: actor(1), ms: 0 });
  expect(after.some((r) => r.el === actor(2) || r.el === actor(3))).toBe(false);
});

test("the handle exposes the scene's loop: the animator's own, else one of the scene's", () => {
  const svg = document.createElementNS(NS, "svg") as SVGSVGElement;
  const { script } = counterScript();
  const animator = createTweenAnimator(createLoop());
  expect(createScene(svg, script, { animator }).loop).toBe(animator.loop);
  expect(createScene(svg, script, { animator: fakeAnimator().animator }).loop).toBeDefined();
  expect(createScene(svg, script).loop).toBeDefined();
});

/** A real tween animator on a hand-driven frame clock (setTimeout stays on vitest's fake timers). */
function tweenSetup(
  bbox?: (el: Element) => { x: number; y: number; width: number; height: number },
  scriptOpts?: Parameters<typeof counterScript>[0],
) {
  let t = 0;
  const frames: FrameRequestCallback[] = [];
  const loop = createLoop({ now: () => t, frame: (cb) => frames.push(cb), cancel: () => {} });
  const svg = document.createElementNS(NS, "svg") as SVGSVGElement;
  document.body.appendChild(svg);
  const { script } = counterScript(scriptOpts);
  const reads: Element[] = [];
  const build = script.build;
  script.build = (root, labels) => {
    const m = build(root, labels);
    if (bbox) {
      for (const g of m.values()) {
        (g as unknown as { getBBox: () => unknown }).getBBox = () => (reads.push(g), bbox(g));
      }
    }
    return m;
  };
  script.render = (actors, s) => {
    for (const [id, el] of actors) setOpacity(el, Number(id.slice(3)) <= s ? 1 : 0);
  };
  const scene = createScene(svg, script, { animator: createTweenAnimator(loop), reducedMotion: () => false });
  const pod = (i: number) => svg.querySelector<SVGGElement>(`[data-actor="pod${i}"]`)!;
  /** Runs frames (and timers) for `ms`, 16ms apart. */
  const advance = async (ms: number) => {
    const end = t + ms;
    while (t < end) {
      const dt = Math.min(16, end - t);
      t += dt;
      await vi.advanceTimersByTimeAsync(dt);
      for (const cb of frames.splice(0)) cb(t);
    }
  };
  return { scene, loop, pod, advance, reads };
}

test("with the tween loop, Next mid-step carries every actor on from where it is: no jump, then an ease to rest", async () => {
  const { scene, loop, pod, advance } = tweenSetup();
  await scene.show(0, { animate: false });
  void scene.show(3, { from: 0 });
  await advance(32); // pod1 is part-way through the drop of its 100ms enter
  const mid = loop.props(pod(1));
  expect(mid.z).toBeGreaterThan(0.1);
  expect(mid.z).toBeLessThan(1);
  void scene.show(5, { from: 3 });
  expect(loop.props(pod(1))).toEqual(mid);
  await advance(16);
  const next = loop.props(pod(1));
  expect(Math.abs(next.o - mid.o)).toBeLessThan(0.15);
  expect(Math.abs(next.z - mid.z)).toBeLessThan(0.2);
  await advance(REST_MS);
  expect(loop.props(pod(1))).toEqual(REST);
  await advance(1000);
  expect(loop.props(pod(5))).toEqual(REST);
  expect(loop.props(pod(6)).o).toBe(0);
  expect(loop.idle()).toBe(true);
});

test("with the tween loop, a jump mid-step snaps every actor to the target's resting values", async () => {
  const { scene, loop, pod, advance } = tweenSetup();
  await scene.show(0, { animate: false });
  void scene.show(3, { from: 0 });
  await advance(40);
  await scene.show(1, { animate: false });
  expect(loop.props(pod(1))).toEqual(REST);
  expect(loop.props(pod(2)).o).toBe(0);
  expect(pod(2).getAttribute("opacity")).toBe("0");
  expect(loop.idle()).toBe(true);
});

test("pivots are measured once at createScene (the base centre), never per frame", async () => {
  const { scene, loop, pod, advance, reads } = tweenSetup(() => ({ x: 10, y: 20, width: 30, height: 40 }));
  expect(reads).toHaveLength(10);
  loop.snap(pod(1), { sx: 2 });
  expect(pod(1).getAttribute("transform")).toBe("translate(0 0) translate(25 60) scale(2 1) translate(-25 -60)");
  await scene.show(0, { animate: false });
  void scene.show(3, { from: 0 });
  await advance(1000);
  expect(reads).toHaveLength(10);
});

test("a pivot that measures empty at createScene (a hidden svg) is measured once, on that actor's first phase", async () => {
  let shown = false;
  const { scene, loop, pod, advance, reads } = tweenSetup(() => (shown ? { x: 0, y: 0, width: 10, height: 10 } : { x: 0, y: 0, width: 0, height: 0 }));
  expect(reads).toHaveLength(10);
  shown = true;
  await scene.show(0, { animate: false });
  void scene.show(1, { from: 0 });
  expect(reads).toHaveLength(11);
  await advance(1000);
  void scene.show(2, { from: 1 });
  await advance(1000);
  expect(reads.filter((el) => el === pod(1))).toHaveLength(2);
  loop.snap(pod(1), { s: 2 });
  expect(pod(1).getAttribute("transform")).toBe("translate(0 0) translate(5 10) scale(2 2) translate(-5 -10)");
});

/**
 * One actor `a`, shown from state 1. 0 -> 1 shows it; 1 -> 2 plays `second` on it at 0, so after Next pressed during
 * the show the phase starts while `a` is still easing to rest.
 */
function oneActor(second: "pulse" | "dim" | "hop" | "shake" | "terminate") {
  let t = 0;
  const frames: FrameRequestCallback[] = [];
  const loop = createLoop({ now: () => t, frame: (cb) => frames.push(cb), cancel: () => {} });
  const svg = document.createElementNS(NS, "svg") as SVGSVGElement;
  document.body.appendChild(svg);
  const after = { pulse: 1, dim: 0.4, hop: 1, shake: 1, terminate: 0.55 }[second];
  const script: SceneScript<number> = {
    labelKeys: [],
    build(root) {
      const g = document.createElementNS(NS, "g") as SVGGElement;
      root.appendChild(g);
      return new Map([["a", g]]);
    },
    render(actors, s) {
      setOpacity(actors.get("a")!, s >= 2 ? after : s >= 1 ? 1 : 0);
    },
    plan(from, to) {
      if (from === 0 && to === 1) return [{ at: 0, actor: "a", action: "show", duration: 560 }];
      if (from === 1 && to === 2) return [{ at: 0, actor: "a", action: second, duration: 560 }];
      return [];
    },
    view: () => ({}),
    reduce: (s) => s + 1,
  };
  const scene = createScene(svg, script, { animator: createTweenAnimator(loop), reducedMotion: () => false });
  const a = svg.querySelector<SVGGElement>("[data-actor]")!;
  const tick = async () => {
    t += 16;
    await vi.advanceTimersByTimeAsync(16);
    for (const cb of frames.splice(0)) cb(t);
  };
  return { scene, loop, a, tick };
}

test.each(["pulse", "dim", "hop", "shake", "terminate"] as const)(
  "Next during a show, then a %s on the same actor at 0: the phase carries the actor to rest, nothing freezes or snaps",
  async (second) => {
    const { scene, loop, a, tick } = oneActor(second);
    await scene.show(0, { animate: false });
    void scene.show(1, { from: 0 });
    for (let i = 0; i < 6; i++) await tick(); // 96ms into the show: half transparent, still below its place
    const start = loop.props(a);
    expect(start.o).toBeLessThan(0.9);
    expect(start.z).toBeLessThan(-0.01);
    void scene.show(2, { from: 1 });
    let prev = start;
    let worstO = 0;
    let worstZ = 0;
    for (let i = 0; i < 60; i++) {
      await tick();
      const p = loop.props(a);
      worstO = Math.max(worstO, Math.abs(p.o - prev.o));
      worstZ = Math.max(worstZ, Math.abs(p.z - prev.z));
      prev = p;
    }
    expect(worstO, `${second}: worst opacity step`).toBeLessThanOrEqual(0.15);
    // 0.05 tile is 2px at scale 1; a hop's own arc moves about 0.05 tile per frame at its fastest.
    expect(worstZ, `${second}: worst z step`).toBeLessThanOrEqual(0.06);
    expect(loop.props(a)).toMatchObject({ o: { pulse: 1, dim: 0.4, hop: 1, shake: 1, terminate: 0.55 }[second], z: 0, x: 0 });
  },
);

test("destroy ends the scene's own loop: nothing it ran keeps going", async () => {
  const svg = document.createElementNS(NS, "svg") as SVGSVGElement;
  const { script } = counterScript();
  const scene = createScene(svg, script);
  const effect = document.createElementNS(NS, "circle") as unknown as SVGGraphicsElement;
  let ended = false;
  void scene.loop.run(effect, [{ to: { x: 1 }, ms: 10_000 }]).then(() => (ended = true));
  expect(scene.loop.idle()).toBe(false);
  scene.destroy();
  await Promise.resolve();
  expect(ended).toBe(true);
  expect(scene.loop.idle()).toBe(true);
  // A loop the caller passed in (with its animator) stays the caller's.
  const own = createTweenAnimator(createLoop());
  const other = createScene(document.createElementNS(NS, "svg") as SVGSVGElement, counterScript().script, { animator: own });
  void own.loop.run(effect, [{ to: { x: 1 }, ms: 10_000 }]);
  other.destroy();
  expect(own.loop.idle()).toBe(false);
  own.loop.destroy();
});

test("with the tween loop, a play from a step the scene never showed eases there instead of snapping", async () => {
  const { scene, loop, pod, advance } = tweenSetup();
  await scene.show(0, { animate: false });
  // The page plays 2 -> 3 while the scene still shows 0 (Next pressed twice before the first play began).
  void scene.show(3, { from: 2 });
  expect(loop.props(pod(1)).o).toBe(0);
  await advance(16);
  expect(loop.props(pod(1)).o).toBeGreaterThan(0);
  expect(loop.props(pod(1)).o).toBeLessThan(0.15);
  await advance(REST_MS);
  expect(loop.props(pod(1))).toEqual(REST);
  expect(loop.props(pod(2))).toEqual(REST);
});

test("a play that ends before the interrupt's rest tweens settles after them", async () => {
  const { scene, loop, pod, advance } = tweenSetup(undefined, { duration: 60 });
  await scene.show(0, { animate: false });
  void scene.show(3, { from: 0 });
  await advance(32); // pod1 part-way through its entrance; pod2 and pod3 not yet shown
  let settled = false;
  // 3 -> 4 is one 60ms phase on pod4: its timeline ends well inside REST_MS.
  void scene.show(4, { from: 3 }).then(() => (settled = true));
  await advance(REST_MS - 4);
  await vi.advanceTimersByTimeAsync(0);
  expect(settled).toBe(false);
  await advance(64);
  await vi.advanceTimersByTimeAsync(0);
  expect(settled).toBe(true);
  for (const i of [1, 2, 3, 4]) expect(loop.props(pod(i))).toEqual(REST);
  expect(loop.idle()).toBe(true);
});

for (const how of ["a jump", "a played step", "destroy"] as const) {
  test(`${how} arriving while a play waits on its rests resolves the waiting show`, async () => {
    const { scene, advance } = tweenSetup(undefined, { duration: 60 });
    await scene.show(0, { animate: false });
    void scene.show(3, { from: 0 });
    await advance(32); // pod1 part-way through its entrance
    let settled = false;
    void scene.show(4, { from: 3 }).then(() => (settled = true));
    await advance(REST_MS - 60); // pod4's phase has ended; the interrupt's rests still run
    await vi.advanceTimersByTimeAsync(0);
    expect(settled).toBe(false);
    if (how === "a jump") void scene.show(2, { animate: false });
    else if (how === "a played step") void scene.show(5, { from: 4 });
    else scene.destroy();
    await vi.advanceTimersByTimeAsync(0);
    expect(settled).toBe(true);
  });
}

test("an actor already at rest when a play starts is not held easing", async () => {
  let t = 0;
  const frames: FrameRequestCallback[] = [];
  const loop = createLoop({ now: () => t, frame: (cb) => frames.push(cb), cancel: () => {} });
  const svg = document.body.appendChild(document.createElementNS(NS, "svg")) as SVGSVGElement;
  const script: SceneScript<number> = {
    labelKeys: [],
    build(root) {
      const m = new Map<string, SVGGElement>();
      for (const id of ["a", "b"]) m.set(id, root.appendChild(document.createElementNS(NS, "g")) as SVGGElement);
      return m;
    },
    // b never plays a phase, but render moves it once the step's phase has run.
    render(actors, s) {
      setOpacity(actors.get("a")!, 1);
      setOpacity(actors.get("b")!, 1);
      place(actors.get("b")!, { x: s >= 1 ? 1 : 0, y: 0, z: 0 });
    },
    plan: (from, to) => (from === 0 && to === 1 ? [{ at: 0, actor: "a", action: "pulse", duration: 100 }] : []),
    view: () => ({}),
    reduce: (s) => s + 1,
  };
  const scene = createScene(svg, script, { animator: createTweenAnimator(loop), reducedMotion: () => false });
  const b = svg.querySelector<SVGGElement>('[data-actor="b"]')!;
  await scene.show(0, { animate: false });
  const afterPhase: { x: number; idle: boolean }[] = [];
  scene.onPhase((phase) => {
    if (phase) afterPhase.push({ x: loop.props(b).x, idle: loop.idle() });
  });
  void scene.show(1, { from: 0 });
  for (let i = 0; i < 10; i++) {
    t += 16;
    await vi.advanceTimersByTimeAsync(16);
    for (const cb of frames.splice(0)) cb(t);
  }
  await vi.advanceTimersByTimeAsync(0);
  // b was at rest when the play began, so it rests on the new place at once: nothing eases it there.
  expect(afterPhase).toEqual([{ x: 1, idle: true }]);
});

test("dev: an actor with an empty box reports its pivot", async () => {
  const reported = vi.fn();
  vi.stubGlobal("reportError", reported);
  const { scene, loop, pod, advance } = tweenSetup(() => ({ x: 0, y: 0, width: 0, height: 0 }));
  await scene.show(0, { animate: false });
  expect(reported).not.toHaveBeenCalled();
  void scene.show(1, { from: 0 });
  expect(reported).toHaveBeenCalledTimes(1);
  expect(String(reported.mock.calls[0]![0])).toContain('"pod1"');
  await advance(1000);
  void scene.show(1, { from: 0 }); // pod1's next phase does not report again
  await advance(1000);
  expect(reported).toHaveBeenCalledTimes(1);
  loop.snap(pod(1), { s: 2 });
  expect(pod(1).getAttribute("transform")).toBe("translate(0 0) translate(0 0) scale(2 2) translate(0 0)");
});

test("effects cannot destroy or pause the scene's loop", async () => {
  const reported = vi.fn();
  vi.stubGlobal("reportError", reported);
  const { scene, loop, pod, advance } = tweenSetup(undefined, {
    effects(fx, phase) {
      if (phase === null) {
        fx.loop.destroy();
        fx.loop.setPaused(true);
      }
    },
  });
  await scene.show(0, { animate: false });
  expect(reported).toHaveBeenCalledTimes(2);
  expect(String(reported.mock.calls[0]![0])).toContain("effects may not destroy the scene's loop");
  expect(String(reported.mock.calls[1]![0])).toContain("effects may not pause the scene's loop");
  void scene.show(1, { from: 0 });
  await advance(32);
  // The step still animates: pod1 is part-way through its entrance's drop.
  expect(loop.props(pod(1)).z).toBeGreaterThan(0.1);
  expect(loop.props(pod(1)).z).toBeLessThan(1);
  await advance(1000);
  expect(loop.props(pod(1))).toEqual(REST);
});

describe("effects", () => {
  /** The counter scene with an effects hook that records its calls and starts a long run on a node of its own. */
  function withEffects(reduced = false, o: { ownLoop?: boolean } = {}) {
    const svg = document.createElementNS(NS, "svg") as SVGSVGElement;
    document.body.appendChild(svg);
    const { script } = counterScript();
    const calls: { phase: Phase | null; state: number; reduced: boolean }[] = [];
    const runs: Promise<void>[] = [];
    let fx!: SceneEffects;
    const glow = document.createElementNS(NS, "circle") as SVGCircleElement;
    script.effects = (f, phase, state) => {
      fx = f;
      calls.push({ phase, state, reduced: f.reduced() });
      if (phase?.actor === "pod1") {
        f.root.appendChild(glow);
        f.loop.add(glow, [0, 0]);
        runs.push(f.loop.run(glow, [{ to: { o: 0 }, ms: 60_000 }]));
      }
    };
    const loop = createLoop();
    const scene = createScene(svg, script, {
      reducedMotion: () => reduced,
      ...(o.ownLoop === false ? { animator: createTweenAnimator(loop) } : {}),
    });
    return { svg, scene, calls, runs, glow, loop, fx: () => fx };
  }

  test("the hook gets the scene's loop, actors root and reduced reading with every phase and settled event", async () => {
    const { svg, scene, calls, fx } = withEffects(true);
    const p = scene.show(2, { from: 0 });
    await vi.advanceTimersByTimeAsync(2000);
    await p;
    expect(calls.map((c) => [c.phase?.actor ?? null, c.state])).toEqual([
      ["pod1", 1],
      ["pod2", 2],
      [null, 2],
    ]);
    expect(calls.every((c) => c.reduced)).toBe(true);
    expect(fx().loop).toBeDefined();
    expect(fx().root).toBe(svg.querySelector(":scope > .scene-actors"));
  });

  test("a jump stops every effect the hook started (its runs resolve at once); a played step does not", async () => {
    const { scene, runs } = withEffects();
    let ended = false;
    const p = scene.show(1, { from: 0 });
    await vi.advanceTimersByTimeAsync(2000);
    await p;
    void runs[0]!.then(() => (ended = true));
    // A played step leaves the effect running.
    const q = scene.show(2, { from: 1 });
    await vi.advanceTimersByTimeAsync(2000);
    await q;
    await Promise.resolve();
    expect(ended).toBe(false);
    // A jump ends it at once (synchronously, before the hook hears the jump's settled event).
    scene.show(5, { animate: false });
    await Promise.resolve();
    expect(ended).toBe(true);
  });

  test("a flow and a spot started from the hook end at a jump: the flow is no longer live when the hook hears it", async () => {
    const svg = document.createElementNS(NS, "svg") as SVGSVGElement;
    document.body.appendChild(svg);
    const { script } = counterScript();
    let traffic: ReturnType<typeof flow> | null = null;
    const liveAtSettle: boolean[] = [];
    let spotted: Promise<void> | null = null;
    script.effects = (fx, phase, state) => {
      if (phase?.actor === "pod1") {
        traffic = flow(fx.loop, fx.root, { route: [[0, 0, 0], [3, 0, 0]], every: 200, speed: 2, reduced: fx.reduced });
        spotted = spot(fx.loop, fx.root, { x: 0, y: 0, w: 1, d: 1 }, { ms: 60_000, reduced: fx.reduced });
      }
      if (phase === null) liveAtSettle.push(traffic?.live() ?? false);
      void state;
    };
    const scene = createScene(svg, script, { reducedMotion: () => false });
    const p = scene.show(1, { from: 0 });
    await vi.advanceTimersByTimeAsync(2000);
    await p;
    expect(liveAtSettle).toEqual([true]);
    expect(svg.querySelectorAll(".bead").length).toBeGreaterThan(0);
    let spotEnded = false;
    void spotted!.then(() => (spotEnded = true));
    await scene.show(4, { animate: false });
    expect(liveAtSettle).toEqual([true, false]);
    await vi.advanceTimersByTimeAsync(0);
    expect(spotEnded).toBe(true);
    expect(svg.querySelectorAll(".bead, .spot")).toHaveLength(0);
    scene.destroy();
  });

  test("destroy stops the hook's effects even on a loop the scene does not own", async () => {
    const { scene, runs, loop } = withEffects(false, { ownLoop: false });
    const p = scene.show(1, { from: 0 });
    await vi.advanceTimersByTimeAsync(2000);
    await p;
    let ended = false;
    void runs[0]!.then(() => (ended = true));
    scene.destroy();
    await Promise.resolve();
    expect(ended).toBe(true);
    expect(loop.size()).toBe(10); // the ten actors the caller's loop holds; the effect's node is gone
  });
});

describe("stageCard off-screen and hidden-tab loop pausing", () => {
  test("pauses the scene loop on document.hidden or off-screen [data-stage], resumes on return, and cleans up on signal abort", async () => {
    const { stageCard } = await import("../../src/client/lesson/stage/director");
    const { resource } = await import("../../src/engine/builders");
    const ac = new AbortController();

    const root = document.createElement("div");
    root.setAttribute("data-lesson", "");
    const stage = document.createElement("div");
    stage.setAttribute("data-stage", "");
    const svg = document.createElementNS(NS, "svg") as SVGSVGElement;
    svg.setAttribute("data-scene", "");
    svg.setAttribute("viewBox", "0 0 400 200");
    Object.defineProperty(svg, "clientWidth", { value: 800 });
    Object.defineProperty(svg, "clientHeight", { value: 400 });
    stage.appendChild(svg);
    root.appendChild(stage);
    const alt = document.createElement("p");
    alt.id = "scene-alt";
    root.appendChild(alt);
    const steps = document.createElement("ol");
    steps.setAttribute("data-steps", "");
    const li = document.createElement("li");
    li.setAttribute("data-step-id", "s1");
    steps.appendChild(li);
    root.appendChild(steps);
    document.body.appendChild(root);

    let frames = 0;
    const realRaf = globalThis.requestAnimationFrame;
    vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
      frames++;
      return realRaf(cb);
    });
    vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
    let ioCb: ((es: { isIntersecting: boolean }[]) => void) | null = null;
    let ioDisconnected = false;
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(cb: (es: { isIntersecting: boolean }[]) => void) {
          ioCb = cb;
        }
        observe() {}
        disconnect() {
          ioDisconnected = true;
        }
      },
    );

    let flowHandle: ReturnType<typeof flow> | null = null;
    const script: SceneScript<number> = {
      labelKeys: [],
      build(r) {
        return new Map([["box", resource(r, { kind: "controller", at: { x: 0, y: 0, z: 0 }, size: { w: 2, d: 2, h: 0.5 } })]]);
      },
      render(actors) {
        setOpacity(actors.get("box")!, 1);
      },
      view: () => ({ box: { o: 1 } }),
      plan: () => [],
      reduce: (s) => s,
      effects(fx, phase) {
        if (phase === null && !flowHandle) {
          flowHandle = flow(fx.loop, fx.root, { route: [[0, 0, 0], [3, 0, 0]], every: 200, speed: 2, reduced: fx.reduced });
        }
      },
    };

    const card = stageCard(
      {
        root: root as never,
        def: { id: "t.1", scene: script, steps: [{ id: "s1", state: 0 }] } as never,
        signal: ac.signal,
        reduceMotion: () => false,
      } as never,
      {
        facts: { paint() {} } as never,
        code: { paint() {} } as never,
        captions: { attach() {}, paint() {}, mode() {}, hold() {}, size: () => 0 } as never,
      },
    );

    card.start(1);
    await vi.advanceTimersByTimeAsync(100);
    expect(frames).toBeGreaterThan(0);

    // Off-screen via IntersectionObserver: freezes loop (0 new rAF calls over 2s).
    ioCb!([{ isIntersecting: false }]);
    const pausedFrames = frames;
    await vi.advanceTimersByTimeAsync(2000);
    expect(frames).toBe(pausedFrames);

    // Back in view: resumes rAF.
    ioCb!([{ isIntersecting: true }]);
    await vi.advanceTimersByTimeAsync(200);
    expect(frames).toBeGreaterThan(pausedFrames);

    // Hidden tab via visibilitychange: freezes loop again.
    let hidden = true;
    Object.defineProperty(document, "hidden", { configurable: true, get: () => hidden });
    document.dispatchEvent(new Event("visibilitychange"));
    const hiddenFrames = frames;
    await vi.advanceTimersByTimeAsync(2000);
    expect(frames).toBe(hiddenFrames);

    // Tab visible again: resumes.
    hidden = false;
    document.dispatchEvent(new Event("visibilitychange"));
    await vi.advanceTimersByTimeAsync(200);
    expect(frames).toBeGreaterThan(hiddenFrames);

    // Signal abort disconnects IntersectionObserver.
    ac.abort();
    expect(ioDisconnected).toBe(true);
    card.destroy();
    Reflect.deleteProperty(document, "hidden");
  });
});
