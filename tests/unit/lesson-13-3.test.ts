// @vitest-environment jsdom
// The scene of lesson 13.3: its steps, and what cert-manager makes.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/13-extending/13-3-controllers-operators/scene";

const STEPS = [
  { id: "missing" },
  { id: "operator" },
  { id: "declare" },
  { id: "heals" },
  { id: "stopped" },
  { id: "knows" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("13.3");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("the Secret is there only while the operator runs", () => {
  for (const id of ["declare", "heals", "recap"] as const) expect(shown(id), id).toEqual(expect.arrayContaining(["ctrl", "secret"]));
  expect(shown("stopped")).toEqual(expect.arrayContaining(["no-ctrl", "no-secret", "cert", "name-says"]));
  expect(shown("stopped")).not.toContain("secret");
});
