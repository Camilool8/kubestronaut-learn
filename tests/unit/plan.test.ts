/*
 * The default rewind (engine/plan.ts): planDiff plays the difference between two states' views, and directed picks a
 * lesson's forward plan one way and planDiff (or the lesson's own `back`) the other.
 */
import { directed, planDiff } from "../../src/engine/plan";
import type { ActorView } from "../../src/engine/scene";
import type { Phase, Timeline } from "../../src/engine/timeline";

/** A three-actor toy scene: each actor is off, on or dim; `pos` moves actor a. */
type Look = "off" | "on" | "dim";
type Toy = { a: Look; b: Look; c: Look; pos?: number };
const O: Record<Look, number> = { off: 0, on: 1, dim: 0.4 };
const RESULT: Partial<Record<Phase["action"], Look>> = { show: "on", hide: "off", dim: "dim", undim: "on" };

const toy = {
  view(s: Toy): Record<string, ActorView> {
    return {
      a: { o: O[s.a], ...(s.pos ? { at: { x: s.pos, y: 0, z: 0 } } : {}) },
      b: { o: O[s.b] },
      c: { o: O[s.c] },
    };
  },
  reduce(s: Toy, p: Phase): Toy {
    if (p.action === "move") return { ...s, pos: p.to!.x || undefined };
    const next = RESULT[p.action];
    return next ? { ...s, [p.actor]: next } : s;
  },
};
const fold = (from: Toy, plan: Timeline) => plan.reduce((s, p) => toy.reduce(s, p), from);

describe("planDiff", () => {
  const from: Toy = { a: "off", b: "on", c: "on" };
  const to: Toy = { a: "on", b: "dim", c: "off" };

  test("folds onto `to` through the script's reduce", () => {
    expect(fold(from, planDiff(toy, from, to))).toEqual(to);
    expect(fold(to, planDiff(toy, to, from))).toEqual(from);
  });

  test("one phase per actor whose view differs: appear, then change, then disappear, 120ms apart, 420ms each", () => {
    expect(planDiff(toy, from, to)).toEqual([
      { at: 0, actor: "a", action: "show", duration: 420 },
      { at: 120, actor: "b", action: "dim", duration: 420 },
      { at: 240, actor: "c", action: "hide", duration: 420 },
    ]);
    expect(planDiff(toy, from, from)).toEqual([]);
  });

  test("gap and ms are options", () => {
    expect(planDiff(toy, from, to, { gap: 50, ms: 200 }).map((p) => [p.at, p.duration])).toEqual([
      [0, 200],
      [50, 200],
      [100, 200],
    ]);
  });

  test("a change of place is a move to the target's `at`", () => {
    const here: Toy = { a: "on", b: "on", c: "on" };
    const there: Toy = { ...here, pos: 2 };
    expect(planDiff(toy, here, there)).toEqual([{ at: 0, actor: "a", action: "move", duration: 420, to: { x: 2, y: 0, z: 0 } }]);
    expect(fold(here, planDiff(toy, here, there))).toEqual(there);
    expect(fold(there, planDiff(toy, there, here))).toEqual(here);
  });

  test("interleave alternates one appear and one disappear, in turn, and still folds onto `to`", () => {
    const x: Toy = { a: "off", b: "off", c: "on" };
    const y: Toy = { a: "on", b: "on", c: "off" };
    expect(planDiff(toy, x, y).map((p) => `${p.actor} ${p.action}`)).toEqual(["a show", "b show", "c hide"]);
    const mixed = planDiff(toy, x, y, { interleave: true });
    expect(mixed.map((p) => `${p.actor} ${p.action}`)).toEqual(["a show", "c hide", "b show"]);
    expect(mixed.map((p) => p.at)).toEqual([0, 120, 240]);
    expect(fold(x, mixed)).toEqual(y);
    const back = planDiff(toy, y, x, { interleave: true });
    expect(back.map((p) => `${p.actor} ${p.action}`)).toEqual(["c show", "a hide", "b hide"]);
    expect(fold(y, back)).toEqual(x);
  });

  test("picks, for each actor, an action the script's reduce turns into the target view", () => {
    // A reduce that knows "terminate" (to dim) and "enter" (to on), but not dim/undim/show.
    const domain = {
      view: toy.view,
      reduce(s: Toy, p: Phase): Toy {
        const next = ({ enter: "on", terminate: "dim", remove: "off" } as Partial<Record<Phase["action"], Look>>)[p.action];
        return next ? { ...s, [p.actor]: next } : s;
      },
    };
    const plan = planDiff(domain, from, to);
    expect(plan.map((p) => `${p.actor} ${p.action}`)).toEqual(["a enter", "b terminate", "c remove"]);
    expect(plan.reduce((s, p) => domain.reduce(s, p), from)).toEqual(to);
  });
});

test("dev: planDiff reports when no action folds onto the target", () => {
  const reported = vi.fn();
  vi.stubGlobal("reportError", reported);
  try {
    const from: Toy = { a: "off", b: "on", c: "on" };
    const to: Toy = { a: "on", b: "dim", c: "off" };
    // A reduce that never changes c: no action brings it to its target view.
    const stuck = { view: toy.view, reduce: (s: Toy, p: Phase) => (p.actor === "c" ? s : toy.reduce(s, p)) };
    expect(planDiff(stuck, from, to).map((p) => `${p.actor} ${p.action}`)).toEqual(["a show", "b dim", "c hide"]);
    expect(reported).toHaveBeenCalledTimes(1);
    expect(String(reported.mock.calls[0]![0])).toContain('"c"');
    // Once per call: the same plan made again reports again.
    planDiff(stuck, from, to);
    expect(reported).toHaveBeenCalledTimes(2);
    reported.mockClear();
    planDiff(toy, from, to);
    expect(reported).not.toHaveBeenCalled();
  } finally {
    vi.unstubAllGlobals();
  }
});

describe("directed", () => {
  const steps: Toy[] = [
    { a: "on", b: "off", c: "off" },
    { a: "on", b: "on", c: "off" },
  ];
  const forwardPlan: Timeline = [{ at: 0, actor: "b", action: "enter", duration: 940 }];
  const isForward = (f: Toy, t: Toy) => O[t.b] >= O[f.b];

  test("plays `forward` one way and planDiff the other when the lesson has no `back`", () => {
    const forward = vi.fn(() => forwardPlan);
    const plan = directed({ forward, isForward, view: toy.view, reduce: toy.reduce });
    expect(plan(steps[0]!, steps[1]!)).toBe(forwardPlan);
    expect(forward).toHaveBeenCalledWith(steps[0], steps[1]);
    expect(plan(steps[1]!, steps[0]!)).toEqual(planDiff(toy, steps[1]!, steps[0]!));
    expect(forward).toHaveBeenCalledTimes(1);
  });

  test("plays the lesson's `back` the other way when it has one", () => {
    const backPlan: Timeline = [{ at: 0, actor: "b", action: "hide", duration: 420 }];
    const back = vi.fn(() => backPlan);
    const plan = directed({ forward: () => forwardPlan, back, isForward, view: toy.view, reduce: toy.reduce });
    expect(plan(steps[1]!, steps[0]!)).toBe(backPlan);
    expect(back).toHaveBeenCalledWith(steps[1], steps[0]);
    expect(plan(steps[0]!, steps[1]!)).toBe(forwardPlan);
  });
});
