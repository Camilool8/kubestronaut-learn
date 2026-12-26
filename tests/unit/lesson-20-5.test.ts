// @vitest-environment jsdom
// The scene of lesson 20.5: its steps, and three kinds of tools.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/20-ai-agents-operations/20-5-open-source-clis-servers/scene";

const STEPS = [
  { id: "kinds" },
  { id: "command" },
  { id: "server" },
  { id: "gitops" },
  { id: "console" },
  { id: "look" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("20.5");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("a command has its model beside it, and a server does not", () => {
  expect(shown("command")).toEqual(expect.arrayContaining(["agent-1", "model"]));
  expect(shown("server")).not.toContain("model");
});

test("with GitOps there is no call to the API server", () => {
  expect(shown("gitops")).toEqual(expect.arrayContaining(["git", "who", "flux"]));
  expect(shown("gitops")).not.toContain("api");
  expect(shown("gitops")).not.toContain("api-2");
});
