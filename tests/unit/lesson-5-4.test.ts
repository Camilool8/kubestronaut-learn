// @vitest-environment jsdom
// The scene of lesson 5.4: its steps, its counts, and that the manifest and the picture agree about the token.
import type { FactValue } from "../../src/lessons/define";
import { loadLesson } from "../../src/lessons/registry";
import { codeLines, facts, scene, STATES } from "../../src/lessons/05-configuration-identity/5-4-serviceaccounts-tokens/scene";

const STEPS = [
  { id: "default", facts: { accounts: 1 } },
  { id: "own", facts: { accounts: 2 } },
  { id: "token", facts: { accounts: 2 } },
  { id: "call", facts: { accounts: 2 } },
  { id: "none", facts: { accounts: 2 } },
  { id: "recap", facts: { accounts: 2 } },
] as const;

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("5.4");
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

test("the token leaves the Pod at the step that turns it off in the manifest", async () => {
  const { def } = await loadLesson("5.4");
  expect(def.code!.lines[11]).toContain("# automount");
  for (const { id } of STEPS) if (codeLines(STATES[id])[12]) expect(shown(id), id).not.toContain("key");
  expect(codeLines(STATES.none)[12]).toBe(def.code!.lines[11]!.replace("# ", ""));
  expect(shown("token")).toContain("key");
});
