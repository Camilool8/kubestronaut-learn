// @vitest-environment jsdom
// The scene of lesson 11.5: its steps, and when a node comes and when it goes.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/11-scaling/11-5-node-autoscaling/scene";

const STEPS = [
  { id: "full" },
  { id: "signal" },
  { id: "add" },
  { id: "kinds" },
  { id: "remove" },
  { id: "blocked" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("11.5");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("node-3 comes only after two Pods wait", () => {
  for (const id of ["full", "signal"] as const) {
    expect(shown(id), id).toEqual(expect.arrayContaining(["pod-5", "pod-6"]));
    expect(shown(id), id).not.toContain("node-3");
  }
  expect(shown("add")).toEqual(expect.arrayContaining(["node-3", "pod-7", "pod-8"]));
  expect(shown("add")).not.toContain("pod-5");
});

test("a node goes when its Pod fits elsewhere, and stays when it must", () => {
  expect(shown("remove")).toEqual(expect.arrayContaining(["pod-moved", "no-pod"]));
  expect(shown("blocked")).toEqual(expect.arrayContaining(["pod-7", "budget"]));
});
