// @vitest-environment jsdom
// The scene of lesson 2.4: its steps, its counts, and what each picture has.
import type { FactValue } from "../../src/lessons/define";
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/02-cluster/2-4-api-server-its-watchers/scene";

const STEPS = [
  { id: "front", facts: { writes: 0 } },
  { id: "watch", facts: { writes: 0 } },
  { id: "create", facts: { writes: 1 } },
  { id: "schedule", facts: { writes: 2 } },
  { id: "start", facts: { writes: 3 } },
  { id: "resume", facts: { writes: 3 } },
  { id: "recap", facts: { writes: 3 } },
] as const;

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("2.4");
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

test("each writer has one arrow to the API server", () => {
  const writes = (id: keyof typeof STATES) => shown(id).filter((k) => k === "asks" || k.startsWith("writes-"));
  expect([writes("create"), writes("schedule"), writes("start")]).toEqual([["asks"], ["writes-scheduler"], ["writes-kubelet"]]);
});

test("the Pod stands on the API server until the kubelet runs it, then on its node", () => {
  const at = (id: keyof typeof STATES) => scene.view(STATES[id])["pod"]!.at!;
  expect(at("create")).toEqual(at("schedule"));
  expect(at("start")).toEqual({ x: 0, y: 0, z: 0 });
});

test("only the break takes the kubelet's watch away without a request in its place", () => {
  expect(shown("resume")).toContain("broken");
  expect(shown("resume")).not.toContain("watch-kubelet");
  expect(shown("recap")).toContain("watch-kubelet");
});
