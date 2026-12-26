// @vitest-environment jsdom
// The scene of lesson 18.1: its steps, and what keeps the parts apart.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/18-architecture-patterns/18-1-loosely-coupled-services/scene";

const STEPS = [
  { id: "one" },
  { id: "split" },
  { id: "name" },
  { id: "config" },
  { id: "state" },
  { id: "wait" },
  { id: "price" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("18.1");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("one line moves the whole program, and later only one Pod", () => {
  expect(shown("one")).toEqual(expect.arrayContaining(["old", "change", "goes"]));
  expect(shown("split").filter((k) => k.startsWith("pod-"))).toHaveLength(3);
});

test("two places run the same Pod, each with its own config and database", () => {
  expect(shown("config")).toEqual(expect.arrayContaining(["cfg-t", "pod-t", "db-t", "cfg-p", "pod-p", "db-p"]));
});
