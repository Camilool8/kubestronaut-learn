// @vitest-environment jsdom
// The scene of lesson 18.6: its steps, and an event between services.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/18-architecture-patterns/18-6-event-driven-architectures/scene";

const STEPS = [
  { id: "chain" },
  { id: "event" },
  { id: "later" },
  { id: "more" },
  { id: "twice" },
  { id: "envelope" },
  { id: "knative" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("18.6");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("events wait while the reader is down", () => {
  expect(shown("later")).toEqual(expect.arrayContaining(["three", "no-mail"]));
});

test("a second reader comes, and the writer stays the same", () => {
  expect(shown("more")).toEqual(expect.arrayContaining(["pod-4", "puts", "gets-1", "gets-2", "pod-6", "pod-7"]));
});
