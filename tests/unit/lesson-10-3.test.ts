// @vitest-environment jsdom
// The scene of lesson 10.3: its steps, and who gets past the line around node-2.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/10-scheduling/10-3-taints-tolerations/scene";

const STEPS = [
  { id: "taint" },
  { id: "refused" },
  { id: "toleration" },
  { id: "both" },
  { id: "execute" },
  { id: "sick" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("10.3");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("the taint is there in every step", () => {
  for (const { id } of STEPS) expect(shown(id), id).toContain("fence");
});

test("a toleration only allows, and a label brings the Pod in", () => {
  expect(shown("toleration")).toEqual(expect.arrayContaining(["in-2", "to-3"]));
  expect(shown("both")).toContain("pod-batch-in");
});

test("NoExecute takes away the Pod that runs", () => {
  expect(shown("execute")).toContain("no-web");
  expect(shown("sick")).toContain("pod-in-2");
});

test("the toleration fits the taint of the command", async () => {
  const lesson = await loadLesson("10.3");
  expect(lesson.def.code!.lines.join("\n")).toContain("key: workload, operator: Equal, value: batch, effect: NoSchedule");
});
