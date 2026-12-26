// @vitest-environment jsdom
// The scene of lesson 19.6: its steps, and who chooses the Pod.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/19-ai-workloads/19-6-model-aware-routing/scene";

const STEPS = [
  { id: "turns" },
  { id: "uneven" },
  { id: "look" },
  { id: "pool" },
  { id: "picker" },
  { id: "model" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("19.6");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("the pool takes the place of the Service", () => {
  expect(shown("uneven")).toContain("svc");
  expect(shown("pool")).toContain("pool");
  expect(shown("pool")).not.toContain("svc");
});

test("the picker looks at all three Pods", () => {
  expect(shown("picker").filter((k) => k.startsWith("k-"))).toHaveLength(3);
});
