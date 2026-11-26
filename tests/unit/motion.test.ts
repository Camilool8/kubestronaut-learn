// @vitest-environment jsdom
import { ACTION_MS, BEAT_GAP_MS, waapiAnimator } from "../../src/engine/motion";
import { MAX_STEP_MS, type Phase, type PhaseAction } from "../../src/engine/timeline";

const NS = "http://www.w3.org/2000/svg";
const ACTIONS: PhaseAction[] = ["enter", "ready", "terminate", "remove", "pulse", "show", "hide", "dim", "undim", "stamp"];
const ALLOWED = new Set(["offset", "easing", "composite", "transform", "opacity"]);

type Call = { target: Element; keyframes: Keyframe[]; options: KeyframeAnimationOptions; anim: FakeAnim };
type FakeAnim = { finish: ReturnType<typeof vi.fn>; cancel: ReturnType<typeof vi.fn>; finished: Promise<unknown> };

/** jsdom has no Element.animate: give a node a recording stub. */
function stubAnimate(node: Element, calls: Call[]) {
  (node as unknown as { animate: unknown }).animate = (keyframes: Keyframe[], options: KeyframeAnimationOptions) => {
    const anim: FakeAnim = { finish: vi.fn(), cancel: vi.fn(), finished: Promise.resolve() };
    calls.push({ target: node, keyframes, options, anim });
    return anim;
  };
}

function actor(withLight = false) {
  const g = document.createElementNS(NS, "g") as SVGGElement;
  if (withLight) {
    const c = document.createElementNS(NS, "circle");
    c.setAttribute("class", "status-light");
    g.appendChild(c);
  }
  return g;
}

const phase = (action: PhaseAction, duration = 300): Phase => ({ at: 0, actor: "a", action, duration });

test("play returns null where Element.animate is missing (jsdom, old engines)", () => {
  expect(waapiAnimator.play(actor(), phase("enter"), false)).toBeNull();
});

test.each(ACTIONS)("%s animates only transform and opacity, for the phase's duration", (action) => {
  const calls: Call[] = [];
  const g = actor(true);
  stubAnimate(g, calls);
  stubAnimate(g.firstElementChild!, calls);
  const anim = waapiAnimator.play(g, phase(action, 320), false);
  expect(anim).not.toBeNull();
  expect(calls).toHaveLength(1);
  const { keyframes, options } = calls[0];
  expect(keyframes.length).toBeGreaterThanOrEqual(1);
  for (const k of keyframes) for (const key of Object.keys(k)) expect(ALLOWED.has(key)).toBe(true);
  expect(options.duration).toBe(320);
  expect(options.iterations ?? 1).toBe(1);
  expect(options.delay ?? 0).toBe(0);
});

test.each(ACTIONS)("reduced %s is a 150ms opacity change with no transform", (action) => {
  const calls: Call[] = [];
  const g = actor(true);
  stubAnimate(g, calls);
  stubAnimate(g.firstElementChild!, calls);
  waapiAnimator.play(g, phase(action, 400), true);
  const { keyframes, options } = calls[0];
  for (const k of keyframes) {
    expect(k.transform).toBeUndefined();
    expect(k.opacity).toBeDefined();
  }
  expect(options.duration).toBe(150);
  expect(options.delay ?? 0).toBe(0);
});

test("ready pops the status light when the actor has one", () => {
  const calls: Call[] = [];
  const g = actor(true);
  stubAnimate(g, calls);
  stubAnimate(g.firstElementChild!, calls);
  waapiAnimator.play(g, phase("ready"), false);
  expect(calls[0].target).toBe(g.firstElementChild);
});

test("durations follow the motion table", () => {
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
  });
  expect(BEAT_GAP_MS).toBe(120);
});

test("a phase never runs past a step's cap", () => {
  const calls: Call[] = [];
  const g = actor();
  stubAnimate(g, calls);
  waapiAnimator.play(g, phase("enter", 99999), false);
  expect(calls[0].options.duration).toBeLessThanOrEqual(MAX_STEP_MS);
});

/** The keyframes and options a full-motion phase plays on a plain actor (shown, or hidden like a newcomer). */
function played(action: PhaseAction, hidden = true) {
  const calls: Call[] = [];
  const g = actor();
  if (hidden) g.setAttribute("data-hidden", "");
  stubAnimate(g, calls);
  waapiAnimator.play(g, phase(action, ACTION_MS[action]), false);
  return calls[0];
}

/** The offset of the first keyframe at full opacity (keyframes here always carry explicit offsets). */
const fullAt = (keyframes: Keyframe[]) => keyframes.find((k) => k.opacity === 1)?.offset;

