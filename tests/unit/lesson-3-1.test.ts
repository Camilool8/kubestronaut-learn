// @vitest-environment jsdom
// The scene of lesson 3.1: its steps, its counts, and what each picture has.
import type { FactValue } from "../../src/lessons/define";
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/03-api-evolution/3-1-objects-spec-status/scene";

const STEPS = [
  { id: "object", facts: { gen: 1, seen: 1 } },
  { id: "parts", facts: { gen: 1, seen: 1 } },
  { id: "stored", facts: { gen: 1, seen: 1 } },
  { id: "halves", facts: { gen: 1, seen: 1 } },
  { id: "generation", facts: { gen: 2, seen: 1 } },
  { id: "seen", facts: { gen: 2, seen: 2 } },
  { id: "recap", facts: { gen: 2, seen: 2 } },
] as const;

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("3.1");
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

test("the controller writes the status only once it has seen the change", () => {
  expect(shown("generation")).toContain("send");
  expect(shown("generation")).not.toContain("report");
  expect(shown("seen")).toContain("report");
});

test("line 6 asks for five from the change on", async () => {
  const { def } = await loadLesson("3.1");
  const line = (id: keyof typeof STATES) => def.codeLines?.(STATES[id])[6];
  expect([line("halves"), line("generation"), line("recap")]).toEqual([undefined, "  replicas: 5", "  replicas: 5"]);
});
