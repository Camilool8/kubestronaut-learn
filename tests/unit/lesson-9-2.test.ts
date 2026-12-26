// @vitest-environment jsdom
// The scene of lesson 9.2: its steps, and what each of the two sheets lets in.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/09-resources/9-2-limitranges-resourcequotas-pid-limits/scene";

const STEPS = [
  { id: "shared" },
  { id: "defaults" },
  { id: "max" },
  { id: "quota" },
  { id: "over" },
  { id: "pids" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("9.2");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("the Pod without numbers gets both, and the one that is too big does not get in", () => {
  expect(shown("defaults")).toEqual(expect.arrayContaining(["pod-plain", "in-request", "in-limit", "pod-in"]));
  expect(shown("max")).toContain("stamp-no");
  expect(shown("max")).not.toContain("pod-in");
});

test("four Pods fill the quota, and one more is refused", () => {
  const inside = (id: keyof typeof STATES) => shown(id).filter((k) => /^pod-q/.test(k));
  expect(inside("quota")).toHaveLength(4);
  expect(inside("over")).toEqual(inside("quota"));
  expect(shown("quota")).not.toContain("stamp-no");
  expect(shown("over")).toContain("stamp-no");
});
