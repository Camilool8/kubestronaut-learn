// @vitest-environment jsdom
// The scene of lesson 4.5: its steps, its counts, and which Pods the Service sends traffic to.
import type { FactValue } from "../../src/lessons/define";
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/04-workloads/4-5-deployment-strategies/scene";

const STEPS = [
  { id: "rolling", facts: { served: 3, fresh: 1 } },
  { id: "recreate", facts: { served: 0, fresh: 0 } },
  { id: "beside", facts: { served: 3, fresh: 0 } },
  { id: "switch", facts: { served: 3, fresh: 3 } },
  { id: "canary", facts: { served: 5, fresh: 1 } },
  { id: "wider", facts: { served: 5, fresh: 3 } },
  { id: "recap", facts: { served: 5, fresh: 1 } },
] as const;

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("4.5");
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
const pods = (id: keyof typeof STATES) => shown(id).filter((k) => k.startsWith("pod-"));

test("the switch moves the traffic and touches no Pod", () => {
  expect(pods("switch")).toEqual(pods("beside"));
  expect(shown("beside")).toContain("picks-v1");
  expect(shown("beside")).not.toContain("picks-v2");
  expect(shown("switch")).toContain("picks-v2");
  expect(shown("switch")).not.toContain("picks-v1");
});

test("the Service has no Pod to pick while Recreate stops the old ones", () => {
  expect(shown("recreate").filter((k) => k.startsWith("picks-"))).toEqual([]);
});
