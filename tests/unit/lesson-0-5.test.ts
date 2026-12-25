// @vitest-environment jsdom
// The scene of lesson 0.5: its steps, its count, and what moves when Borg and Kubernetes arrive.
import type { FactValue } from "../../src/lessons/define";
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/00-why-it-exists/0-5-borg-omega/scene";

const STEPS = [
  { id: "many-machines", facts: { systems: 0 } },
  { id: "borg", facts: { systems: 1 } },
  { id: "borg-pain", facts: { systems: 1 } },
  { id: "omega", facts: { systems: 2 } },
  { id: "inherited", facts: { systems: 3 } },
  { id: "own-address", facts: { systems: 3 } },
  { id: "recap", facts: { systems: 3 } },
] as const;
const LIMITS: Record<string, { max?: number; floor?: number }> = { systems: {} };

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("0.5");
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

const at = (id: keyof typeof STATES, actor: string) => scene.view(STATES[id])[actor]!;

test("the waiting app comes down to the empty server when Borg picks it", () => {
  expect(at("many-machines", "app-1").at!.y).toBeLessThan(0);
  expect(at("borg", "app-1").at).toEqual({ x: 0, y: 0, z: 0 });
});

test("in Omega the schedulers reach the store; in Kubernetes only the API server does", () => {
  expect(["call-left", "call-right", "call-store", "api"].map((id) => at("omega", id).o)).toEqual([1, 1, 0, 0]);
  expect(["call-left", "call-right", "call-store", "api"].map((id) => at("inherited", id).o)).toEqual([1, 0, 1, 1]);
  expect(at("inherited", "store").at!.x).toBeGreaterThan(0); // it stepped aside for the API server
});

test("two apps share one address in Borg, and each Pod has its own in Kubernetes", () => {
  expect(["shared", "own-0", "own-1"].map((id) => at("borg-pain", id).o)).toEqual([1, 0, 0]);
  expect(["shared", "own-0", "own-1"].map((id) => at("own-address", id).o)).toEqual([0, 1, 1]);
});
