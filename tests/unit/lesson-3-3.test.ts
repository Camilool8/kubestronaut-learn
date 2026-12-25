// @vitest-environment jsdom
// The scene of lesson 3.3: its steps, its counts, and what each picture has.
import type { FactValue } from "../../src/lessons/define";
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/03-api-evolution/3-3-imperative-declarative-apply/scene";

const STEPS = [
  { id: "order", facts: { live: 3 } },
  { id: "apply", facts: { live: 3 } },
  { id: "difference", facts: { live: 3 } },
  { id: "second", facts: { live: 5 } },
  { id: "managers", facts: { live: 5 } },
  { id: "conflict", facts: { live: 5 } },
  { id: "ways-out", facts: { live: 5 } },
  { id: "recap", facts: { live: 5 } },
] as const;

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("3.3");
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

test("a conflict comes only while the file still has its own number", () => {
  expect(shown("conflict")).toEqual(expect.arrayContaining(["file3", "send", "conflict"]));
  expect(shown("ways-out")).toContain("fileNone");
  expect(shown("ways-out")).not.toContain("conflict");
});

test("the manifest follows the pictures: a new image, then no replicas line", async () => {
  const { def } = await loadLesson("3.3");
  const lines = (id: keyof typeof STATES) => Object.keys(def.codeLines?.(STATES[id]) ?? {});
  expect([lines("apply"), lines("difference"), lines("ways-out")]).toEqual([[], ["17"], ["6", "17"]]);
});
