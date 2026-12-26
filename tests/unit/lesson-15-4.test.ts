// @vitest-environment jsdom
// The scene of lesson 15.4: its steps, and what the Pod says about itself.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/15-observability/15-4-events-conditions-health/scene";

const STEPS = [
  { id: "events" },
  { id: "warnings" },
  { id: "hour" },
  { id: "conditions" },
  { id: "ready" },
  { id: "others" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("15.4");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

const count = (id: keyof typeof STATES, start: string) => shown(id).filter((k) => k.startsWith(start)).length;

test("the events are there, and gone after an hour", () => {
  expect([count("events", "event-"), count("warnings", "event-"), count("hour", "event-")]).toEqual([4, 5, 0]);
  expect(count("hour", "old-")).toBe(5);
});

test("a Pod that is not ready has lamps that are off", () => {
  expect(count("conditions", "lamp-")).toBe(4);
  expect(shown("ready")).toEqual(expect.arrayContaining(["pod-slow", "off-3", "off-4"]));
});
