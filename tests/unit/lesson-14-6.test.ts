// @vitest-environment jsdom
// The scene of lesson 14.6: its steps, and who runs which part.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/14-operations/14-6-distributions-managed-services-conformance/scene";

const STEPS = [
  { id: "parts" },
  { id: "distro" },
  { id: "managed" },
  { id: "trade" },
  { id: "tests" },
  { id: "differ" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("14.6");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("the control plane of the managed cluster is never open", () => {
  for (const id of ["managed", "trade", "tests", "differ", "recap"] as const) expect(shown(id), id).toEqual(expect.arrayContaining(["cloud", "hidden"]));
});

test("all three ways pass the same tests", () => {
  expect(shown("tests").filter((k) => k.startsWith("stamp-"))).toHaveLength(3);
});
