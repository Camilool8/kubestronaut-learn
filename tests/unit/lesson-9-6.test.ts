// @vitest-environment jsdom
// The scene of lesson 9.6: its steps, and that the eight CPUs stay and only their use changes.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/09-resources/9-6-resource-managers-numa/scene";

const STEPS = [
  { id: "shared" },
  { id: "own" },
  { id: "halves" },
  { id: "near" },
  { id: "refused" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("9.6");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("the CPUs are there in every step", () => {
  for (const { id } of STEPS) expect(shown(id), id).toEqual(expect.arrayContaining(["cores-own", "cores-left", "cores-right"]));
});

test("the memory is far first and near later", () => {
  expect(shown("halves")).toContain("far");
  expect(shown("halves")).not.toContain("close");
  expect(shown("near")).toContain("close");
  expect(shown("near")).not.toContain("far");
});

test("the Pod asks for whole CPUs, with the limit the same", async () => {
  const code = (await loadLesson("9.6")).def.code!.lines.join("\n");
  expect(code.split('cpu: "2", memory: 1Gi')).toHaveLength(3);
});
