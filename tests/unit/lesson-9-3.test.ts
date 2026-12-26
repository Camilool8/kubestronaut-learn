// @vitest-environment jsdom
// The scene of lesson 9.3: its steps, and that the Pod is the same one before and after.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/09-resources/9-3-in-place-pod-resize/scene";

const STEPS = [
  { id: "before" },
  { id: "ask" },
  { id: "status" },
  { id: "memory" },
  { id: "room" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("9.3");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("only the old way has a new Pod", () => {
  expect(shown("before")).toEqual(expect.arrayContaining(["no-old", "pod-new"]));
  for (const id of ["ask", "status", "memory"] as const) {
    expect(shown(id), id).toContain("pod-api");
    expect(shown(id), id).not.toContain("pod-new");
  }
});

test("only the change of memory restarts the container, as the manifest says", async () => {
  const code = (await loadLesson("9.3")).def.code!.lines.join("\n");
  expect(code).toContain("resourceName: cpu, restartPolicy: NotRequired");
  expect(code).toContain("resourceName: memory, restartPolicy: RestartContainer");
  expect(shown("status")).not.toContain("stamp-again");
  expect(shown("memory")).toContain("stamp-again");
});
