// @vitest-environment jsdom
// The scene of lesson 3.8: its steps, its counts, and what each picture has.
import type { FactValue } from "../../src/lessons/define";
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/03-api-evolution/3-8-finalizers-owner-references/scene";

const STEPS = [
  { id: "owners", facts: { ending: 0 } },
  { id: "cascade", facts: { ending: 4 } },
  { id: "orphan", facts: { ending: 0 } },
  { id: "finalizer", facts: { ending: 0 } },
  { id: "waiting", facts: { ending: 1 } },
  { id: "released", facts: { ending: 1 } },
  { id: "recap", facts: { ending: 0 } },
] as const;

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("3.8");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("each step shows the counts its picture has", () => {
  for (const step of STEPS) {
    const got: FactValue[] = facts(STATES[step.id]);
    expect(Object.fromEntries(got.map((f) => [f.id, f.value])), step.id).toEqual(step.facts);
  }
});

const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("without its owner, the ReplicaSet goes away or stays, and its Pods with it", () => {
  const set = ["rs", "pod-0", "pod-1", "pod-2"];
  for (const id of ["cascade", "orphan"] as const) {
    expect(shown(id)).toEqual(expect.arrayContaining(set));
    expect(shown(id)).not.toContain("deploy");
  }
  expect(shown("cascade")).toContain("gc");
  expect(shown("orphan")).not.toContain("gc");
});

test("the claim keeps its finalizer for as long as the Pod is there", () => {
  const both = (id: keyof typeof STATES) => ["pod-writer", "tag"].map((k) => shown(id).includes(k));
  expect([both("finalizer"), both("waiting"), both("released")]).toEqual([[true, true], [true, true], [false, false]]);
});
