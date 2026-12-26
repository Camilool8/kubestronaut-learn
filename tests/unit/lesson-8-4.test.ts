// @vitest-environment jsdom
// The scene of lesson 8.4: its steps, and that a driver is built in first and plugged in later.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/08-storage/8-4-csi-in-tree-migration/scene";

const STEPS = [
  { id: "built-in" },
  { id: "csi" },
  { id: "parts" },
  { id: "helpers" },
  { id: "way" },
  { id: "moved" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("8.4");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("the driver is a part of the kubelet once, and plugged into it later", () => {
  expect(shown("built-in")).toContain("inside");
  for (const id of ["csi", "moved"] as const) {
    expect(shown(id), id).toEqual(expect.arrayContaining(["kubelet", "socket", "driver"]));
    expect(shown(id), id).not.toContain("inside");
  }
});

test("each node has its node part, and there is one controller part", () => {
  expect(shown("parts").filter((id) => id.startsWith("node-"))).toHaveLength(2);
  expect(shown("parts").filter((id) => id.startsWith("part-"))).toHaveLength(2);
  expect(shown("parts").filter((id) => id === "ctrl")).toHaveLength(1);
  expect(STATES.recap).toEqual(STATES.way);
});
