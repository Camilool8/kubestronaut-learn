// @vitest-environment jsdom
// The scene of lesson 9.7: its steps, and that the claim leads to the GPU that fits.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/09-resources/9-7-dynamic-resource-allocation/scene";

const STEPS = [
  { id: "count" },
  { id: "slices" },
  { id: "claim" },
  { id: "fits" },
  { id: "share" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("9.7");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("both GPUs stay, and only the old way points at both", () => {
  for (const { id } of STEPS) expect(shown(id), id).toEqual(expect.arrayContaining(["gpu-1", "gpu-2"]));
  expect(shown("count")).toEqual(expect.arrayContaining(["to-1", "to-2"]));
  for (const id of ["claim", "fits", "share"] as const) {
    expect(shown(id), id).toContain("to-2");
    expect(shown(id), id).not.toContain("to-1");
  }
});

test("two Pods share one claim", () => {
  expect(shown("share")).toEqual(expect.arrayContaining(["claim-mid", "pod-train", "pod-test"]));
});

test("the Pod and its container name the same claim", async () => {
  const lines = (await loadLesson("9.7")).def.code!.lines;
  expect(lines.filter((l) => l.trim() === "- name: gpu")).toHaveLength(3);
  expect(lines).toContain("  name: big-gpu");
  expect(lines).toContain("    resourceClaimTemplateName: big-gpu");
});
