// @vitest-environment jsdom
// The scene of lesson 8.1: its steps, and that the volume stays when a container goes and goes with the Pod.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/08-storage/8-1-volumes/scene";

const STEPS = [
  { id: "lost" },
  { id: "emptydir" },
  { id: "image" },
  { id: "hostpath" },
  { id: "gone" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("8.1");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("the manifest mounts each volume that it names", async () => {
  const code = (await loadLesson("8.1")).def.code!.lines.join("\n");
  for (const name of ["orders", "files"]) expect(code.split(`name: ${name}`), name).toHaveLength(3);
});

test("the Pod is gone in one step only, and the recap has the volume again", () => {
  expect(shown("gone")).not.toContain("pod-open");
  for (const id of ["lost", "emptydir", "image", "recap"] as const) expect(shown(id), id).toContain("pod-open");
  expect(STATES.recap).toEqual(STATES.emptydir);
});
