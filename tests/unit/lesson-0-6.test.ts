// @vitest-environment jsdom
// The scene of lesson 0.6: its steps, its count, and where the project stands at each of them.
import type { FactValue } from "../../src/lessons/define";
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/00-why-it-exists/0-6-kubernetes-is-born/scene";

const STEPS = [
  { id: "inside", facts: { months: 0 } },
  { id: "public", facts: { months: 0 } },
  { id: "name", facts: { months: 0 } },
  { id: "joined", facts: { months: 1 } },
  { id: "v1", facts: { months: 13 } },
  { id: "recap", facts: { months: 13 } },
] as const;
const LIMITS: Record<string, { max?: number; floor?: number }> = { months: {} };

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("0.6");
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

test("the project leaves Google when its code is public, and never goes back", () => {
  const x = Object.values(STATES).map((s) => scene.view(s)["project"]!.at!.x);
  expect(x[0]).toBeLessThan(0);
  expect(x.slice(1)).toEqual([0, 0, 0, 0, 0]);
});

test("the foundation's place is there only from 1.0 on", () => {
  expect(Object.values(STATES).map((s) => scene.view(s)["foundation"]!.o)).toEqual([0, 0, 0, 0, 1, 1]);
});
