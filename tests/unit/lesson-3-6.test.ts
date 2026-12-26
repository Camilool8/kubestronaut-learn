// @vitest-environment jsdom
// The scene of lesson 3.6: its steps, its counts, and what each picture has.
import type { FactValue } from "../../src/lessons/define";
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/03-api-evolution/3-6-alpha-beta-ga-feature-gates/scene";

const STEPS = [
  { id: "stages", facts: { stage: 0 } },
  { id: "alpha", facts: { stage: 1 } },
  { id: "beta", facts: { stage: 2 } },
  { id: "stable", facts: { stage: 3 } },
  { id: "names", facts: { stage: 3 } },
  { id: "gates", facts: { stage: 2 } },
  { id: "recap", facts: { stage: 3 } },
] as const;

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("3.6");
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

test("the switch is off at alpha, on at beta, and always on when stable", () => {
  const cubes = (id: keyof typeof STATES) => shown(id).filter((k) => ["off", "on", "always"].includes(k));
  expect([cubes("alpha"), cubes("beta"), cubes("stable")]).toEqual([["off"], ["on"], ["always"]]);
  expect(cubes("gates")).toEqual(["off", "on"]);
});