const GRAVITY = "cubic-bezier(.55,0,1,.45)";
const SETTLE = "cubic-bezier(.2,.8,.2,1)";

test("enter drops on a gravity ease, lands at 480ms, then squashes and settles over 460ms", () => {
  const { keyframes, options } = played("enter");
  expect(options.easing).toBe("linear");
  const moves = keyframes.filter((k) => k.transform !== undefined);
  const landing = moves.findIndex((k) => /scale\(1\.08,\s*0?\.88\)/.test(String(k.transform)));
  expect(landing).toBeGreaterThan(0);
  expect(moves[landing]!.offset).toBeCloseTo(480 / 940, 6);
  // The drop: 40px on the gravity curve, keeping its shape until it touches down.
  expect(moves[0]!.offset).toBe(0);
  expect(String(moves[0]!.transform)).toContain("translateY(-40px)");
  expect(moves[0]!.easing).toBe(GRAVITY);
  expect(moves.slice(1, landing).map((k) => [k.offset, String(k.transform).replace(/\s+/g, "")])).toEqual([
    [480 / 940, "translateY(0)scale(1,1)"],
  ]);
  // The damped squash: stretch, a smaller squash, rest, each segment on the settle curve.
  expect(moves.slice(landing + 1).map((k) => String(k.transform).replace(/\s+/g, ""))).toEqual([
    "translateY(0)scale(0.97,1.04)",
    "translateY(0)scale(1.01,0.99)",
    "translateY(0)scale(1,1)",
  ]);
  for (const k of moves.slice(landing, -1)) expect(k.easing).toBe(SETTLE);
  expect(moves.at(-1)!.offset).toBe(1);
  // Fully visible within the first 40% of the drop, and still at the end.
  expect(fullAt(keyframes)).toBeLessThanOrEqual((0.4 * 480) / 940 + 1e-9);
  expect(keyframes.filter((k) => k.opacity !== undefined).at(-1)).toMatchObject({ opacity: 1, offset: 1 });
});

test("stamp pops in from 30% with an overshoot, fully visible by 40%", () => {
  const { keyframes } = played("stamp");
  expect(fullAt(keyframes)).toBeLessThanOrEqual(0.4);
  const moves = keyframes.filter((k) => k.transform !== undefined);
  expect(moves[0]).toMatchObject({ offset: 0, transform: "scale(0.3)", easing: "cubic-bezier(.34,1.56,.64,1)" });
  expect(moves.at(-1)).toMatchObject({ offset: 1, transform: "scale(1)" });
});

test("show fades in by 40% and rises 6px into place", () => {
  const { keyframes } = played("show");
  expect(fullAt(keyframes)).toBeLessThanOrEqual(0.4);
  const moves = keyframes.filter((k) => k.transform !== undefined);
  expect(moves[0]).toMatchObject({ offset: 0, transform: "translateY(6px)", easing: "cubic-bezier(.65,0,.35,1)" });
  expect(moves.at(-1)).toMatchObject({ offset: 1, transform: "translateY(0)" });
});

test("show on an actor already in view only brings its opacity up, cubic in-out: it does not jump down to rise", () => {
  const { keyframes, options } = played("show", false);
  for (const k of keyframes) expect(k.transform).toBeUndefined();
  expect(fullAt(keyframes)).toBeLessThanOrEqual(0.4);
  expect(options.easing).toBe("cubic-bezier(.65,0,.35,1)");
});

test.each([
  ["hide", 0],
  ["dim", 0.4],
  ["undim", 1],
  ["terminate", 0.55],
] as const)("%s eases its opacity in and out", (action, opacity) => {
  const { keyframes, options } = played(action, false);
  expect(keyframes.at(-1)!.opacity).toBe(opacity);
  expect(options.easing).toBe("cubic-bezier(.65,0,.35,1)");
});

test("finish jumps every animation of the actor to its end and drops the fill", () => {
  const calls: Call[] = [];
  const g = actor(true);
  stubAnimate(g, calls);
  stubAnimate(g.firstElementChild!, calls);
  waapiAnimator.play(g, phase("enter"), false);
  waapiAnimator.play(g, phase("ready"), false);
  waapiAnimator.finish(g);
  for (const c of calls) {
    expect(c.anim.finish).toHaveBeenCalledTimes(1);
    expect(c.anim.cancel).toHaveBeenCalledTimes(1);
  }
  waapiAnimator.finish(g);
  for (const c of calls) expect(c.anim.cancel).toHaveBeenCalledTimes(1);
  expect(() => waapiAnimator.finish(actor())).not.toThrow();
});
