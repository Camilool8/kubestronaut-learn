// @vitest-environment jsdom
// The scene of lesson 9.1: its steps, and that the ground and the line around it stay the same two things.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/09-resources/9-1-requests-limits-qos-classes/scene";

const STEPS = [
  { id: "numbers" },
  { id: "scheduler" },
  { id: "full" },
  { id: "cpu" },
  { id: "memory" },
  { id: "qos" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("9.1");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("the manifest has both numbers for CPU and for memory", async () => {
  const code = (await loadLesson("9.1")).def.code!.lines.join("\n");
  for (const word of ["requests:", "limits:"]) expect(code, word).toContain(word);
  for (const word of ["cpu:", "memory:"]) expect(code.split(word), word).toHaveLength(3);
});

test("the third place is free until the node is full", () => {
  expect(shown("scheduler")).toContain("place-3");
  expect(shown("scheduler")).not.toContain("pod-3");
  expect(shown("full")).toEqual(expect.arrayContaining(["pod-3", "pod-big", "stamp-pending"]));
});

test("only the memory limit takes the Pod away", () => {
  expect(shown("cpu")).toEqual(expect.arrayContaining(["limit", "request", "pod-web"]));
  expect(shown("memory")).toEqual(expect.arrayContaining(["limit", "request", "no-web"]));
  expect(shown("memory")).not.toContain("pod-web");
});

test("Guaranteed has one line, Burstable two and BestEffort none", () => {
  const lines = shown("qos").filter((id) => /-(request|limit)$/.test(id));
  expect(lines.sort()).toEqual(["one-request", "two-limit", "two-request"]);
});
