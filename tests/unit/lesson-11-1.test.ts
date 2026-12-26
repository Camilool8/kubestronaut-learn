// @vitest-environment jsdom
// The scene of lesson 11.1: its steps, and how many Pods the Deployment has.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/11-scaling/11-1-horizontalpodautoscaler/scene";

const STEPS = [
  { id: "hand" },
  { id: "hpa" },
  { id: "metrics" },
  { id: "target" },
  { id: "up" },
  { id: "down" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("11.1");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

const pods = (id: keyof typeof STATES) => shown(id).filter((k) => /^pod-\d$/.test(k)).length;

test("the Pods in the picture are the replicas on the label", () => {
  for (const id of ["hand", "hpa", "metrics", "recap"] as const) expect(pods(id), id).toBe(2);
  for (const id of ["up", "down"] as const) expect(pods(id), id).toBe(6);
});

test("the sum gives the highest number of the manifest", async () => {
  const lines = (await loadLesson("11.1")).def.code!.lines;
  expect(lines).toContain("  maxReplicas: 6");
  expect(lines).toContain("        averageUtilization: 50");
  expect((2 * 150) / 50).toBe(6);
});
