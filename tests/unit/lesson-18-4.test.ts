// @vitest-environment jsdom
// The scene of lesson 18.4: its steps, and how three teams share.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/18-architecture-patterns/18-4-multi-tenancy-patterns/scene";

const STEPS = [
  { id: "question" },
  { id: "share" },
  { id: "common" },
  { id: "own" },
  { id: "virtual" },
  { id: "mix" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("18.4");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

const servers = (id: keyof typeof STATES) => shown(id).filter((k) => /^(api|v-)/.test(k));

test("one API server for all, or one for each team", () => {
  expect(servers("share")).toHaveLength(1);
  expect(servers("own")).toHaveLength(3);
  expect(servers("virtual")).toHaveLength(3);
});

test("virtual control planes share the nodes", () => {
  expect(shown("virtual")).toContain("node");
});
