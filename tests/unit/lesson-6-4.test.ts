// @vitest-environment jsdom
// The scene of lesson 6.4: its steps, its counts, and that each arrow is a Pod that may answer.
import type { FactValue } from "../../src/lessons/define";
import { loadLesson } from "../../src/lessons/registry";
import { codeLines, facts, scene, STATES } from "../../src/lessons/06-networking-i/6-4-traffic-locality/scene";

const STEPS = [
  { id: "any", facts: { may: 3 } },
  { id: "zone", facts: { may: 2 } },
  { id: "node", facts: { may: 1 } },
  { id: "strict", facts: { may: 0 } },
  { id: "recap", facts: { may: 2 } },
] as const;

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("6.4");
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

test("there is one arrow for each Pod that may answer, and each choice is in the manifest", () => {
  for (const { id, facts: f } of STEPS) expect(shown(id).filter((k) => /^to-\d$/.test(k)).length, id).toBe(f.may);
  expect(Object.values({ ...codeLines(STATES.zone) })).toEqual(["  trafficDistribution: PreferSameZone"]);
  expect(Object.values({ ...codeLines(STATES.node) })).toEqual(["  trafficDistribution: PreferSameNode"]);
  expect(Object.values({ ...codeLines(STATES.strict) })).toEqual(["  internalTrafficPolicy: Local"]);
});
