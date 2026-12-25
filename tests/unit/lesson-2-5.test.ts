// @vitest-environment jsdom
// The scene of lesson 2.5: its steps, its counts, and what each picture has.
import type { FactValue } from "../../src/lessons/define";
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/02-cluster/2-5-scheduler-and-controllers/scene";

const STEPS = [
  { id: "filter", facts: { web: 2, big: 0 } },
  { id: "score", facts: { web: 2, big: 0 } },
  { id: "pending", facts: { web: 2, big: 0 } },
  { id: "controllers", facts: { web: 2, big: 0 } },
  { id: "cloud", facts: { web: 2, big: 0 } },
  { id: "one-active", facts: { web: 2, big: 0 } },
  { id: "recap", facts: { web: 2, big: 0 } },
] as const;

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("2.5");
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

test("the nodes in full view are the ones with room for the Pod", () => {
  const fit = (id: keyof typeof STATES) => shown(id).filter((k) => k.startsWith("node-")).length;
  expect([fit("filter"), fit("score"), fit("pending")]).toEqual([2, 2, 0]);
});

test("one copy works and the other waits", () => {
  expect(shown("one-active")).toContain("copy-0");
  expect(shown("one-active")).not.toContain("copy-1");
  expect(shown("one-active")).toContain("name-copy-1");
});
