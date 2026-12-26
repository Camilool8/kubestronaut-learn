// @vitest-environment jsdom
// The scene of lesson 8.5: its steps, and that the new claim comes from the snapshot.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/08-storage/8-5-snapshots-expansion-populators/scene";

const STEPS = [
  { id: "snapshot" },
  { id: "addon" },
  { id: "restore" },
  { id: "sources" },
  { id: "grow" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("8.5");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("the new claim of the manifest starts from its snapshot", async () => {
  const code = (await loadLesson("8.5")).def.code!.lines.map((l) => l.trim());
  expect(code.filter((l) => l === "name: orders-monday")).toHaveLength(2);
  expect(code.filter((l) => l === "kind: VolumeSnapshot")).toHaveLength(2);
  expect(code).toContain("persistentVolumeClaimName: orders");
});

test("the Pod keeps its claim, also when it grows", () => {
  for (const id of ["snapshot", "restore", "grow"] as const) expect(shown(id), id).toEqual(expect.arrayContaining(["pod-db", "mount-db"]));
  expect(shown("grow")).not.toContain("data");
  expect(STATES.recap).toEqual(STATES.restore);
});
