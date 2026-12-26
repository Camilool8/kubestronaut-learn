// @vitest-environment jsdom
// The scene of lesson 17.2: its steps, and who does what around a project.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/17-cloud-native-ecosystem/17-2-how-cncf-works/scene";

const STEPS = [
  { id: "gift" },
  { id: "money" },
  { id: "seats" },
  { id: "tags" },
  { id: "users" },
  { id: "code" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("17.2");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("the people who pay are not in the picture with the code", () => {
  expect(shown("money")).toEqual(expect.arrayContaining(["members", "board", "budget"]));
  expect(shown("code")).toEqual(expect.arrayContaining(["crew", "writes", "wheel-r"]));
  expect(shown("code")).not.toContain("board");
});

test("four groups choose the TOC", () => {
  expect(shown("seats").filter((k) => k.startsWith("by-"))).toHaveLength(4);
});
