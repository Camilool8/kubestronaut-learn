// @vitest-environment jsdom
// The scene of lesson 16.3: its steps, and who brings a change into the cluster.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/16-delivery-platform-engineering/16-3-ci-cd-pipelines-for-kubernetes/scene";

const STEPS = [
  { id: "hand" },
  { id: "test" },
  { id: "image" },
  { id: "line" },
  { id: "change" },
  { id: "check" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("16.3");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("by hand there is no pipeline, and then every step has one", () => {
  expect(shown("hand")).not.toContain("ci");
  for (const id of ["test", "image", "line", "change", "check", "recap"] as const) expect(shown(id), id).toContain("ci");
});

test("the image comes after the tests, and new Pods come after the file", () => {
  expect(shown("test")).not.toContain("pushes");
  expect(shown("image")).toContain("pushes");
  expect(shown("change")).toEqual(expect.arrayContaining(["file", "pod-1"]));
  expect(shown("check")).toEqual(expect.arrayContaining(["file", "watches", "pod-3"]));
});
