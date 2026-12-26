// @vitest-environment jsdom
// The scene of lesson 8.6: its steps, and that a replica takes the place of the primary.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/08-storage/8-6-running-data-on-kubernetes/scene";

const STEPS = [
  { id: "chores" },
  { id: "operator" },
  { id: "failover" },
  { id: "backup" },
  { id: "storage" },
  { id: "choose" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("8.6");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("the picture has as many Pods as the manifest asks for", async () => {
  const code = (await loadLesson("8.6")).def.code!.lines.map((l) => l.trim());
  const instances = Number(code.find((l) => l.startsWith("instances:"))!.split(":")[1]);
  for (const id of ["chores", "operator"] as const) expect(shown(id).filter((k) => k.startsWith("pod-")), id).toHaveLength(instances);
});

test("after the failover the Service goes to the second Pod", () => {
  expect(shown("failover")).toEqual(expect.arrayContaining(["no-1", "pod-2", "svc", "to-2"]));
  expect(shown("failover")).not.toContain("pod-1");
  expect(STATES.recap).toEqual(STATES.operator);
});
