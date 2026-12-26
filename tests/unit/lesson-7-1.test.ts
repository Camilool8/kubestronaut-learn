// @vitest-environment jsdom
// The scene of lesson 7.1: its steps, its counts, and that nobody answers without a controller.
import type { FactValue } from "../../src/lessons/define";
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/07-networking-ii/7-1-ingress-ingress-controllers/scene";

const STEPS = [
  { id: "doors", facts: { addresses: 2 } },
  { id: "rules", facts: { addresses: 0 } },
  { id: "controller", facts: { addresses: 1 } },
  { id: "https", facts: { addresses: 1 } },
  { id: "frozen", facts: { addresses: 1 } },
  { id: "recap", facts: { addresses: 1 } },
] as const;

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("7.1");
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

test("the rules lead nowhere until a controller reads them", () => {
  expect(shown("rules")).toContain("ing");
  expect(shown("rules")).not.toContain("pod-door");
  expect(shown("rules")).not.toContain("to-web");
  expect(shown("controller")).toEqual(expect.arrayContaining(["pod-door", "to-web", "to-api"]));
});
