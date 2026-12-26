// @vitest-environment jsdom
// The scene of lesson 14.4: its steps, and which version is where.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/14-operations/14-4-upgrading-cluster/scene";

const STEPS = [
  { id: "order" },
  { id: "one" },
  { id: "plane" },
  { id: "skew" },
  { id: "drain" },
  { id: "node" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("14.4");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

const pods = (id: keyof typeof STATES) => shown(id).filter((k) => k.startsWith("pod-")).length;

test("three Pods run in every step with nodes", () => {
  for (const id of ["order", "plane", "skew", "drain", "node", "recap"] as const) expect(pods(id), id).toBe(3);
});

test("a drained node has no Pod, and nothing puts them back", () => {
  for (const id of ["drain", "node", "recap"] as const) expect(shown(id), id).toEqual(expect.arrayContaining(["pod-a2", "pod-b2", "pod-c"]));
  expect(shown("drain")).toContain("closed");
  expect(shown("node")).not.toContain("closed");
});
