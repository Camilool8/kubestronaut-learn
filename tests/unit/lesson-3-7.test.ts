// @vitest-environment jsdom
// The scene of lesson 3.7: its steps, its counts, and what each picture has.
import type { FactValue } from "../../src/lessons/define";
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/03-api-evolution/3-7-deprecation-policy-api-migrations/scene";

const STEPS = [
  { id: "deprecated", facts: { served: 2 } },
  { id: "warning", facts: { served: 2 } },
  { id: "policy", facts: { served: 2 } },
  { id: "removed", facts: { served: 1 } },
  { id: "objects", facts: { served: 1 } },
  { id: "fix", facts: { served: 1 } },
  { id: "recap", facts: { served: 1 } },
] as const;

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("3.7");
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

test("the object stays on the API server through the upgrade", () => {
  for (const id of Object.keys(STATES) as (keyof typeof STATES)[]) expect(shown(id)).toContain("card");
  expect(shown("removed")).toEqual(expect.arrayContaining(["api-25", "refused"]));
  expect(shown("fix")).not.toContain("refused");
});

test("line 1 of the manifest changes only with the fix", async () => {
  const { def } = await loadLesson("3.7");
  const line = (id: keyof typeof STATES) => def.codeLines?.(STATES[id])[1];
  expect([line("objects"), line("fix"), line("recap")]).toEqual([undefined, "apiVersion: batch/v1", "apiVersion: batch/v1"]);
});
