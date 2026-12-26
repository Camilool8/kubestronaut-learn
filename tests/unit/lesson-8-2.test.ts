// @vitest-environment jsdom
// The scene of lesson 8.2: its steps, and that the claim fits the disk.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/08-storage/8-2-persistentvolumes-claims/scene";

const STEPS = [
  { id: "outside" },
  { id: "claim" },
  { id: "mount" },
  { id: "again" },
  { id: "modes" },
  { id: "released" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("8.2");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("the claim fits the disk of the manifest", async () => {
  const code = (await loadLesson("8.2")).def.code!.lines;
  const all = (part: string) => code.filter((l) => l.includes(part)).map((l) => l.split(part)[1]!.trim());
  const [disk, claim] = all("storage: ").map((s) => parseInt(s, 10));
  expect(disk).toBeGreaterThanOrEqual(claim!);
  expect(new Set(all("storageClassName:")).size).toBe(1);
  expect(new Set(all("accessModes:")).size).toBe(1);
});

test("the recap shows the Pod with its claim", () => {
  expect(STATES.recap).toEqual(STATES.mount);
});

test("the claim is there from its own step on, until somebody deletes it", () => {
  expect(shown("outside")).not.toContain("claim");
  for (const id of ["claim", "mount", "again"] as const) expect(shown(id), id).toContain("claim");
  expect(shown("released")).not.toContain("claim");
});
