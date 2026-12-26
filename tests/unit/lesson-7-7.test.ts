// @vitest-environment jsdom
// The scene of lesson 7.7: its steps, and that the program takes the place of the rules.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/07-networking-ii/7-7-ebpf-networking-network-observability/scene";

const STEPS = [
  { id: "path" },
  { id: "ebpf" },
  { id: "agent" },
  { id: "lookup" },
  { id: "identity" },
  { id: "hubble" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("7.7");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("the program stands where the rules stood, on the same call", () => {
  const rules = shown("path"), program = shown("ebpf");
  expect(rules.filter((k) => k.startsWith("sheet-"))).toHaveLength(3);
  expect(program.filter((k) => k.startsWith("sheet-"))).toEqual([]);
  for (const id of ["kernel", "pod-web", "pod-api", "asks", "leaves"]) {
    expect(rules, id).toContain(id);
    expect(program, id).toContain(id);
  }
});

test("the program looks in the map, also in the recap", () => {
  expect(shown("lookup")).toEqual(expect.arrayContaining(["program", "map", "looks"]));
  expect(STATES.recap).toEqual(STATES.lookup);
});
