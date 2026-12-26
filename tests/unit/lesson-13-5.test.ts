// @vitest-environment jsdom
// The scene of lesson 13.5: its steps, and who makes the database.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/13-extending/13-5-platform-apis/scene";

const STEPS = [
  { id: "tickets" },
  { id: "api" },
  { id: "controller" },
  { id: "compose" },
  { id: "free" },
  { id: "cost" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("13.5");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("three teams are asked only before the platform is there", () => {
  for (const id of Object.keys(STATES) as (keyof typeof STATES)[]) expect(shown(id).includes("team-1"), id).toBe(id === "tickets");
});

test("the controller and Crossplane make the same three things", () => {
  for (const id of ["controller", "compose", "recap"] as const) expect(shown(id), id).toEqual(expect.arrayContaining(["secret", "policy", "cloud"]));
  expect(shown("compose")).not.toContain("ctrl");
});
