// @vitest-environment jsdom
// The scene of lesson 6.2: its steps, its counts, and that the list follows the Pods and the manifest follows the type.
import type { FactValue } from "../../src/lessons/define";
import { loadLesson } from "../../src/lessons/registry";
import { codeLines, facts, scene, STATES } from "../../src/lessons/06-networking-i/6-2-services-endpointslices/scene";

const STEPS = [
  { id: "moving", facts: { listed: 0 } },
  { id: "service", facts: { listed: 0 } },
  { id: "list", facts: { listed: 3 } },
  { id: "follows", facts: { listed: 3 } },
  { id: "nodeport", facts: { listed: 0 } },
  { id: "balancer", facts: { listed: 0 } },
  { id: "recap", facts: { listed: 3 } },
] as const;

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("6.2");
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

test("the list shows the new address once the Pod is replaced, and the types are in the manifest", () => {
  expect(shown("list")).toContain("list-old");
  expect(shown("follows")).toContain("list-new");
  expect(codeLines(STATES.nodeport)[6]).toBe("  type: NodePort");
  expect(codeLines(STATES.balancer)[6]).toBe("  type: LoadBalancer");
  expect(codeLines(STATES.recap)).toEqual({});
});
