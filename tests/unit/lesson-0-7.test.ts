// @vitest-environment jsdom
// The scene of lesson 0.7: its steps, its count, and where the project stands at each of them.
import type { FactValue } from "../../src/lessons/define";
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/00-why-it-exists/0-7-cncf-neutral-home/scene";

const STEPS = [
  { id: "one-owner", facts: { founders: 0 } },
  { id: "foundation", facts: { founders: 22 } },
  { id: "who-decides", facts: { founders: 22 } },
  { id: "maturity", facts: { founders: 22 } },
  { id: "recap", facts: { founders: 22 } },
] as const;
const LIMITS: Record<string, { max?: number; floor?: number }> = { founders: {} };

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("0.7");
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

test("the project moves into the foundation's place once, and only rises onto the top level after that", () => {
  const at = Object.values(STATES).map((s) => scene.view(s)["project"]!.at!);
  expect(at.map((a) => Math.sign(a.x))).toEqual([-1, 0, 0, 0, 0]);
  expect(at.map((a) => a.z > 0)).toEqual([false, false, false, true, false]);
});

test("the line from Google to the project is there only before the foundation does", () => {
  expect(Object.values(STATES).map((s) => scene.view(s)["owns"]!.o)).toEqual([1, 0, 0, 0, 0]);
});
