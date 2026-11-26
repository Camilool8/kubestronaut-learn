// @vitest-environment jsdom
import { createScene, type Animator, type SceneScript } from "../../src/engine/scene";
import { REDUCED_MS, REDUCED_STEP_MS } from "../../src/engine/motion";
import { MAX_STEP_MS, type Phase } from "../../src/engine/timeline";

const NS = "http://www.w3.org/2000/svg";

/** Counter scene: plan(a, b) is one "enter" per increment, 100ms apart; reduce adds 1. */
function counterScript(opts: { ghost?: number; throwOnRender?: number; throwOnPlan?: boolean } = {}) {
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
        t.push({ at: (i - a - 1) * 100, actor: i === opts.ghost ? "ghost" : `pod${i}`, action: "enter", duration: 100 });
      }
      return t;
    },
    reduce(s) {
      return s + 1;
    },
  };
  return { script, renders };
}

/** Animator whose animations finish only when the test resolves them. */
function fakeAnimator() {
  const started: { el: SVGGElement; phase: Phase; reduced: boolean; resolve: () => void }[] = [];
  const finished: SVGGElement[] = [];
  const animator: Animator = {
    play(el, phase, reduced) {
      let resolve!: () => void;
      const anim = {} as { finished: Promise<unknown> };
      anim.finished = new Promise((r) => (resolve = () => r(anim)));
      started.push({ el, phase, reduced, resolve });
      return anim as unknown as Animation;
    },
    finish(el) {
      finished.push(el);
    },
  };
  return { animator, started, finished, resolveAll: () => started.forEach((s) => s.resolve()) };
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

test("Review Focus 1: a second show mid-animation finishes the first and plays 4, 5, settled 5", async () => {
  const { scene, renders, events, drive } = setup();
  const p1 = scene.show(3, { from: 0, animate: true });
  const p2 = scene.show(5, { from: 3, animate: true });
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
  expect(fa.finished).toContain(pod2);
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

test("an interrupt that snaps the scene to `from` emits it synchronously, before show returns", async () => {
  const { scene, renders, events, fa, drive } = setup();
  scene.show(3, { from: 0 });
  fa.resolveAll();
  await vi.advanceTimersByTimeAsync(0);
  expect(events).toEqual([1]);
  const rendersBefore = renders.length;
  const p2 = scene.show(5, { from: 3 });
  expect(events).toEqual([1, "settled 3"]);
  expect(renders.slice(rendersBefore)).toEqual([3]); // one paint, no double paint
  await drive();
  await p2;
  expect(events).toEqual([1, "settled 3", 4, 5, "settled 5"]);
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
  // No orphan actors: every animation started along the way was finished (fills dropped).
  for (const s of fa.started) expect(fa.finished).toContain(s.el);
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

test("a jump while a step plays finishes it, renders the jump target and emits one settled event", async () => {
  const { scene, renders, events, fa, drive } = setup();
  const p1 = scene.show(3, { from: 0 });
  const mark = events.length;
  await scene.show(9, { from: 3, animate: false });
  await expect(p1).resolves.toBeUndefined();
  expect(fa.finished).toContain(fa.started[0].el);
  expect(renders).toEqual([0, 9]);
  await drive();
  expect(events.slice(mark)).toEqual(["settled 9"]);
  expect(renders.at(-1)).toBe(9);
});

test("destroy cancels timers, finishes running animations and makes later shows resolve immediately", async () => {
  const { scene, renders, events, fa, drive } = setup();
  const p1 = scene.show(4, { from: 0 });
  await vi.advanceTimersByTimeAsync(150);
  const running = fa.started.map((s) => s.el);
  expect(running).toHaveLength(2);
  const mark = events.length;
  scene.destroy();
  expect(vi.getTimerCount()).toBe(0);
  for (const el of running) expect(fa.finished).toContain(el);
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
  const scene = createScene(svg, script, { animator: { play: () => null, finish: () => {} }, reducedMotion: () => false });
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
    reduce: (s) => s + 1,
  };
  const t0 = Date.now();
  const starts: number[] = [];
  const animator: Animator = {
    play(_el, phase, r) {
      starts.push(Date.now() - t0);
      const anim = {} as { finished: Promise<unknown> };
      anim.finished = new Promise((res) => setTimeout(() => res(anim), r ? REDUCED_MS : phase.duration));
      return anim as unknown as Animation;
    },
    finish() {},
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
