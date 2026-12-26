// @vitest-environment jsdom
// The scene of lesson 20.3: its steps, and where a bad sentence comes from.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/20-ai-agents-operations/20-3-prompt-injection-through-cluster/scene";

const STEPS = [
  { id: "one" },
  { id: "other" },
  { id: "logs" },
  { id: "doors" },
  { id: "turned" },
  { id: "held" },
  { id: "still" },
  { id: "cure" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("20.3");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("with your key the Pods are gone, and with few rights they are there", () => {
  expect(shown("turned")).toEqual(expect.arrayContaining(["key-1", "no-1", "no-2"]));
  expect(shown("turned")).not.toContain("pod-1");
  expect(shown("turned")).not.toContain("pod-2");
  expect(shown("held")).toEqual(expect.arrayContaining(["pod-1", "pod-2", "stamp-no"]));
  expect(shown("held")).not.toContain("key-1");
  expect(shown("held")).not.toContain("no-1");
});
