// @vitest-environment jsdom
// The scene of lesson 0.11: its steps, its count, and where each part lives at each of them.
import type { FactValue } from "../../src/lessons/define";
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/00-why-it-exists/0-11-core-shrinks-edges-grow/scene";

const STEPS = [
  { id: "grew-inside", facts: { inside: 3 } },
  { id: "moved-out", facts: { inside: 0 } },
  { id: "extend", facts: { inside: 0 } },
  { id: "read-the-course", facts: { inside: 0 } },
  { id: "recap", facts: { inside: 0 } },
] as const;
const LIMITS: Record<string, { max?: number; floor?: number }> = { inside: {} };

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("0.11");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("each step shows the counts its picture has", () => {
  for (const step of STEPS) {
    const got: FactValue[] = facts(STATES[step.id]);
    expect(Object.fromEntries(got.map((f) => [f.id, f.value])), step.id).toEqual(step.facts);
    for (const f of got) expect({ max: f.max, floor: f.floor }, `${step.id}: ${f.id}`).toEqual({ max: LIMITS[f.id]?.max, floor: LIMITS[f.id]?.floor });
  }
});

const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o === 1).map(([k]) => k);

test("the cloud and storage parts move out, and dockershim goes away", () => {
  const before = scene.view(STATES["grew-inside"]);
  const after = scene.view(STATES["moved-out"]);
  for (const id of ["cloud", "storage"]) {
    expect(after[id]?.o).toBe(1);
    expect(after[id]?.at).not.toEqual(before[id]?.at);
  }
  expect(shown("moved-out")).not.toContain("dockershim");
});

test("your own API is added without a change to the core", () => {
  expect(shown("extend")).toContain("own");
  expect(shown("extend")).toEqual(expect.arrayContaining(shown("moved-out")));
});
