// @vitest-environment jsdom
// The scene of lesson 9.4: its steps, and where the line of the limit goes.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/09-resources/9-4-pod-level-resources/scene";

const STEPS = [
  { id: "each" },
  { id: "shared" },
  { id: "reserved" },
  { id: "both" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("9.4");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("the numbers are on the Pod and not on a container", async () => {
  const lines = (await loadLesson("9.4")).def.code!.lines;
  expect(lines).toContain("  resources:");
  expect(lines.filter((l) => l.includes("resources:"))).toHaveLength(1);
});

test("first a line for each container, then one for both", () => {
  const lines = (id: keyof typeof STATES) => shown(id).filter((k) => k.startsWith("line-")).sort();
  expect(lines("each")).toEqual(["line-app", "line-logs"]);
  expect(lines("shared")).toEqual(["line-both"]);
  expect(lines("both")).toEqual(["line-both", "line-logs"]);
});
