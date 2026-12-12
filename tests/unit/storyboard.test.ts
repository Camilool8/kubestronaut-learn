// @vitest-environment node
/*
 * The storyboard helper (engine/storyboard.ts): a move's rows become a sorted timeline whose beats carry their state
 * changes, and any other pair of states gets a rewind that changes one field at a time and lands on the target.
 */
import { ACTION_MS, BEAT_GAP_MS } from "../../src/engine/motion";
import { applySet, rewind, sameState, sequence, storyboard } from "../../src/engine/storyboard";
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
