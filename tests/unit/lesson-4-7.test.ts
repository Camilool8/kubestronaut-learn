// @vitest-environment jsdom
// The scene of lesson 4.7: its steps, its counts, and which nodes have a Pod.
import type { FactValue } from "../../src/lessons/define";
import { loadLesson } from "../../src/lessons/registry";
import { codeLines, facts, scene, STATES } from "../../src/lessons/04-workloads/4-7-daemonsets-static-pods/scene";

const STEPS = [
  { id: "each", facts: { nodes: 2, agents: 2 } },
  { id: "joins", facts: { nodes: 3, agents: 3 } },
  { id: "taint", facts: { nodes: 4, agents: 3 } },
  { id: "tolerates", facts: { nodes: 4, agents: 4 } },
  { id: "static", facts: { nodes: 1, agents: 0 } },
  { id: "mirror", facts: { nodes: 1, agents: 0 } },
  { id: "recap", facts: { nodes: 4, agents: 4 } },
] as const;

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("4.7");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("each step shows the counts its picture has", () => {
  for (const step of STEPS) {
    const got: FactValue[] = facts(STATES[step.id]);
    expect(Object.fromEntries(got.map((f) => [f.id, f.value])), step.id).toEqual(step.facts);
  }
});

const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the control plane node gets a Pod only with the toleration, and keeps its taint", () => {
  expect(shown("taint")).toContain("tag");
  expect(shown("taint")).not.toContain("pod-0");
  expect(shown("tolerates")).toEqual(expect.arrayContaining(["tag", "pod-0"]));
  expect(Object.keys(codeLines(STATES.taint))).toEqual(["14", "15", "16"]);
  expect(codeLines(STATES.tolerates)).toEqual({});
});

test("the static Pod is there without the API server", () => {
  expect(shown("static")).toContain("pod-static");
  expect(shown("static")).not.toContain("api");
  expect(shown("mirror")).toEqual(expect.arrayContaining(["pod-static", "api", "pod-mirror"]));
});
