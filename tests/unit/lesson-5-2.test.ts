// @vitest-environment jsdom
// The scene of lesson 5.2: its steps, its counts, and that the password in base64 is the one in plain text.
import type { FactValue } from "../../src/lessons/define";
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/05-configuration-identity/5-2-secrets/scene";

const STEPS = [
  { id: "use", facts: { ways: 2 } },
  { id: "encoded", facts: { ways: 1 } },
  { id: "who", facts: { ways: 2 } },
  { id: "etcd", facts: { ways: 1 } },
  { id: "encrypted", facts: { ways: 0 } },
  { id: "recap", facts: { ways: 2 } },
] as const;

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("5.2");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("each step shows the count its picture has", () => {
  for (const step of STEPS) {
    const got: FactValue[] = facts(STATES[step.id]);
    expect(Object.fromEntries(got.map((f) => [f.id, f.value])), step.id).toEqual(step.facts);
  }
});

test("the plain password in the picture is the one in the manifest, decoded", async () => {
  const { def, text } = await loadLesson("5.2");
  const encoded = /password: (\S+)/.exec(def.code!.lines.join("\n"))![1]!;
  expect(text.sceneLabels.encoded).toBe(`password: ${encoded}`);
  expect(text.sceneLabels.plain).toBe(`password: ${atob(encoded)}`);
});

const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("etcd shows the password until there is a key", () => {
  expect(shown("etcd")).toContain("etcd-plain");
  expect(shown("etcd")).not.toContain("key");
  expect(shown("encrypted")).toEqual(expect.arrayContaining(["key", "etcd-hidden"]));
});
