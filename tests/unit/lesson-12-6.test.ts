// @vitest-environment jsdom
// The scene of lesson 12.6: its steps, and what is left for an attacker.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/12-security/12-6-pod-hardening/scene";

const STEPS = [
  { id: "plain" },
  { id: "user" },
  { id: "caps" },
  { id: "files" },
  { id: "calls" },
  { id: "userns" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("12.6");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("the rights of root are there until they are dropped", () => {
  for (const id of ["plain", "user"] as const) expect(shown(id), id).toEqual(expect.arrayContaining(["key-1", "key-2", "key-3"]));
  for (const id of ["caps", "files", "calls", "recap"] as const) expect(shown(id).filter((k) => k.startsWith("key-")), id).toEqual([]);
});

test("the manifest passes Restricted", async () => {
  const lines = (await loadLesson("12.6")).def.code!.lines.map((l) => l.trim());
  expect(lines).toEqual(expect.arrayContaining(["runAsNonRoot: true", "type: RuntimeDefault", "allowPrivilegeEscalation: false", 'drop: ["ALL"]']));
});
