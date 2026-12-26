// @vitest-environment jsdom
// The scene of lesson 20.6: its steps, and four jobs, and a wall.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/20-ai-agents-operations/20-6-cncf-agent-projects/scene";

const STEPS = [
  { id: "jobs" },
  { id: "find" },
  { id: "why" },
  { id: "build" },
  { id: "code" },
  { id: "sandbox" },
  { id: "wall" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("20.6");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("two Pods share the slab of the kernel", () => {
  expect(shown("code")).toEqual(expect.arrayContaining(["slab", "pod-a", "pod-b", "script"]));
});

test("only the runtime draws a wall", () => {
  expect(shown("wall")).toEqual(expect.arrayContaining(["ring", "pod-in"]));
  expect(shown("sandbox")).not.toContain("ring");
});
