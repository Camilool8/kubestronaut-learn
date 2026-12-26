// @vitest-environment jsdom
// The scene of lesson 20.1: its steps, and who does the work for a model.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/20-ai-agents-operations/20-1-agents-and-mcp/scene";

const STEPS = [
  { id: "text" },
  { id: "loop" },
  { id: "plug" },
  { id: "roles" },
  { id: "offers" },
  { id: "where" },
  { id: "key" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("20.1");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("a model alone has no agent, and no call to the cluster", () => {
  expect(shown("text")).toEqual(expect.arrayContaining(["model-1", "api-1"]));
  expect(shown("text")).not.toContain("agent");
  expect(shown("text")).not.toContain("does");
});

test("the key comes between the server and the cluster", () => {
  expect(shown("key")).toEqual(expect.arrayContaining(["srv-5", "key-1", "api-2"]));
});
