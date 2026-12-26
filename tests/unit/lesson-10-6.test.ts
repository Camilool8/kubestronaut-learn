// @vitest-environment jsdom
// The scene of lesson 10.6: its steps, and that a group gets all its places or none.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/10-scheduling/10-6-gang-workload-aware-scheduling/scene";

const STEPS = [
  { id: "need" },
  { id: "stuck" },
  { id: "gang" },
  { id: "objects" },
  { id: "together" },
  { id: "today" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("10.6");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

const running = (id: keyof typeof STATES) => shown(id).filter((k) => /^pod-n/.test(k)).length;

test("one by one, all six places are taken and nothing works", () => {
  expect(running("stuck")).toBe(6);
  expect(shown("stuck")).toContain("stamp-wait");
});

test("as groups, four Pods run and four hold no place", () => {
  expect(running("together")).toBe(4);
  expect(shown("together").filter((k) => /^pod-rb/.test(k))).toHaveLength(4);
});
