// @vitest-environment jsdom
// The scene of lesson 0.10: its steps, its count, and what stands between the kubelet and a container at each of them.
import type { FactValue } from "../../src/lessons/define";
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/00-why-it-exists/0-10-containerd-cri-o-dockershim/scene";

const STEPS = [
  { id: "with-docker", facts: { between: 3 } },
  { id: "containerd", facts: { between: 1 } },
  { id: "cri-o", facts: { between: 1 } },
  { id: "removed", facts: { between: 1 } },
  { id: "same-image", facts: { between: 1 } },
  { id: "today", facts: { between: 1 } },
  { id: "recap", facts: { between: 1 } },
] as const;
const LIMITS: Record<string, { max?: number; floor?: number }> = { between: {} };

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("0.10");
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

const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o === 1).map(([k]) => k);

test("the adapter is there first, and its place is empty after 1.24", () => {
  expect(shown("with-docker")).toContain("row-dockershim");
  expect(shown("removed")).toContain("gone");
  expect(shown("removed")).not.toContain("row-dockershim");
  expect(shown("removed")).not.toContain("step-0");
});

test("both runtimes get the same image", () => {
  expect(shown("same-image")).toEqual(expect.arrayContaining(["image", "to-0", "to-1", "runner-0", "runner-1"]));
});
