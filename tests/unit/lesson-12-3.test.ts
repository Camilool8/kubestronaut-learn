// @vitest-environment jsdom
// The scene of lesson 12.3: its steps, and who may list the Pods.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/12-security/12-3-authorization-rbac/scene";

const STEPS = [
  { id: "denied" },
  { id: "role" },
  { id: "binding" },
  { id: "other" },
  { id: "cluster" },
  { id: "reuse" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("12.3");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("only the RoleBinding changes the answer", () => {
  for (const id of ["denied", "role"] as const) expect(shown(id), id).toContain("stamp-denied");
  for (const id of ["binding", "recap"] as const) expect(shown(id), id).toEqual(expect.arrayContaining(["rb", "role", "stamp-allowed"]));
});

test("the right ends at the namespace, until a second binding is there", () => {
  expect(shown("other")).toContain("stamp-denied-prod");
  expect(shown("reuse")).toEqual(expect.arrayContaining(["c-role", "rb-prod", "asks-prod"]));
  expect(shown("reuse")).not.toContain("stamp-denied-prod");
});

test("the binding names the Role and the ServiceAccount", async () => {
  const lines = (await loadLesson("12.3")).def.code!.lines;
  expect(lines.filter((l) => l.includes("name: pod-reader"))).toHaveLength(2);
  expect(lines).toContain("  name: ci");
});
