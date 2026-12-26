// @vitest-environment jsdom
// The scene of lesson 17.5: its steps, and the questions behind the number.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/17-cloud-native-ecosystem/17-5-adoption-by-numbers/scene";

const STEPS = [
  { id: "head" },
  { id: "who" },
  { id: "what" },
  { id: "small" },
  { id: "time" },
  { id: "bad" },
  { id: "other" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("17.5");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("one number becomes three answers, and then three years", () => {
  expect(shown("head").filter((k) => !k.startsWith("name-"))).toEqual(["head"]);
  for (const [id, bars] of [["what", "w-"], ["time", "t-"], ["bad", "b-"]] as const) {
    expect(shown(id).filter((k) => k.startsWith(bars)), id).toHaveLength(3);
  }
});
