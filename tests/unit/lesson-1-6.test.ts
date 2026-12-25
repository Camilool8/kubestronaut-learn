// @vitest-environment jsdom
// The scene of lesson 1.6: its steps, its counts, and what each picture has.
import type { FactValue } from "../../src/lessons/define";
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/01-containers/1-6-cgroup-v2-end-v1/scene";

const STEPS = [
  { id: "why", facts: { v2: 1 } },
  { id: "versions", facts: { v2: 1 } },
  { id: "check", facts: { v2: 1 } },
  { id: "driver", facts: { v2: 1 } },
  { id: "end-of-v1", facts: { v2: 1 } },
  { id: "fix", facts: { v2: 2 } },
  { id: "recap", facts: { v2: 2 } },
] as const;

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("1.6");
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

test("v1 has a line for each limit, v2 one line for both", () => {
  expect(shown("versions").filter((k) => k.startsWith("line-"))).toHaveLength(2);
  expect(shown("versions")).toContain("one-line");
});

test("only the kubelet of the v1 node is held back, until the node moves to v2", () => {
  expect(scene.view(STATES["end-of-v1"])["kubelet-0"]!.o).toBeLessThan(1);
  expect(shown("end-of-v1")).toEqual(expect.arrayContaining(["kubelet-1", "stopped"]));
  expect(shown("fix")).toEqual(expect.arrayContaining(["kubelet-0", "kubelet-1"]));
  expect(shown("fix")).not.toContain("stopped");
});
