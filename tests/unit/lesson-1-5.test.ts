// @vitest-environment jsdom
// The scene of lesson 1.5: its steps, its counts, and what each picture has.
import type { FactValue } from "../../src/lessons/define";
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/01-containers/1-5-runtimes-on-node/scene";

const STEPS = [
  { id: "asks", facts: { running: 0 } },
  { id: "sandbox", facts: { running: 0 } },
  { id: "files", facts: { running: 0 } },
  { id: "runc", facts: { running: 1 } },
  { id: "runtime-class", facts: { running: 2 } },
  { id: "recap", facts: { running: 1 } },
] as const;

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("1.5");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("each step shows the counts its picture has", () => {
  for (const step of STEPS) {
    const got: FactValue[] = facts(STATES[step.id]);
    expect(Object.fromEntries(got.map((f) => [f.id, f.value])), step.id).toEqual(step.facts);
  }
});

const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o === 1).map(([k]) => k);

test("the containers in the picture are the ones counted", () => {
  for (const { id, facts: f } of STEPS) expect(shown(id).filter((k) => k === "container" || k.startsWith("end-")).length, id).toBe(f.running);
});

test("the sandbox fills up in order: network, files, container", () => {
  const inside = (id: keyof typeof STATES) => shown(id).filter((k) => ["network", "files", "container"].includes(k)).sort();
  expect([inside("sandbox"), inside("files"), inside("runc")]).toEqual([["network"], ["files", "network"], ["container", "files", "network"]]);
});
