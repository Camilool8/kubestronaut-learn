// @vitest-environment jsdom
// The scene of lesson 15.3: its steps, and which part of the request is shown.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/15-observability/15-3-traces-opentelemetry/scene";

const STEPS = [
  { id: "slow" },
  { id: "span" },
  { id: "trace" },
  { id: "header" },
  { id: "otel" },
  { id: "together" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("15.3");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

const bars = (id: keyof typeof STATES) => shown(id).filter((k) => k.startsWith("bar-")).length;

test("one span first, then the whole trace", () => {
  expect([bars("slow"), bars("span"), bars("trace"), bars("recap")]).toEqual([0, 1, 3, 3]);
});

test("each call has its own header", () => {
  expect(shown("header")).toEqual(expect.arrayContaining(["to-1", "head-1", "to-2", "head-2"]));
});

test("the apps know only the collector, not the store", () => {
  expect(shown("otel")).toEqual(expect.arrayContaining(["in-1", "in-2", "in-3", "col", "out", "store"]));
});
