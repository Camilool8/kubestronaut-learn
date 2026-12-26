// @vitest-environment jsdom
// The scene of lesson 12.5: its steps, and how far each Pod gets.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/12-security/12-5-pod-security-standards-admission/scene";

const STEPS = [
  { id: "levels" },
  { id: "pods" },
  { id: "labels" },
  { id: "refused" },
  { id: "warned" },
  { id: "deploy" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("12.5");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("three levels, and three Pods in them", () => {
  for (const id of ["pods", "recap"] as const) expect(shown(id), id).toEqual(expect.arrayContaining(["wide", "middle", "narrow", "pod-root", "pod-web", "pod-app"]));
});

test("the namespace keeps its two labels", () => {
  for (const id of ["labels", "refused", "warned", "deploy"] as const) expect(shown(id), id).toEqual(expect.arrayContaining(["plot", "tag-1", "tag-2"]));
});

test("the refused Deployment has no Pod", () => {
  expect(shown("deploy")).toContain("no-pod");
  expect(shown("deploy").filter((k) => k.startsWith("pod-"))).toEqual([]);
});
