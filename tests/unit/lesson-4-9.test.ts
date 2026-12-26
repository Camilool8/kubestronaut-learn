// @vitest-environment jsdom
// The scene of lesson 4.9: its steps, its counts, and that the budget holds.
import type { FactValue } from "../../src/lessons/define";
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/04-workloads/4-9-disruptions-poddisruptionbudgets/scene";

const STEPS = [
  { id: "before", facts: { ready: 3 } },
  { id: "together", facts: { ready: 1 } },
  { id: "budget", facts: { ready: 3 } },
  { id: "first", facts: { ready: 2 } },
  { id: "refused", facts: { ready: 2 } },
  { id: "moved", facts: { ready: 3 } },
  { id: "recap", facts: { ready: 3 } },
] as const;

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("4.9");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("each step shows the counts its picture has", () => {
  for (const step of STEPS) {
    const got: FactValue[] = facts(STATES[step.id]);
    expect(Object.fromEntries(got.map((f) => [f.id, f.value])), step.id).toEqual(step.facts);
  }
});

const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("with the budget in the picture, never fewer Pods are ready than the manifest asks for", async () => {
  const { def } = await loadLesson("4.9");
  const needs = Number(/minAvailable: (\d+)/.exec(def.code!.lines.join("\n"))![1]);
  const ruled = STEPS.filter((s) => shown(s.id).includes("pdb"));
  expect(ruled.map((s) => s.id)).toEqual(["budget", "first", "refused", "moved", "recap"]);
  for (const s of ruled) expect(s.facts.ready, s.id).toBeGreaterThanOrEqual(needs);
  expect(shown("together")).not.toContain("pdb");
});
