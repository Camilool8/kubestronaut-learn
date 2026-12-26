// @vitest-environment jsdom
// The scene of lesson 5.3: its steps, its counts, and that the volume lists as many files as it counts.
import type { FactValue } from "../../src/lessons/define";
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/05-configuration-identity/5-3-downward-api-projected-volumes/scene";

const STEPS = [
  { id: "asks", facts: { files: 0 } },
  { id: "variable", facts: { files: 0 } },
  { id: "file", facts: { files: 1 } },
  { id: "projected", facts: { files: 2 } },
  { id: "builtin", facts: { files: 3 } },
  { id: "recap", facts: { files: 2 } },
] as const;

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("5.3");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("each step shows the count its picture has", () => {
  for (const step of STEPS) {
    const got: FactValue[] = facts(STATES[step.id]);
    expect(Object.fromEntries(got.map((f) => [f.id, f.value])), step.id).toEqual(step.facts);
  }
});

const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the label of the volume lists as many files as the count says", () => {
  const LISTS = { "one-file": 1, "two-files": 2, "own-files": 3 } as const;
  for (const { id, facts: f } of STEPS) {
    const list = (Object.keys(LISTS) as (keyof typeof LISTS)[]).find((k) => shown(id).includes(k));
    expect(list ? LISTS[list] : 0, id).toBe(f.files);
  }
});
