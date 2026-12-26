// @vitest-environment jsdom
// The scene of lesson 18.3: its steps, and what breaks, and what stays.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/18-architecture-patterns/18-3-designing-for-failure/scene";

const STEPS = [
  { id: "one" },
  { id: "copies" },
  { id: "spread" },
  { id: "ready" },
  { id: "planned" },
  { id: "version" },
  { id: "test" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("18.3");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("one lost node takes one Pod of three", () => {
  expect(shown("spread")).toEqual(expect.arrayContaining(["pod-1", "pod-2", "no-pod-3", "no-node-3"]));
});

test("three old Pods stay while the new one cannot start", () => {
  expect(shown("version")).toEqual(expect.arrayContaining(["pod-1", "pod-2", "pod-3", "pod-new"]));
});
