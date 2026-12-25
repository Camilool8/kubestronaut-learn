// @vitest-environment jsdom
// The scene of lesson 2.6: its steps, its counts, and what each picture has.
import type { FactValue } from "../../src/lessons/define";
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/02-cluster/2-6-node/scene";

const STEPS = [
  { id: "joins", facts: { ready: 2 } },
  { id: "heartbeat", facts: { ready: 2 } },
  { id: "status", facts: { ready: 2 } },
  { id: "silence", facts: { ready: 2 } },
  { id: "not-ready", facts: { ready: 1 } },
  { id: "replaced", facts: { ready: 1 } },
  { id: "recap", facts: { ready: 1 } },
] as const;

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("2.6");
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

test("node 1 stays Ready while the cluster waits, and is NotReady only after that", () => {
  expect(shown("silence")).not.toContain("beat-0");
  expect(shown("silence")).toContain("ready-0");
  expect(shown("not-ready")).toContain("marked");
  expect(shown("not-ready")).not.toContain("ready-0");
});

test("the Pod on node 1 still runs when the node is marked, and is replaced only later", () => {
  expect(shown("not-ready")).toContain("pod-0");
  expect(shown("not-ready")).not.toContain("pod-new");
  expect(shown("replaced")).not.toContain("pod-0");
  expect(shown("replaced")).toContain("pod-new");
});
