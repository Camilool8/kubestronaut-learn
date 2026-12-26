// @vitest-environment jsdom
// The scene of lesson 19.4: its steps, and one training that starts whole.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/19-ai-workloads/19-4-training-at-scale/scene";

const STEPS = [
  { id: "roles" },
  { id: "jobset" },
  { id: "scarce" },
  { id: "queue" },
  { id: "admit" },
  { id: "place" },
  { id: "trainer" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("19.4");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("a JobSet has two Jobs and three Pods", () => {
  expect(shown("jobset").filter((k) => k.startsWith("job-"))).toHaveLength(2);
  expect(shown("jobset").filter((k) => k.startsWith("pod-"))).toHaveLength(3);
});

test("the second training waits without a Pod", () => {
  expect(shown("admit").filter((k) => k.startsWith("pod-"))).toHaveLength(3);
  expect(shown("admit").filter((k) => k.startsWith("wait-"))).toHaveLength(3);
});
