// @vitest-environment jsdom
// The scene of lesson 10.4: its steps, and how many Pods each zone has.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/10-scheduling/10-4-topology-spread-constraints/scene";

const STEPS = [
  { id: "zones" },
  { id: "skew" },
  { id: "next" },
  { id: "hard" },
  { id: "soft" },
  { id: "later" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("10.4");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

const count = (id: keyof typeof STATES) => ["a", "b"].map((z) => shown(id).filter((k) => new RegExp(`^pod-${z}\\d$`).test(k)).length);

test("the zones have the Pods that the text counts", () => {
  expect(count("zones")).toEqual([4, 0]);
  expect(count("skew")).toEqual([2, 1]);
  expect(count("hard")).toEqual([3, 2]);
  expect(count("soft")).toEqual([4, 2]);
  expect(count("later")).toEqual([0, 2]);
  expect(count("recap")).toEqual([2, 2]);
});

test("only the strict rule keeps a Pod waiting", () => {
  expect(shown("hard")).toContain("stamp-pending");
  expect(shown("soft")).not.toContain("stamp-pending");
});
