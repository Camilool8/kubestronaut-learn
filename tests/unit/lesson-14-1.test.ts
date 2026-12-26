// @vitest-environment jsdom
// The scene of lesson 14.1: its steps, and what the machine has.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/14-operations/14-1-preparing-nodes/scene";

const STEPS = [
  { id: "bare" },
  { id: "runtime" },
  { id: "cgroups" },
  { id: "forward" },
  { id: "swap" },
  { id: "tools" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("14.1");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("with swap on there is no kubelet, and without it there is one", () => {
  expect(shown("swap")).toEqual(expect.arrayContaining(["swap", "no-kubelet"]));
  expect(shown("swap")).not.toContain("kubelet");
  for (const id of ["tools", "recap"] as const) {
    expect(shown(id), id).toEqual(expect.arrayContaining(["runtime", "kubelet", "forward", "kubeadm"]));
    expect(shown(id), id).not.toContain("swap");
  }
});
