// @vitest-environment jsdom
// The scene of lesson 5.1: its steps, its counts, and that its values agree with the manifest.
import type { FactValue } from "../../src/lessons/define";
import { loadLesson } from "../../src/lessons/registry";
import { codeLines, facts, scene, STATES } from "../../src/lessons/05-configuration-identity/5-1-configmaps/scene";

const STEPS = [
  { id: "same", facts: { fresh: 0 } },
  { id: "variable", facts: { fresh: 0 } },
  { id: "file", facts: { fresh: 0 } },
  { id: "change", facts: { fresh: 1 } },
  { id: "restart", facts: { fresh: 2 } },
  { id: "missing", facts: { fresh: 0 } },
  { id: "recap", facts: { fresh: 2 } },
] as const;

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("5.1");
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

test("the ConfigMap in the picture holds what the manifest says at that step", async () => {
  const { def, text } = await loadLesson("5.1");
  for (const { id } of STEPS) {
    const cm = shown(id).find((k) => k === "cm-old" || k === "cm-new");
    if (!cm) continue;
    const line = (n: number) => (codeLines(STATES[id])[n] ?? def.code!.lines[n - 1]!).trim();
    const labels = text.sceneLabels;
    expect([line(6), line(7)], id).toEqual(cm === "cm-old" ? [labels.levelInfo, labels.blue] : [labels.levelDebug, labels.green]);
  }
});

test("after the change, the file is new and the variable is old", () => {
  expect(shown("change")).toEqual(expect.arrayContaining(["volume-new", "nginx-old"]));
  expect(shown("missing")).not.toContain("nginx");
});
