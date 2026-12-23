// @vitest-environment node
/*
 * The storyboard helper (engine/storyboard.ts): a move's rows become a sorted timeline whose beats carry their state
 * changes, and any other pair of states gets a rewind that changes one field at a time and lands on the target.
 */
import { ACTION_MS, BEAT_GAP_MS } from "../../src/engine/motion";
import { applySet, pictures, rewind, sameState, sequence, storyboard, SWAP } from "../../src/engine/storyboard";
import { sortTimeline } from "../../src/engine/timeline";
import type { ActorView } from "../../src/engine/scene";

interface S {
  box: boolean;
  where: "left" | "right";
  count: number;
}
const view = (s: S): Record<string, ActorView> => ({
  floor: { o: 1 },
  box: { o: s.box ? 1 : 0, at: s.where === "right" ? { x: 3, y: 0, z: 0 } : { x: 0, y: 0, z: 0 } },
});
const a: S = { box: false, where: "left", count: 0 };
const b: S = { box: true, where: "left", count: 1 };
const c: S = { box: true, where: "right", count: 1 };
const fold = (plan: ReturnType<typeof sequence>, from: S) => plan.reduce(applySet, from);

test("rows play in order a beat gap apart, and the beats of a row start together", () => {
  const t = sequence<S>([
    [{ actor: "box", action: "show", set: { box: true } }, { actor: "floor", action: "pulse", delay: 100 }],
    { actor: "box", action: "move", to: { x: 3, y: 0, z: 0 }, set: { where: "right" }, ms: 500 },
  ]);
  expect(t.map((p) => [p.actor, p.action, p.at, p.duration])).toEqual([
    ["box", "show", 0, ACTION_MS.show],
    ["floor", "pulse", 100, ACTION_MS.pulse],
    ["box", "move", 100 + ACTION_MS.pulse + BEAT_GAP_MS, 500],
  ]);
  expect(sortTimeline(t)).toEqual(t);
  expect(t[2]!.to).toEqual({ x: 3, y: 0, z: 0 });
  expect(fold(t, a)).toEqual({ box: true, where: "right", count: 0 });
});

test("a storyboard plays the written move forward and rewinds every other pair onto its target", () => {
  const { plan, reduce } = storyboard<S>({
    states: { a, b, c },
    view,
    moves: { "a>b": [{ actor: "box", action: "enter", set: { box: true, count: 1 } }] },
  });
  expect(plan(a, b).map((p) => p.action)).toEqual(["enter"]);
  for (const [from, to] of [[b, a], [b, c], [c, b], [c, a], [a, c]] as const) {
    expect(plan(from, to).reduce(reduce, from), `${JSON.stringify(from)} -> ${JSON.stringify(to)}`).toEqual(to);
  }
  // No move written for b>c: the rewind moves the box to where the target shows it.
  expect(plan(b, c)).toMatchObject([{ actor: "box", action: "move", to: { x: 3, y: 0, z: 0 }, set: { where: "right" } }]);
});

test("a rewind hides, shows, and carries a field nothing on screen shows", () => {
  expect(rewind(view, b, a)).toMatchObject([{ actor: "box", action: "hide", set: { box: false, count: 0 } }]);
  // Only the count differs: the first actor pulses once and carries it.
  expect(rewind(view, a, { ...a, count: 5 })).toMatchObject([{ actor: "floor", action: "pulse", set: { count: 5 } }]);
  expect(rewind(view, a, { ...a })).toEqual([]);
});

test("a move that is not from one step to the next is refused, and states compare by content", () => {
  expect(() => storyboard<S>({ states: { a, b, c }, view, moves: { "a>c": [] } })).toThrow(/not a move/);
  expect(sameState({ x: 1, y: [1, { z: 2 }] }, { y: [1, { z: 2 }], x: 1 })).toBe(true);
  expect(sameState({ x: 1 }, { x: 2 })).toBe(false);
});

test("pictures: one move between any two states; what leaves goes first, what arrives comes together, and it lands", () => {
  type P = { show: string[]; x: number };
  const see = (s: P): Record<string, ActorView> => Object.fromEntries(["a", "b", "c"].map((id) => [id, { o: s.show.includes(id) ? 1 : 0, at: { x: id === "a" ? s.x : 0, y: 0, z: 0 } }]));
  const { plan, reduce, free, still } = pictures<P>({ view: see });
  expect([free, still]).toEqual([true, true]);
  const [one, two]: P[] = [{ show: ["a", "b"], x: 0 }, { show: ["a", "c"], x: 2 }];
  const t = plan(one!, two!);
  expect(t.map((p) => [p.actor, p.action, p.at])).toEqual([["b", "hide", 0], ["a", "move", 0], ["c", "show", SWAP.arriveAt]]);
  for (const [from, to] of [[one!, two!], [two!, one!]]) expect(plan(from!, to!).reduce(reduce, from!)).toEqual(to);
  expect(Math.max(...t.map((p) => p.at + p.duration))).toBeLessThanOrEqual(600);
  expect(plan(one!, { ...one! })).toEqual([]);
});

test("pictures: a move that is itself the lesson is told in rows", () => {
  const see = (s: { n: number }): Record<string, ActorView> => ({ a: { o: 1, title: String(s.n) } });
  const { plan, reduce } = pictures<{ n: number }>({ view: see, told: (from, to) => (from.n === 0 && to.n === 1 ? [{ actor: "a", action: "dim" }, { actor: "a", action: "undim", set: { n: 1 } }] : null) });
  expect(plan({ n: 0 }, { n: 1 }).map((p) => p.action)).toEqual(["dim", "undim"]);
  expect(plan({ n: 0 }, { n: 1 }).reduce(reduce, { n: 0 })).toEqual({ n: 1 });
  expect(plan({ n: 1 }, { n: 0 })).toHaveLength(1);
});
