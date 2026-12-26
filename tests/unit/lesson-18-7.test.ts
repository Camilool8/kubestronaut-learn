// @vitest-environment jsdom
// The scene of lesson 18.7: its steps, and where the money goes.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/18-architecture-patterns/18-7-cost-sustainability/scene";

const STEPS = [
  { id: "bill" },
  { id: "full" },
  { id: "gap" },
  { id: "who" },
  { id: "save" },
  { id: "spot" },
  { id: "energy" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("18.7");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("the same requests, with little in them", () => {
  for (const id of ["full", "gap"] as const) expect(shown(id).filter((k) => k.startsWith("ask-")), id).toHaveLength(4);
  expect(shown("gap").filter((k) => k.startsWith("pod-"))).toHaveLength(4);
});

test("you save when a node goes", () => {
  expect(shown("save")).toContain("no-node");
});
