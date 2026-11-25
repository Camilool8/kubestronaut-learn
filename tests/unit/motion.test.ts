// @vitest-environment jsdom
import { ACTION_MS, waapiAnimator } from "../../src/engine/motion";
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

test("durations stay within 200-450ms and a step's cap", () => {
  for (const a of ACTIONS) {
    expect(ACTION_MS[a]).toBeGreaterThanOrEqual(200);
    expect(ACTION_MS[a]).toBeLessThanOrEqual(450);
  }
  const calls: Call[] = [];
  const g = actor();
  stubAnimate(g, calls);
  waapiAnimator.play(g, phase("enter", 99999), false);
  expect(calls[0].options.duration).toBeLessThanOrEqual(MAX_STEP_MS);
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
