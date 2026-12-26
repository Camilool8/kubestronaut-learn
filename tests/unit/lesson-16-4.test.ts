// @vitest-environment jsdom
// The scene of lesson 16.4: its steps, and who changes the cluster.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/16-delivery-platform-engineering/16-4-gitops/scene";

const STEPS = [
  { id: "push" },
  { id: "git" },
  { id: "agent" },
  { id: "sync" },
  { id: "heal" },
  { id: "rules" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("16.4");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("only the first step reaches in from outside to change the cluster", () => {
  expect(shown("push")).toEqual(expect.arrayContaining(["reach-1", "reach-2"]));
  for (const id of ["agent", "sync", "rules", "recap"] as const) {
    expect(shown(id), id).toEqual(expect.arrayContaining(["git", "argo", "pulls", "applies"]));
    expect(shown(id).filter((k) => k.startsWith("reach-")), id).toEqual([]);
  }
});

test("a change by hand is put back: the extra Pods are gone", () => {
  expect(shown("heal")).toEqual(expect.arrayContaining(["reach-3", "argo", "no-1", "no-2", "stamp-undo"]));
});
