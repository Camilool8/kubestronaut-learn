// @vitest-environment jsdom
// The scene of lesson 12.4: its steps, and what the API server does with the Deployment.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/12-security/12-4-admission-control-policy-as-code/scene";

const STEPS = [
  { id: "why" },
  { id: "two" },
  { id: "policy" },
  { id: "binding" },
  { id: "refused" },
  { id: "webhook" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("12.4");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("a policy does nothing before its binding is there", () => {
  expect(shown("policy")).toContain("name-policy-off");
  expect(shown("policy")).not.toContain("binding");
  expect(shown("refused")).toEqual(expect.arrayContaining(["policy", "binding", "stamp-refused"]));
});

test("only the allowed Deployment is stored", () => {
  expect(shown("recap")).toContain("sheet-etcd");
  for (const id of ["why", "two", "policy", "binding", "refused", "webhook"] as const) expect(shown(id), id).not.toContain("sheet-etcd");
});

test("the rule and the binding belong together", async () => {
  const lines = (await loadLesson("12.4")).def.code!.lines;
  expect(lines).toContain("  name: max-replicas");
  expect(lines).toContain("  policyName: max-replicas");
});
