// @vitest-environment jsdom
// The scene of lesson 1.1: its steps, its counts, and what each picture has.
import type { FactValue } from "../../src/lessons/define";
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/01-containers/1-1-what-container-really-is/scene";

const STEPS = [
  { id: "on-the-server", facts: { own: 0, limits: 0 } },
  { id: "own-list", facts: { own: 1, limits: 0 } },
  { id: "own-network", facts: { own: 2, limits: 0 } },
  { id: "own-files", facts: { own: 3, limits: 0 } },
  { id: "limit", facts: { own: 3, limits: 1 } },
  { id: "runc", facts: { own: 3, limits: 1 } },
  { id: "recap", facts: { own: 3, limits: 1 } },
] as const;

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("1.1");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("each step shows the counts its picture has", () => {
  for (const step of STEPS) {
    const got: FactValue[] = facts(STATES[step.id]);
    expect(Object.fromEntries(got.map((f) => [f.id, f.value])), step.id).toEqual(step.facts);
    for (const f of got) expect([f.max, f.floor], `${step.id}: ${f.id}`).toEqual([undefined, undefined]);
  }
});

const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o === 1).map(([k]) => k);

test("each thing the process gets for itself steps in front of the server's", () => {
  for (const step of STEPS) {
    expect(shown(step.id).filter((k) => k.startsWith("own-")).length, step.id).toBe(step.facts.own);
  }
  const view = scene.view(STATES["own-network"]);
  expect([view["global-processes"]!.o, view["global-network"]!.o].every((o) => o > 0 && o < 1)).toBe(true);
  expect(view["global-files"]!.o).toBe(1);
});

test("runc is there only for its own step, and the container line stays after it", () => {
  expect(shown("runc")).toEqual(expect.arrayContaining(["runc", "config", "container"]));
  expect(shown("recap")).toContain("container");
  expect(shown("recap")).not.toContain("runc");
});
