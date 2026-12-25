// @vitest-environment jsdom
// The scene of lesson 2.7: its steps, its counts, and what each picture has.
import type { FactValue } from "../../src/lessons/define";
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/02-cluster/2-7-highly-available-control-plane/scene";

const STEPS = [
  { id: "one", facts: { machines: 1 } },
  { id: "three", facts: { machines: 3 } },
  { id: "stacked", facts: { machines: 3 } },
  { id: "external", facts: { machines: 6 } },
  { id: "build", facts: { machines: 3 } },
  { id: "recap", facts: { machines: 3 } },
] as const;

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("2.7");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("each step shows the counts its picture has", () => {
  for (const step of STEPS) {
    const got: FactValue[] = facts(STATES[step.id]);
    expect(Object.fromEntries(got.map((f) => [f.id, f.value])), step.id).toEqual(step.facts);
  }
});

const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o === 1).map(([k]) => k);

test("the machines drawn are the machines counted", () => {
  for (const step of STEPS) {
    const drawn = Object.entries(scene.view(STATES[step.id])).filter(([k, a]) => a.o > 0 && /^(only|plane-\d|store-\d)$/.test(k));
    expect(drawn.length, step.id).toBe(step.facts.machines);
  }
});

test("a machine that fails takes its API server and its etcd member with it", () => {
  for (const id of ["plane-2", "api-2", "member-2"]) {
    expect(shown("stacked")).not.toContain(id);
    expect(shown("recap")).toContain(id);
  }
});
