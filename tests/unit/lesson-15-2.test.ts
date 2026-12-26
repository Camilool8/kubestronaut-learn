// @vitest-environment jsdom
// The scene of lesson 15.2: its steps, and who has which numbers.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/15-observability/15-2-metrics/scene";

const STEPS = [
  { id: "now" },
  { id: "history" },
  { id: "scrape" },
  { id: "rate" },
  { id: "state" },
  { id: "labels" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("15.2");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("metrics-server has one value, and Prometheus has a history", () => {
  for (const id of ["now", "history"] as const) {
    expect(shown(id), id).toEqual(expect.arrayContaining(["ms", "chart-now"]));
    expect(shown(id), id).not.toContain("prom");
  }
  for (const id of ["scrape", "recap"] as const) expect(shown(id), id).toEqual(expect.arrayContaining(["prom", "chart-past"]));
});

test("numbers about objects come from kube-state-metrics, not from the Pods", () => {
  expect(shown("state")).toEqual(expect.arrayContaining(["web", "ksm", "watches", "asks"]));
  expect(shown("state").filter((k) => k.startsWith("pod-"))).toEqual([]);
});
