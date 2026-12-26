// @vitest-environment jsdom
// The scene of lesson 12.1: its steps, and where the attacker stands.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/12-security/12-1-4cs-kubernetes-threat-model/scene";

const STEPS = [
  { id: "layers" },
  { id: "outside" },
  { id: "pod" },
  { id: "key" },
  { id: "node" },
  { id: "image" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("12.1");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("the four layers are there first and last, and nothing else is", () => {
  for (const id of ["layers", "recap"] as const) expect(shown(id).filter((k) => !k.startsWith("name-")).sort(), id).toEqual(["cloud", "cluster", "code", "ctr"]);
});

test("the attacker is outside only with the laptop, and has a key only when it is stolen", () => {
  for (const id of ["outside", "key"] as const) expect(shown(id), id).toContain("laptop");
  for (const id of ["pod", "node", "image"] as const) expect(shown(id), id).not.toContain("laptop");
  expect(shown("key")).toContain("key");
  expect(shown("outside")).not.toContain("key");
});
