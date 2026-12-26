// @vitest-environment jsdom
// The scene of lesson 15.1: its steps, and where the lines of a log are.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/15-observability/15-1-logs/scene";

const STEPS = [
  { id: "out" },
  { id: "read" },
  { id: "before" },
  { id: "sidecar" },
  { id: "gone" },
  { id: "collect" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("15.1");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("a crash gives a second file, and the first one stays", () => {
  expect(shown("before")).toEqual(expect.arrayContaining(["file", "file-2"]));
  expect(shown("out")).not.toContain("file-2");
});

test("without the Pod there is no file, and only the store keeps the logs", () => {
  expect(shown("gone")).toContain("no-pod");
  expect(shown("gone")).not.toContain("file");
  for (const id of ["collect", "recap"] as const) expect(shown(id), id).toEqual(expect.arrayContaining(["agent", "sends", "store"]));
});
