// @vitest-environment jsdom
// The scene of lesson 12.7: its steps, and who can read the Secret.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/12-security/12-7-secrets-done-right/scene";

const STEPS = [
  { id: "base64" },
  { id: "etcd" },
  { id: "encrypt" },
  { id: "kms" },
  { id: "pods" },
  { id: "outside" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("12.7");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("etcd is open only before the encryption", () => {
  expect(shown("etcd")).toContain("sheet-open");
  for (const id of ["encrypt", "kms", "pods", "outside", "recap"] as const) {
    expect(shown(id), id).toContain("sheet-locked");
    expect(shown(id), id).not.toContain("sheet-open");
  }
});

test("the key moves out to the key service", () => {
  expect(shown("encrypt")).toContain("key");
  for (const id of ["kms", "recap"] as const) {
    expect(shown(id), id).toEqual(expect.arrayContaining(["service", "key-out"]));
    expect(shown(id), id).not.toContain("key");
  }
});

test("identity is the last provider, so that new Secrets are locked", async () => {
  const lines = (await loadLesson("12.7")).def.code!.lines.map((l) => l.trim());
  expect(lines.indexOf("- kms:")).toBeLessThan(lines.indexOf("- identity: {}"));
});
