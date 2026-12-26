// @vitest-environment jsdom
// The scene of lesson 20.7: its steps, and an agent that may only read.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/20-ai-agents-operations/20-7-read-only-diagnosis-agent/scene";

const STEPS = [
  { id: "goal" },
  { id: "broken" },
  { id: "who" },
  { id: "prove" },
  { id: "key" },
  { id: "walk" },
  { id: "trick" },
  { id: "real" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("20.7");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("the image is missing", () => {
  expect(shown("broken")).toEqual(expect.arrayContaining(["dep", "pod-2", "no-image"]));
});

test("the trick is refused, and web is still there", () => {
  expect(shown("trick")).toEqual(expect.arrayContaining(["letter", "stamp-ref", "dep-2"]));
});
