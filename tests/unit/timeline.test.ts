import { MAX_STEP_MS, sortTimeline, timelineEnd, type Phase } from "../../src/engine/timeline";

const p = (at: number, actor: string, duration = 100): Phase => ({ at, actor, action: "enter", duration });

test("MAX_STEP_MS is 8000", () => {
  expect(MAX_STEP_MS).toBe(8000);
});

test("sortTimeline orders by at and keeps the order of phases with equal at", () => {
  const t = [p(200, "c"), p(0, "a1"), p(100, "b1"), p(0, "a2"), p(100, "b2"), p(0, "a3")];
  expect(sortTimeline(t).map((x) => x.actor)).toEqual(["a1", "a2", "a3", "b1", "b2", "c"]);
});

test("sortTimeline does not mutate its input", () => {
  const t = [p(100, "b"), p(0, "a")];
  sortTimeline(t);
  expect(t.map((x) => x.actor)).toEqual(["b", "a"]);
});

test("timelineEnd is 0 for an empty timeline", () => {
  expect(timelineEnd([])).toBe(0);
});

test("timelineEnd is the latest at + duration", () => {
  expect(timelineEnd([{ at: 100, actor: "a", action: "enter", duration: 300 }])).toBe(400);
  expect(timelineEnd([p(0, "a", 900), p(500, "b", 100)])).toBe(900);
});
