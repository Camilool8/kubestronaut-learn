// @vitest-environment jsdom
// The scene of lesson 20.2: its steps, and the limits around an agent.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/20-ai-agents-operations/20-2-guardrail-model/scene";

const STEPS = [
  { id: "much" },
  { id: "own" },
  { id: "read" },
  { id: "test" },
  { id: "token" },
  { id: "fewer" },
  { id: "ask" },
  { id: "log" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("20.2");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("the first agent has your key, and later it has a name of its own", () => {
  expect(shown("much")).toEqual(expect.arrayContaining(["key-1"]));
  expect(shown("own")).toEqual(expect.arrayContaining(["sa", "who"]));
  expect(shown("read")).not.toContain("key-1");
});

test("a person stands before the change", () => {
  expect(shown("ask")).toEqual(expect.arrayContaining(["change", "person", "api-3"]));
});
