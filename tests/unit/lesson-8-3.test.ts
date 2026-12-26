// @vitest-environment jsdom
// The scene of lesson 8.3: its steps, and that the disk comes with the Pod.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/08-storage/8-3-storageclasses-dynamic-provisioning/scene";

const STEPS = [
  { id: "hand" },
  { id: "klass" },
  { id: "waits" },
  { id: "made" },
  { id: "default" },
  { id: "reclaim" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("8.3");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("the claim names the class of the manifest", async () => {
  const code = (await loadLesson("8.3")).def.code!.lines.map((l) => l.trim());
  expect(code).toContain("name: keep");
  expect(code).toContain("storageClassName: keep");
});

test("there is no disk before a Pod uses the claim", () => {
  expect(shown("waits")).not.toContain("disk");
  expect(shown("waits")).not.toContain("pod-db");
  expect(shown("made")).toEqual(expect.arrayContaining(["pod-db", "claim", "disk"]));
  expect(STATES.recap).toEqual(STATES.made);
});
