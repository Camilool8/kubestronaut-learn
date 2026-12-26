// @vitest-environment jsdom
// The scene of lesson 5.5: its steps, its counts, and that the arrow goes to the cluster the file names.
import type { FactValue } from "../../src/lessons/define";
import { loadLesson } from "../../src/lessons/registry";
import { codeLines, facts, scene, STATES } from "../../src/lessons/05-configuration-identity/5-5-kubeconfig-contexts-kuberc/scene";

const STEPS = [
  { id: "file", facts: { clusters: 1 } },
  { id: "context", facts: { clusters: 1 } },
  { id: "current", facts: { clusters: 2 } },
  { id: "switch", facts: { clusters: 2 } },
  { id: "careful", facts: { clusters: 1 } },
  { id: "kuberc", facts: { clusters: 0 } },
  { id: "recap", facts: { clusters: 2 } },
] as const;

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("5.5");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("each step shows the count its picture has", () => {
  for (const step of STEPS) {
    const got: FactValue[] = facts(STATES[step.id]);
    expect(Object.fromEntries(got.map((f) => [f.id, f.value])), step.id).toEqual(step.facts);
  }
});

const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the command goes to the cluster of the context in use", async () => {
  const { def } = await loadLesson("5.5");
  for (const id of ["current", "switch", "recap"] as const) {
    const line = codeLines(STATES[id])[25] ?? def.code!.lines[24]!;
    expect(shown(id).filter((k) => k.startsWith("calls-")), id).toEqual([`calls-${line.replace("current-context: ", "")}`]);
  }
});
