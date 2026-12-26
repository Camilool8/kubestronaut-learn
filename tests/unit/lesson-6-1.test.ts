// @vitest-environment jsdom
// The scene of lesson 6.1: its steps, its counts, and that no Pod is there without the network plugin.
import type { FactValue } from "../../src/lessons/define";
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/06-networking-i/6-1-kubernetes-network-model-cni/scene";

const STEPS = [
  { id: "addresses", facts: { addresses: 3 } },
  { id: "near", facts: { addresses: 3 } },
  { id: "far", facts: { addresses: 3 } },
  { id: "plugin", facts: { addresses: 3 } },
  { id: "without", facts: { addresses: 0 } },
  { id: "changes", facts: { addresses: 3 } },
  { id: "recap", facts: { addresses: 3 } },
] as const;

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("6.1");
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

test("the picture has as many Pods as addresses", () => {
  for (const { id, facts: f } of STEPS) expect(shown(id).filter((k) => k.startsWith("pod-")).length, id).toBe(f.addresses);
});
