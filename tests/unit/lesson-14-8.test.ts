// @vitest-environment jsdom
// The scene of lesson 14.8: its steps, and where the Pod is stopped.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/14-operations/14-8-troubleshooting-applications/scene";

const STEPS = [
  { id: "road" },
  { id: "pending" },
  { id: "image" },
  { id: "crash" },
  { id: "ready" },
  { id: "service" },
  { id: "order" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("14.8");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

const arrows = (id: keyof typeof STATES) => shown(id).filter((k) => k.startsWith("to-")).length;

test("each sick Pod gets one station further", () => {
  expect((["pending", "image", "crash", "ready"] as const).map(arrows)).toEqual([0, 1, 2, 2]);
  expect(shown("pending")).toContain("no-node");
  expect(shown("image")).toContain("no-image");
  expect(shown("crash")).toContain("no-run");
  expect(shown("ready").filter((k) => k.startsWith("no-"))).toEqual([]);
});

test("only a good way has its last arrow", () => {
  for (const id of ["road", "order", "recap"] as const) expect(arrows(id), id).toBe(3);
  expect(arrows("service")).toBe(2);
});
