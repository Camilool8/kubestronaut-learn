// @vitest-environment jsdom
// The scene of lesson 6.5: its steps, its counts, and that a question always comes back with an answer.
import type { FactValue } from "../../src/lessons/define";
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/06-networking-i/6-5-dns-coredns/scene";

const STEPS = [
  { id: "asks", facts: { asked: 1 } },
  { id: "file", facts: { asked: 1 } },
  { id: "spaces", facts: { asked: 2 } },
  { id: "outside", facts: { asked: 1 } },
  { id: "settings", facts: { asked: 0 } },
  { id: "recap", facts: { asked: 1 } },
] as const;

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("6.5");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("each step shows the count its picture has", () => {
  for (const step of STEPS) {
    const got: FactValue[] = facts(STATES[step.id]);
    expect(Object.fromEntries(got.map((f) => [f.id, f.value])), step.id).toEqual(step.facts);
  }
});

const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("a question to CoreDNS has an answer beside it", () => {
  for (const { id } of STEPS) expect(shown(id).includes("ask"), id).toBe(shown(id).includes("answer"));
});
