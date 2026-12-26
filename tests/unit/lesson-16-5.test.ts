// @vitest-environment jsdom
// The scene of lesson 16.5: its steps, and how many Pods are new.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/16-delivery-platform-engineering/16-5-progressive-delivery/scene";

const STEPS = [
  { id: "all" },
  { id: "rollout" },
  { id: "few" },
  { id: "more" },
  { id: "judge" },
  { id: "share" },
  { id: "both" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("16.5");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

const count = (id: keyof typeof STATES, from: number, to: number) =>
  shown(id).filter((k) => k.startsWith("pod-") && Number(k.slice(4)) >= from && Number(k.slice(4)) <= to).length;
const pods = (id: keyof typeof STATES) => [count(id, 1, 5), count(id, 6, 10)];

test("old and new Pods follow the weight of the step", () => {
  expect(pods("all")).toEqual([0, 5]);
  expect(pods("rollout")).toEqual([5, 0]);
  expect(pods("few")).toEqual([4, 1]);
  expect(pods("more")).toEqual([2, 3]);
});

test("after a bad analysis, all old Pods are back", () => {
  expect(pods("judge")).toEqual([5, 0]);
  expect(shown("judge")).toEqual(expect.arrayContaining(["errors", "no-6", "stamp-stop"]));
});

test("blue/green runs both versions in full", () => {
  expect(pods("both")).toEqual([4, 4]);
});
