// @vitest-environment jsdom
// The scene of lesson 17.4: its steps, and who owns what, and the way of an idea.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/17-cloud-native-ecosystem/17-4-how-kubernetes-governs-itself/scene";

const STEPS = [
  { id: "own" },
  { id: "cross" },
  { id: "steer" },
  { id: "idea" },
  { id: "freeze" },
  { id: "late" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("17.4");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("each part of the code has an owner", () => {
  expect(shown("own")).toEqual(expect.arrayContaining(["sig-node", "owns-1", "code-node", "sig-net", "owns-2", "code-net"]));
});

test("an idea goes to the SIG before the plan", () => {
  expect(shown("idea")).toEqual(expect.arrayContaining(["you", "asks", "sig", "writes", "kep"]));
});

test("what is late takes the next release", () => {
  expect(shown("late")).toEqual(expect.arrayContaining(["no-seat", "seat"]));
});
