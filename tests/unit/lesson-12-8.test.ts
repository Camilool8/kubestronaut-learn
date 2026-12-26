// @vitest-environment jsdom
// The scene of lesson 12.8: its steps, and what the two teams still share.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/12-security/12-8-isolation-multi-tenancy/scene";

const STEPS = [
  { id: "shared" },
  { id: "namespaces" },
  { id: "network" },
  { id: "sandbox" },
  { id: "nodes" },
  { id: "clusters" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("12.8");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("they share the node, then the API server, then nothing", () => {
  for (const id of ["shared", "namespaces", "network", "sandbox"] as const) expect(shown(id), id).toEqual(expect.arrayContaining(["api", "node"]));
  expect(shown("nodes")).toEqual(expect.arrayContaining(["api", "node-1", "node-2"]));
  for (const id of ["clusters", "recap"] as const) {
    expect(shown(id), id).toEqual(expect.arrayContaining(["api-1", "api-2", "node-1", "node-2"]));
    expect(shown(id), id).not.toContain("api");
  }
});

test("the Pod asks for the RuntimeClass by its name", async () => {
  const lines = (await loadLesson("12.8")).def.code!.lines;
  expect(lines).toContain("  name: sandboxed");
  expect(lines).toContain("  runtimeClassName: sandboxed");
});
