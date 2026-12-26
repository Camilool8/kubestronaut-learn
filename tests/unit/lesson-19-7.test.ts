// @vitest-environment jsdom
// The scene of lesson 19.7: its steps, and the way of a model into a Pod.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/19-ai-workloads/19-7-models-as-oci-artifacts/scene";

const STEPS = [
  { id: "two" },
  { id: "any" },
  { id: "pack" },
  { id: "mount" },
  { id: "lock" },
  { id: "once" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("19.7");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("the bucket is gone once the model is in the registry", () => {
  expect(shown("two")).toEqual(expect.arrayContaining(["reg", "bucket"]));
  expect(shown("mount")).not.toContain("bucket");
});

test("one model for two Pods", () => {
  expect(shown("once")).toEqual(expect.arrayContaining(["model-3", "pod-2", "pod-3"]));
});
