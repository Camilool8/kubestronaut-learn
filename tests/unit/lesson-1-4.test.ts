// @vitest-environment jsdom
// The scene of lesson 1.4: its steps, its counts, and what each picture has.
import type { FactValue } from "../../src/lessons/define";
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/01-containers/1-4-registries-distribution/scene";

const STEPS = [
  { id: "pull", facts: { copies: 1 } },
  { id: "if-not-present", facts: { copies: 1 } },
  { id: "always", facts: { copies: 1 } },
  { id: "private", facts: { copies: 1 } },
  { id: "secret", facts: { copies: 2 } },
  { id: "recap", facts: { copies: 2 } },
] as const;

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("1.4");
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

test("a node asks the registry only when its policy or an empty node makes it", () => {
  const asks = (id: keyof typeof STATES) => shown(id).filter((k) => k.startsWith("ask-"));
  expect([asks("pull"), asks("if-not-present"), asks("always"), asks("secret")]).toEqual([["ask-0"], [], ["ask-0"], ["ask-1"]]);
});

test("the nodes that have a copy are the ones counted", () => {
  for (const { id, facts: f } of STEPS) expect(shown(id).filter((k) => k.startsWith("copy-")).length, id).toBe(f.copies);
});

test("the file names a Secret only once there is one", async () => {
  const { def } = await loadLesson("1.4");
  const file = (id: keyof typeof STATES) => def.code!.lines.map((l, i) => def.codeLines!(STATES[id])[i + 1] ?? l);
  expect(file("private").join()).not.toContain("imagePullSecrets");
  expect(file("secret")).toContain("  - name: regcred");
  expect([file("if-not-present")[8], file("always")[8]]).toEqual(["    imagePullPolicy: IfNotPresent", "    imagePullPolicy: Always"]);
});
