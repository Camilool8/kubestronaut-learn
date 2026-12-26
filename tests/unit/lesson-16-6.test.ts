// @vitest-environment jsdom
// The scene of lesson 16.6: its steps, and how the way to production looks.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/16-delivery-platform-engineering/16-6-platform-engineering-developer-portals/scene";

const STEPS = [
  { id: "alone" },
  { id: "team" },
  { id: "path" },
  { id: "portal" },
  { id: "catalog" },
  { id: "measure" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("16.6");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("the stones lie around, then half a road, then the whole road", () => {
  expect(shown("alone")).toContain("stones");
  expect(shown("team")).toEqual(expect.arrayContaining(["half", "rest", "builders"]));
  for (const id of ["path", "portal", "recap"] as const) expect(shown(id), id).toContain("road");
});

test("the catalog stands between the Pod and its owner", () => {
  expect(shown("catalog")).toEqual(expect.arrayContaining(["pod-4", "asks", "catalog", "tells", "owner"]));
});
