// @vitest-environment jsdom
// The scene of lesson 14.9: its steps, and which Pod is on which node.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/14-operations/14-9-windows-nodes-optional/scene";

const STEPS = [
  { id: "mixed" },
  { id: "wrong" },
  { id: "select" },
  { id: "taint" },
  { id: "limits" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("14.9");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("the Linux Pod is on the wrong node only once", () => {
  expect(shown("wrong")).toEqual(expect.arrayContaining(["pod-web-w", "stamp-bad"]));
  for (const id of ["select", "taint", "limits", "recap"] as const) {
    expect(shown(id), id).toEqual(expect.arrayContaining(["pod-web", "pod-iis"]));
    expect(shown(id), id).not.toContain("pod-web-w");
  }
});
