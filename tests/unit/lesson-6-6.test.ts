// @vitest-environment jsdom
// The scene of lesson 6.6: its steps, its counts, and that the count of mistakes follows the manifest.
import type { FactValue } from "../../src/lessons/define";
import { loadLesson } from "../../src/lessons/registry";
import { codeLines, facts, scene, STATES } from "../../src/lessons/06-networking-i/6-6-debugging-service-traffic/scene";

const STEPS = [
  { id: "fails", facts: { left: 2 } },
  { id: "name", facts: { left: 2 } },
  { id: "list", facts: { left: 2 } },
  { id: "labels", facts: { left: 1 } },
  { id: "direct", facts: { left: 1 } },
  { id: "works", facts: { left: 0 } },
  { id: "recap", facts: { left: 0 } },
] as const;

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("6.6");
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

test("each corrected line of the manifest is one mistake less", async () => {
  const { def } = await loadLesson("6.6");
  for (const { id, facts: f } of STEPS) expect(2 - Object.keys(codeLines(STATES[id])).length, id).toBe(f.left);
  expect(def.code!.lines[6]).toContain("wbe");
  expect(def.code!.lines[9]).toContain("8080");
  expect(shown("works")).toContain("sends");
});
