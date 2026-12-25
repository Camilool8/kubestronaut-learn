// @vitest-environment jsdom
// The scene of lesson 2.3: its steps, its counts, and what each picture has.
import type { FactValue } from "../../src/lessons/define";
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/02-cluster/2-3-etcd-source-truth/scene";

const STEPS = [
  { id: "store", facts: { spare: 0 } },
  { id: "three", facts: { spare: 1 } },
  { id: "write", facts: { spare: 1 } },
  { id: "lose-one", facts: { spare: 0 } },
  { id: "lose-two", facts: { spare: 0 } },
  { id: "odd", facts: { spare: 1 } },
  { id: "recap", facts: { spare: 1 } },
] as const;

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("2.3");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("each step shows the counts its picture has", () => {
  for (const step of STEPS) {
    const got: FactValue[] = facts(STATES[step.id]);
    expect(Object.fromEntries(got.map((f) => [f.id, f.value])), step.id).toEqual(step.facts);
  }
});

const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o === 1).map(([k]) => k);

test("a change is stored only while more than half of the three members are up", () => {
  for (const id of ["write", "lose-one", "lose-two", "recap"] as const) {
    const up = shown(id).filter((k) => k.startsWith("member-")).length;
    expect(shown(id).includes("stored"), id).toBe(up > 1.5);
    expect(shown(id).includes("refused"), id).toBe(up <= 1.5);
  }
});

test("three members and four both keep a majority with one down", () => {
  const up = (g: number) => shown("odd").filter((k) => k.startsWith(`size-${g}-`)).length;
  expect([up(0), up(1)]).toEqual([2, 3]);
});
