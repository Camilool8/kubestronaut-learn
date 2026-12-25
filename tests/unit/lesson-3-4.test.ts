// @vitest-environment jsdom
// The scene of lesson 3.4: its steps, its counts, and what each picture has.
import type { FactValue } from "../../src/lessons/define";
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/03-api-evolution/3-4-api-groups-versions-discovery/scene";

const STEPS = [
  { id: "groups", facts: { groups: 3, kinds: 6 } },
  { id: "api-version", facts: { groups: 3, kinds: 6 } },
  { id: "versions", facts: { groups: 3, kinds: 6 } },
  { id: "address", facts: { groups: 3, kinds: 6 } },
  { id: "verbs", facts: { groups: 3, kinds: 6 } },
  { id: "explain", facts: { groups: 3, kinds: 6 } },
  { id: "recap", facts: { groups: 3, kinds: 6 } },
] as const;

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("3.4");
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

test("the groups and the kinds drawn are the ones counted", () => {
  const on = shown("groups");
  expect(on.filter((k) => k.startsWith("group-"))).toHaveLength(3);
  expect(on.filter((k) => /^(core|apps|batch)-\d$/.test(k))).toHaveLength(6);
});

test("the path, the verb and the explanation each have their own picture", () => {
  expect(shown("address")).toContain("path");
  expect(shown("verbs")).toContain("says-get");
  expect(shown("explain")).toContain("page");
  expect(shown("verbs")).not.toContain("path");
});
