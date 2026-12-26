// @vitest-environment jsdom
// The scene of lesson 4.6: its steps, its counts, and what each Pod keeps.
import type { FactValue } from "../../src/lessons/define";
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/04-workloads/4-6-statefulsets/scene";

const STEPS = [
  { id: "copies", facts: { ready: 2 } },
  { id: "numbered", facts: { ready: 1 } },
  { id: "claims", facts: { ready: 3 } },
  { id: "back", facts: { ready: 2 } },
  { id: "address", facts: { ready: 3 } },
  { id: "fewer", facts: { ready: 2 } },
  { id: "recap", facts: { ready: 3 } },
] as const;

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("4.6");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("each step shows the counts its picture has", () => {
  for (const step of STEPS) {
    const got: FactValue[] = facts(STATES[step.id]);
    expect(Object.fromEntries(got.map((f) => [f.id, f.value])), step.id).toEqual(step.facts);
  }
});

const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);
const all = (id: string) => [0, 1, 2].map((i) => `${id}-${i}`);

test("a claim stays when its Pod is replaced, and when its Pod is gone", () => {
  for (const id of ["claims", "back"] as const) expect(shown(id), id).toEqual(expect.arrayContaining(all("claim")));
  expect(shown("fewer")).toEqual(expect.arrayContaining(["claim-0", "claim-1", "claim-kept"]));
  expect(shown("back")).toEqual(expect.arrayContaining(all("mount")));
  expect(shown("fewer")).not.toContain("db-2");
  expect(shown("fewer")).not.toContain("mount-2");
});

test("the third Pod waits for the second", () => {
  expect(shown("numbered")).toContain("db-1");
  expect(shown("numbered")).not.toContain("db-2");
});
