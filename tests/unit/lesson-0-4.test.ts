// @vitest-environment jsdom
// The scene of lesson 0.4: its steps, its counts, and where the image is at each of them.
import type { FactValue } from "../../src/lessons/define";
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/00-why-it-exists/0-4-docker-makes-containers-usable/scene";

const STEPS = [
  { id: "by-hand", facts: { copies: 0, layers: 0 } },
  { id: "image", facts: { copies: 1, layers: 3 } },
  { id: "build", facts: { copies: 1, layers: 3 } },
  { id: "registry", facts: { copies: 2, layers: 3 } },
  { id: "run-anywhere", facts: { copies: 3, layers: 3 } },
  { id: "recap", facts: { copies: 3, layers: 3 } },
] as const;
const LIMITS: Record<string, { max?: number; floor?: number }> = { copies: {}, layers: {} };

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("0.4");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("each step shows the counts its picture has", () => {
  for (const step of STEPS) {
    const got: FactValue[] = facts(STATES[step.id]);
    expect(Object.fromEntries(got.map((f) => [f.id, f.value])), step.id).toEqual(step.facts);
    for (const f of got) expect({ max: f.max, floor: f.floor }, `${step.id}: ${f.id}`).toEqual({ max: LIMITS[f.id]?.max, floor: LIMITS[f.id]?.floor });
  }
});

test("the server's image waits on the registry, then comes down to the server", () => {
  const at = (id: keyof typeof STATES) => scene.view(STATES[id])["image-server"]!;
  expect(at("registry").o).toBe(1);
  expect(at("registry").at!.z).toBeGreaterThan(0);
  expect(at("run-anywhere").at).toEqual({ x: 0, y: 0, z: 0 });
  expect(scene.view(STATES["run-anywhere"])["image-registry"]!.o).toBe(1); // the registry keeps its copy
});

test("the file is missing on the server only until the image brings it", () => {
  const shown = (id: keyof typeof STATES, actor: string) => scene.view(STATES[id])[actor]!.o === 1;
  expect([shown("by-hand", "missing"), shown("by-hand", "files-server")]).toEqual([true, false]);
  expect([shown("run-anywhere", "missing"), shown("run-anywhere", "files-server")]).toEqual([false, true]);
});
