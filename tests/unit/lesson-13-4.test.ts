// @vitest-environment jsdom
// The scene of lesson 13.4: its steps, and which helper the API server asks.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/13-extending/13-4-api-aggregation-webhooks/scene";

const STEPS = [
  { id: "live" },
  { id: "aggregation" },
  { id: "down" },
  { id: "admission" },
  { id: "conversion" },
  { id: "choose" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("13.4");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("the call for the CPU use never goes to etcd", () => {
  for (const id of ["live", "aggregation", "down"] as const) expect(shown(id), id).not.toContain("stores");
});

test("without metrics-server there is an error, and the namespace stays", () => {
  expect(shown("down")).toEqual(expect.arrayContaining(["no-metrics", "stamp-failed", "ns"]));
  expect(shown("down")).not.toContain("metrics");
});
