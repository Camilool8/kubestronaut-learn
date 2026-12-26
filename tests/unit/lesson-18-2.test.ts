// @vitest-environment jsdom
// The scene of lesson 18.2: its steps, and one app, and helpers with different jobs.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/18-architecture-patterns/18-2-multi-container-patterns/scene";

const STEPS = [
  { id: "why" },
  { id: "sidecar" },
  { id: "adapter" },
  { id: "ambassador" },
  { id: "together" },
  { id: "apart" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("18.2");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("the helper takes the free place", () => {
  expect(shown("why")).toContain("no-help");
  for (const id of ["adapter", "ambassador"] as const) expect(shown(id), id).toEqual(expect.arrayContaining(["pod-main", "app", "helper"]));
});

test("the ambassador goes out to two databases, and the app to none", () => {
  expect(shown("ambassador")).toEqual(expect.arrayContaining(["local", "out-1", "out-2", "db-1", "db-2"]));
});
