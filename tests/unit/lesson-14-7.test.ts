// @vitest-environment jsdom
// The scene of lesson 14.7: its steps, and which part is sick.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/14-operations/14-7-troubleshooting-nodes-control-plane/scene";

const STEPS = [
  { id: "look" },
  { id: "silent" },
  { id: "kubelet" },
  { id: "runtime" },
  { id: "api" },
  { id: "others" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("14.7");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("each step shows the sick part as missing, and the recap has none", () => {
  expect(shown("silent")).toContain("no-kubelet");
  expect(shown("api")).toContain("no-api");
  expect(shown("others")).toEqual(expect.arrayContaining(["no-sched", "no-cm", "api"]));
  expect(shown("recap").filter((k) => k.startsWith("no-"))).toEqual([]);
});

test("a silent kubelet does not stop the Pod", () => {
  expect(shown("silent")).toContain("pod-app");
  expect(shown("silent")).not.toContain("kubelet");
});
