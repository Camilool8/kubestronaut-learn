// @vitest-environment jsdom
// The scene of lesson 17.6: its steps, and the five exams.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/17-cloud-native-ecosystem/17-6-certifications-kubestronaut-path/scene";

const STEPS = [
  { id: "choose" },
  { id: "work" },
  { id: "order" },
  { id: "clock" },
  { id: "learn" },
  { id: "star" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("17.6");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("two exams are sheets, three are laptops, and together they are five", () => {
  expect(shown("choose").filter((k) => k.startsWith("ex-"))).toHaveLength(2);
  expect(shown("work").filter((k) => k.startsWith("lab-"))).toHaveLength(3);
  expect(shown("star").filter((k) => k.startsWith("in-"))).toHaveLength(5);
});

test("the sixth exam is not there yet", () => {
  expect(shown("star")).toContain("no-net");
});
