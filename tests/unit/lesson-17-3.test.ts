// @vitest-environment jsdom
// The scene of lesson 17.3: its steps, and where the project stands.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/17-cloud-native-ecosystem/17-3-project-maturity/scene";

const STEPS = [
  { id: "why" },
  { id: "sandbox" },
  { id: "incubating" },
  { id: "graduated" },
  { id: "vote" },
  { id: "archived" },
  { id: "choose" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("17.3");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("the project climbs one level at a time", () => {
  const on = (id: keyof typeof STATES) => shown(id).filter((k) => /^tool-\d$/.test(k));
  expect(on("sandbox")).toEqual(["tool-1"]);
  expect(on("incubating")).toEqual(["tool-2"]);
  expect(on("graduated")).toEqual(["tool-3"]);
});

test("an archived project is outside, and its place is empty", () => {
  expect(shown("archived")).toEqual(expect.arrayContaining(["home", "no-tool", "tool-out"]));
});
