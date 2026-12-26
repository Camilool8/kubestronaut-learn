// @vitest-environment jsdom
// The scene of lesson 3.5: its steps, its counts, and what each picture has.
import type { FactValue } from "../../src/lessons/define";
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/03-api-evolution/3-5-request-path/scene";

const STEPS = [
  { id: "request", facts: { passed: 0 } },
  { id: "authentication", facts: { passed: 0 } },
  { id: "authorization", facts: { passed: 1 } },
  { id: "admission", facts: { passed: 2 } },
  { id: "validation", facts: { passed: 3 } },
  { id: "stored", facts: { passed: 4 } },
  { id: "recap", facts: { passed: 4 } },
] as const;

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("3.5");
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

test("a station gets its tick only when the sheet has left it", () => {
  const ticks = (id: keyof typeof STATES) => shown(id).filter((k) => k.startsWith("tick-"));
  expect(ticks("authentication")).toEqual([]);
  expect(ticks("admission")).toEqual(["tick-0", "tick-1"]);
  expect(ticks("stored")).toHaveLength(4);
});

test("the sheet goes along the API server and ends on top of etcd", () => {
  const at = (id: keyof typeof STATES) => scene.view(STATES[id])["sheet"]!.at!;
  const xs = (Object.keys(STATES) as (keyof typeof STATES)[]).slice(0, 6).map((id) => at(id).x);
  expect(xs).toEqual([...xs].sort((a, b) => a - b));
  expect(new Set(xs).size).toBe(6);
  expect(at("stored").z).toBeGreaterThan(at("validation").z);
});
