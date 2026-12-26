// @vitest-environment jsdom
// The scene of lesson 7.4: its steps, its counts, and that the count is the number of arrows that reach db.
import type { FactValue } from "../../src/lessons/define";
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/07-networking-ii/7-4-networkpolicy/scene";

const STEPS = [
  { id: "open", facts: { callers: 2 } },
  { id: "closed", facts: { callers: 1 } },
  { id: "more", facts: { callers: 2 } },
  { id: "all", facts: { callers: 0 } },
  { id: "out", facts: { callers: 0 } },
  { id: "plugin", facts: { callers: 0 } },
  { id: "recap", facts: { callers: 1 } },
] as const;

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("7.4");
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

test("the policy in the manifest chooses db and lets api in", async () => {
  const { def } = await loadLesson("7.4");
  expect(def.code!.lines[6]).toContain("app: db");
  expect(def.code!.lines[11]).toContain("app: api");
  expect(STATES.recap).toEqual(STATES.closed);
});

test("when all is closed no arrow is left, and the way out stops at the line", () => {
  expect(shown("all").filter((k) => /-(db|stops)$/.test(k) && !/^(pod|name)-/.test(k))).toEqual([]);
  expect(shown("out")).toEqual(expect.arrayContaining(["ring-api", "dns-stops"]));
});
