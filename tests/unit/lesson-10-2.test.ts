// @vitest-environment jsdom
// The scene of lesson 10.2: its steps, and where the Pods of cache may go.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/10-scheduling/10-2-node-pod-affinity/scene";

const STEPS = [
  { id: "labels" },
  { id: "must" },
  { id: "once" },
  { id: "apart" },
  { id: "pending" },
  { id: "prefer" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("10.2");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("the first Pod stays when the label of its node changes", () => {
  expect(shown("once")).toEqual(expect.arrayContaining(["pod-one", "name-1-now"]));
});

test("the third Pod waits for a must, and runs with a wish", () => {
  expect(shown("pending")).toEqual(expect.arrayContaining(["pod-one", "pod-two", "pod-back", "stamp-pending"]));
  expect(shown("prefer")).toEqual(expect.arrayContaining(["pod-one", "pod-two", "pod-beside"]));
  expect(shown("prefer")).not.toContain("stamp-pending");
});

test("both rules in the manifest are a must", async () => {
  const code = (await loadLesson("10.2")).def.code!.lines.join("\n");
  expect(code.split("requiredDuringSchedulingIgnoredDuringExecution")).toHaveLength(3);
});
