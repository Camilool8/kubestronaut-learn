// @vitest-environment jsdom
// The scene of lesson 18.5: its steps, and more than one place.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/18-architecture-patterns/18-5-multi-cluster-edge-vms/scene";

const STEPS = [
  { id: "region" },
  { id: "same" },
  { id: "name" },
  { id: "edge" },
  { id: "offline" },
  { id: "vm" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("18.5");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("one region is gone, and the other answers", () => {
  expect(shown("region")).toEqual(expect.arrayContaining(["no-1", "no-2", "pod-3", "pod-4"]));
});

test("a store without a network keeps its Pods", () => {
  expect(shown("offline")).toEqual(expect.arrayContaining(["stamp-cut", "site", "pod-7", "pod-8"]));
});

test("the virtual machine is in a Pod", () => {
  expect(shown("vm")).toEqual(expect.arrayContaining(["pod-vm", "vm"]));
});
