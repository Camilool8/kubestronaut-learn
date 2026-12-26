// @vitest-environment jsdom
// The scene of lesson 4.8: its steps, its counts, and that they agree with the manifest.
import type { FactValue } from "../../src/lessons/define";
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/04-workloads/4-8-jobs-cronjobs/scene";

const STEPS = [
  { id: "finish", facts: { done: 1, failed: 0 } },
  { id: "parallel", facts: { done: 2, failed: 0 } },
  { id: "retry", facts: { done: 3, failed: 1 } },
  { id: "complete", facts: { done: 4, failed: 1 } },
  { id: "cron", facts: { done: 2, failed: 0 } },
  { id: "overlap", facts: { done: 1, failed: 0 } },
  { id: "recap", facts: { done: 2, failed: 0 } },
] as const;

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("4.8");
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

test("the Job is complete when as many Pods are done as the manifest asks for", async () => {
  const { def } = await loadLesson("4.8");
  const asked = Number(/completions: (\d+)/.exec(def.code!.lines.join("\n"))![1]);
  expect(facts(STATES.complete).find((f) => f.id === "done")!.value).toBe(asked);
  expect(shown("complete")).toContain("name-complete");
  expect(shown("retry")).not.toContain("name-complete");
});

test("the Pods of a finished Job stay, also the one that failed", () => {
  expect(shown("complete").filter((k) => k.startsWith("work-"))).toHaveLength(5);
});
