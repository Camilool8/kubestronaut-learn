// @vitest-environment jsdom
// The scene of lesson 19.8: its steps, and the list and the badge.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/19-ai-workloads/19-8-ai-conformance/scene";

const STEPS = [
  { id: "gap" },
  { id: "parts" },
  { id: "must" },
  { id: "should" },
  { id: "way" },
  { id: "read" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("19.8");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("the list has six parts", () => {
  expect(shown("parts").filter((k) => k.startsWith("p-"))).toHaveLength(6);
});

test("SHOULD comes beside MUST", () => {
  expect(shown("must")).not.toContain("shoulds");
  expect(shown("should")).toEqual(expect.arrayContaining(["musts", "shoulds"]));
});
