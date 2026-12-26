// @vitest-environment jsdom
// The scene of lesson 10.1: its steps, and that only nodes with room get a score.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/10-scheduling/10-1-how-kube-scheduler-decides/scene";

const STEPS = [
  { id: "waiting" },
  { id: "filter" },
  { id: "score" },
  { id: "bind" },
  { id: "nobody" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("10.1");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("the full node gets no arrow and no score", () => {
  expect(shown("score")).toEqual(expect.arrayContaining(["to-2", "to-3", "name-2-score", "name-3-score", "name-1-no"]));
});

test("the Pod is on a node only after the binding", () => {
  for (const id of ["waiting", "filter", "score"] as const) expect(shown(id), id).not.toContain("pod-on");
  expect(shown("bind")).toContain("pod-on");
  expect(shown("bind")).not.toContain("pod-web");
});

test("no node has room for the big Pod", () => {
  expect(shown("nobody")).toEqual(expect.arrayContaining(["name-1-no", "name-2-no", "name-3-no", "stamp-pending"]));
});
