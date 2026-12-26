// @vitest-environment jsdom
// The scene of lesson 19.2: its steps, and cards that somebody has to count.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/19-ai-workloads/19-2-gpus-device-plugins/scene";

const STEPS = [
  { id: "blind" },
  { id: "plugin" },
  { id: "ask" },
  { id: "alone" },
  { id: "share" },
  { id: "which" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("19.2");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("the plugin comes after the cards", () => {
  expect(shown("blind")).toEqual(expect.arrayContaining(["gpu-1", "gpu-2"]));
  expect(shown("blind")).not.toContain("pod-plug");
  expect(shown("plugin")).toContain("pod-plug");
});

test("two cards, two Pods, and a third one outside", () => {
  expect(shown("alone").filter((k) => k.startsWith("pod-"))).toHaveLength(3);
  expect(shown("alone").filter((k) => k.startsWith("gpu-"))).toHaveLength(2);
});
