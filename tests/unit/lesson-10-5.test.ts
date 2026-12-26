// @vitest-environment jsdom
// The scene of lesson 10.5: its steps, and that one Pod makes room for a more important one.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/10-scheduling/10-5-priority-preemption-eviction/scene";

const STEPS = [
  { id: "full" },
  { id: "number" },
  { id: "line" },
  { id: "room" },
  { id: "runs" },
  { id: "ways" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("10.5");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("checkout takes the place of the Pod that must go", () => {
  expect(shown("full")).toEqual(expect.arrayContaining(["pod-b4", "pod-co"]));
  expect(shown("room")).toEqual(expect.arrayContaining(["no-b4", "pod-co", "stamp-preempted"]));
  expect(shown("runs")).toContain("pod-co-in");
  expect(shown("runs")).not.toContain("pod-b4");
});

test("three parts can remove a Pod", () => {
  expect(shown("ways")).toEqual(expect.arrayContaining(["scheduler", "kubelet", "api"]));
});

test("the Pod names the class of the manifest", async () => {
  const lines = (await loadLesson("10.5")).def.code!.lines;
  expect(lines).toContain("  name: critical");
  expect(lines).toContain("  priorityClassName: critical");
});
