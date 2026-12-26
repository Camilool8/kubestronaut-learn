// @vitest-environment jsdom
// The scene of lesson 17.1: its steps, and what the definition says.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/17-cloud-native-ecosystem/17-1-what-cloud-native-means/scene";

const STEPS = [
  { id: "word" },
  { id: "way" },
  { id: "loose" },
  { id: "five" },
  { id: "tools" },
  { id: "often" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("17.1");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("the same files go to a cloud and to your own servers", () => {
  expect(shown("way")).toEqual(expect.arrayContaining(["files", "public", "own", "pod-1", "pod-2"]));
});

test("one part is down, and the others run", () => {
  expect(shown("loose")).toEqual(expect.arrayContaining(["pod-3", "pod-4", "no-mail"]));
});

test("a good system has five words", () => {
  expect(shown("five").filter((k) => k.startsWith("s-"))).toHaveLength(5);
});
