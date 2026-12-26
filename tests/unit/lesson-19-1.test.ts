// @vitest-environment jsdom
// The scene of lesson 19.1: its steps, and what makes AI work different.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/19-ai-workloads/19-1-why-ai-reshaped-kubernetes/scene";

const STEPS = [
  { id: "web" },
  { id: "device" },
  { id: "group" },
  { id: "session" },
  { id: "answers" },
  { id: "kinds" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("19.1");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("one number, and two cards", () => {
  expect(shown("device")).toEqual(expect.arrayContaining(["gpu-1", "gpu-2", "stamp-which"]));
});

test("the eighth Pod has no place", () => {
  expect(shown("group")).toEqual(expect.arrayContaining(["row-1", "row-2", "pod-8"]));
});
