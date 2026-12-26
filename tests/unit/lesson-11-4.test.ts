// @vitest-environment jsdom
// The scene of lesson 11.4: its steps, and how big the ground of the Pod is.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/11-scaling/11-4-vertical-scaling/scene";

const STEPS = [
  { id: "guess" },
  { id: "vpa" },
  { id: "advice" },
  { id: "replace" },
  { id: "inplace" },
  { id: "two" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("11.4");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("the advice changes nothing", () => {
  for (const id of ["guess", "vpa", "advice"] as const) expect(shown(id), id).toEqual(expect.arrayContaining(["ground-big", "pod-api"]));
});

test("a new Pod gets the new size, or the same Pod keeps running", () => {
  expect(shown("replace")).toEqual(expect.arrayContaining(["no-pod", "pod-new", "ground-new"]));
  expect(shown("inplace")).toEqual(expect.arrayContaining(["pod-api", "ground-small"]));
  expect(shown("inplace")).not.toContain("no-pod");
});

test("the manifest only asks for advice", async () => {
  expect((await loadLesson("11.4")).def.code!.lines).toContain('    updateMode: "Off"');
});
