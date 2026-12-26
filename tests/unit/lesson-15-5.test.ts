// @vitest-environment jsdom
// The scene of lesson 15.5: its steps, and who gets a message, and when.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/15-observability/15-5-alerts-slos-platform-kpis/scene";

const STEPS = [
  { id: "rule" },
  { id: "noise" },
  { id: "wait" },
  { id: "symptoms" },
  { id: "goal" },
  { id: "budget" },
  { id: "team" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("15.5");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("short peaks send messages only until Alertmanager stands in between", () => {
  expect(shown("noise")).toEqual(expect.arrayContaining(["chart-blips", "sends"]));
  for (const id of ["wait", "recap"] as const) {
    expect(shown(id), id).toEqual(expect.arrayContaining(["to-am", "am", "from-am"]));
    expect(shown(id), id).not.toContain("sends");
  }
});

test("the budget is there, and then it is used", () => {
  expect(shown("goal")).toEqual(expect.arrayContaining(["month", "budget"]));
  expect(shown("budget")).toContain("no-budget");
  expect(shown("budget")).not.toContain("budget");
});
