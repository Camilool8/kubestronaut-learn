// @vitest-environment jsdom
// The scene of lesson 12.2: its steps, and which proof the caller shows.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/12-security/12-2-authentication/scene";

const STEPS = [
  { id: "people" },
  { id: "cert" },
  { id: "stolen" },
  { id: "login" },
  { id: "leave" },
  { id: "nobody" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("12.2");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("the API server gives a name for a proof, and another one for no proof", () => {
  for (const id of ["cert", "stolen", "login", "recap"] as const) expect(shown(id), id).toEqual(expect.arrayContaining(["key", "card"]));
  expect(shown("nobody")).toEqual(expect.arrayContaining(["card", "name-anon"]));
  expect(shown("nobody")).not.toContain("key");
});

test("after ana leaves there is no new token", () => {
  expect(shown("leave")).toContain("stamp-none");
  expect(shown("leave")).not.toContain("key");
});
