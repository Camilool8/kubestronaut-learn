// @vitest-environment jsdom
// The scene of lesson 20.4: its steps, and the same four parts at each vendor.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/20-ai-agents-operations/20-4-cloud-vendor-agents/scene";

const STEPS = [
  { id: "frame" },
  { id: "azure" },
  { id: "aws" },
  { id: "google" },
  { id: "places" },
  { id: "rights" },
  { id: "questions" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("20.4");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("app, server, key and API", () => {
  expect(shown("frame")).toEqual(expect.arrayContaining(["agent", "srv", "key-1", "api"]));
});

test("two kinds of rights are two keys", () => {
  expect(shown("rights")).toEqual(expect.arrayContaining(["key-4", "key-5"]));
  expect(shown("questions")).toEqual(expect.arrayContaining(["p-1", "p-2", "p-3", "p-4", "p-5"]));
});
