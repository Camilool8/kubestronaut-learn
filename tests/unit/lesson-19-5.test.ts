// @vitest-environment jsdom
// The scene of lesson 19.5: its steps, and copies that can be groups.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/19-ai-workloads/19-5-serving-models/scene";

const STEPS = [
  { id: "server" },
  { id: "kserve" },
  { id: "big" },
  { id: "group" },
  { id: "together" },
  { id: "signal" },
  { id: "zero" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("19.5");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("two copies are six Pods", () => {
  expect(shown("group").filter((k) => k.startsWith("pod-"))).toHaveLength(6);
});

test("one group starts again as a whole", () => {
  expect(shown("together")).toEqual(expect.arrayContaining(["no-1", "no-2", "no-3", "pod-g", "pod-h", "pod-i"]));
});
