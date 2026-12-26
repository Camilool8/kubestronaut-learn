// @vitest-environment jsdom
// The scene of lesson 16.2: its steps, and what the overlay adds to the base.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/16-delivery-platform-engineering/16-2-kustomize/scene";

const STEPS = [
  { id: "base" },
  { id: "overlay" },
  { id: "build" },
  { id: "change" },
  { id: "patch" },
  { id: "apply" },
  { id: "hash" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("16.2");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("the base is there in every step", () => {
  for (const id of Object.keys(STATES) as (keyof typeof STATES)[]) expect(shown(id), id).toContain("base");
});

test("the result is only files until it is applied, and the namespace comes with apply", () => {
  expect(shown("build")).toEqual(expect.arrayContaining(["out-1", "out-2"]));
  expect(shown("build")).not.toContain("web");
  expect(shown("apply")).toEqual(expect.arrayContaining(["space", "web"]));
});

test("new content is a new ConfigMap", () => {
  expect(shown("hash")).toEqual(expect.arrayContaining(["old", "new", "reads"]));
});
