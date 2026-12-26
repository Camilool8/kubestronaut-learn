// @vitest-environment jsdom
// The scene of lesson 11.2: its steps, and who starts the worker Pods.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/11-scaling/11-2-scale-to-zero-event-driven/scene";

const STEPS = [
  { id: "idle" },
  { id: "count" },
  { id: "keda" },
  { id: "wake" },
  { id: "many" },
  { id: "sleep" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("11.2");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("KEDA wakes the first Pod itself, and an HPA adds the others", () => {
  expect(shown("wake")).toEqual(expect.arrayContaining(["wakes", "pod-1"]));
  expect(shown("wake")).not.toContain("hpa");
  expect(shown("many")).toEqual(expect.arrayContaining(["hpa", "pod-1", "pod-2", "pod-3"]));
  expect(shown("many")).not.toContain("wakes");
});

test("an empty queue ends with no Pod", () => {
  for (const id of ["sleep", "recap"] as const) {
    expect(shown(id), id).toContain("no-pod");
    expect(shown(id).filter((k) => /^pod-|^tasks/.test(k)), id).toEqual([]);
  }
});

test("one Pod for every 5 tasks, down to zero", async () => {
  const lines = (await loadLesson("11.2")).def.code!.lines;
  expect(lines).toContain('      listLength: "5"');
  expect(lines).toContain("  minReplicaCount: 0");
});
