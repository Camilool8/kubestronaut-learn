// @vitest-environment jsdom
// The scene of lesson 16.1: its steps, and what the release looks like at each revision.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/16-delivery-platform-engineering/16-1-helm/scene";

const STEPS = [
  { id: "copies" },
  { id: "chart" },
  { id: "install" },
  { id: "record" },
  { id: "upgrade" },
  { id: "rollback" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("16.1");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

const revisions = (id: keyof typeof STATES) => shown(id).filter((k) => k.startsWith("rev-")).length;

test("each change adds a revision, and a rollback does too", () => {
  expect([revisions("record"), revisions("upgrade"), revisions("rollback")]).toEqual([1, 2, 3]);
});

test("a rollback brings the old Pods back", () => {
  expect(shown("upgrade")).toEqual(expect.arrayContaining(["pod-3", "pod-4"]));
  for (const id of ["install", "rollback"] as const) expect(shown(id), id).toEqual(expect.arrayContaining(["pod-1", "pod-2"]));
});
