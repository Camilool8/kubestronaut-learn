// @vitest-environment jsdom
// The scene of lesson 0.9: its steps, its count, and what is plugged in at each of them.
import type { FactValue } from "../../src/lessons/define";
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/00-why-it-exists/0-9-oci-cri-cni-csi/scene";

const STEPS = [
  { id: "oci", facts: { standards: 1 } },
  { id: "built-in", facts: { standards: 1 } },
  { id: "cri", facts: { standards: 2 } },
  { id: "cni-csi", facts: { standards: 4 } },
  { id: "recap", facts: { standards: 4 } },
] as const;
const LIMITS: Record<string, { max?: number; floor?: number }> = { standards: {} };

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("0.9");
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

test("the runtime is part of the kubelet first, and plugged into a socket after that", () => {
  expect(shown("built-in")).toEqual(expect.arrayContaining(["kubelet", "inside"]));
  expect(shown("built-in")).not.toContain("socket");
  expect(shown("cri")).toEqual(expect.arrayContaining(["kubelet", "socket", "runtime", "other"]));
});

test("every socket of the server has a part in it", () => {
  const n = (prefix: string) => shown("cni-csi").filter((k) => k.startsWith(prefix)).length;
  expect([n("socket-"), n("part-")]).toEqual([3, 3]);
});
