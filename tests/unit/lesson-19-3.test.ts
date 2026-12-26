// @vitest-environment jsdom
// The scene of lesson 19.3: its steps, and sheets that describe cards and needs.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/19-ai-workloads/19-3-gpus-dra-way/scene";

const STEPS = [
  { id: "say" },
  { id: "driver" },
  { id: "template" },
  { id: "found" },
  { id: "or" },
  { id: "old" },
  { id: "limits" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("19.3");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("one template, two claims, two Pods", () => {
  expect(shown("template")).toEqual(expect.arrayContaining(["tmpl", "claim-1", "claim-2", "pod-1", "pod-2"]));
});

test("an old Pod gets a claim", () => {
  expect(shown("old")).toEqual(expect.arrayContaining(["pod-l", "class", "made"]));
});
