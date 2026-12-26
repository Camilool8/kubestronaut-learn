// @vitest-environment jsdom
// The scene of lesson 11.3: its steps, and who answers the visitor.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/11-scaling/11-3-serverless-on-kubernetes/scene";

const STEPS = [
  { id: "fails" },
  { id: "knative" },
  { id: "hold" },
  { id: "many" },
  { id: "zero" },
  { id: "versions" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("11.3");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("without Knative the request ends at no Pod", () => {
  expect(shown("fails")).toEqual(expect.arrayContaining(["svc", "no-pod", "stamp-fails"]));
  expect(shown("fails")).not.toContain("activator");
});

test("the activator is there at zero, and out of the way when many come", () => {
  for (const id of ["hold", "zero"] as const) expect(shown(id), id).toContain("activator");
  expect(shown("many")).not.toContain("activator");
});

test("the object is the Service of Knative", async () => {
  expect((await loadLesson("11.3")).def.code!.lines[0]).toBe("apiVersion: serving.knative.dev/v1");
});
