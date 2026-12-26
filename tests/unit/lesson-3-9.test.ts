// @vitest-environment jsdom
// The scene of lesson 3.9: its steps, its counts, and what each picture has.
import type { FactValue } from "../../src/lessons/define";
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/03-api-evolution/3-9-how-kubernetes-changes/scene";

const STEPS = [
  { id: "groups", facts: { behind: 3 } },
  { id: "plan", facts: { behind: 3 } },
  { id: "releases", facts: { behind: 3 } },
  { id: "support", facts: { behind: 3 } },
  { id: "skew", facts: { behind: 3 } },
  { id: "order", facts: { behind: 3 } },
  { id: "recap", facts: { behind: 3 } },
] as const;

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("3.9");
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

test("the bar has four versions, and the oldest one says when its fixes end", async () => {
  const { text } = await loadLesson("3.9");
  expect(shown("releases").filter((k) => k.startsWith("name-r"))).toHaveLength(4);
  expect(shown("support").filter((k) => k.startsWith("life-r"))).toHaveLength(4);
  expect(text.sceneLabels.ended).not.toBe(text.sceneLabels.fixes);
});

test("the API server is upgraded before the node", () => {
  expect(shown("order")).toEqual(expect.arrayContaining(["api-first", "then", "node-then"]));
});
