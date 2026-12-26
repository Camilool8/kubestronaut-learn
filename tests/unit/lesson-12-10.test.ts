// @vitest-environment jsdom
// The scene of lesson 12.10: its steps, and who sees the attack.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/12-security/12-10-runtime-security-audit-logs-detection/scene";

const STEPS = [
  { id: "assume" },
  { id: "audit" },
  { id: "levels" },
  { id: "blind" },
  { id: "runtime" },
  { id: "respond" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("12.10");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("nobody sees the attack at first, then the audit log, then Falco too", () => {
  expect(shown("assume")).not.toContain("log");
  expect(shown("blind")).toContain("log");
  expect(shown("blind")).not.toContain("falco");
  for (const id of ["runtime", "recap"] as const) expect(shown(id), id).toEqual(expect.arrayContaining(["log", "falco", "alert"]));
});

test("the policy never writes the value of a Secret", async () => {
  const lines = (await loadLesson("12.10")).def.code!.lines.map((l) => l.trim());
  const secret = lines.indexOf('resources: ["secrets"]');
  expect(lines.slice(0, secret).filter((l) => l.startsWith("- level:")).at(-1)).toBe("- level: Metadata");
});
