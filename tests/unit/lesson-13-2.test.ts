// @vitest-environment jsdom
// The scene of lesson 13.2: its steps, and the kind Backup and its object.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/13-extending/13-2-custom-resources-crds/scene";

const STEPS = [
  { id: "unknown" },
  { id: "crd" },
  { id: "object" },
  { id: "schema" },
  { id: "nothing" },
  { id: "delete" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("13.2");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("the kind is there only with its CRD", () => {
  expect(shown("unknown")).toContain("no-kind");
  for (const id of ["crd", "recap"] as const) expect(shown(id), id).toEqual(expect.arrayContaining(["crd", "mine", "group-mine"]));
});

test("a bad object is not stored, and the object goes with its CRD", () => {
  expect(shown("schema")).toContain("stamp-refused");
  for (const id of ["schema", "delete"] as const) expect(shown(id), id).not.toEqual(expect.arrayContaining(["stores"]));
  expect(shown("delete")).toContain("gone");
  expect(shown("delete")).not.toContain("nightly");
});

test("the name of the CRD is the plural and the group", async () => {
  const lines = (await loadLesson("13.2")).def.code!.lines.map((l) => l.trim());
  expect(lines).toEqual(expect.arrayContaining(["name: backups.shop.example.com", "group: shop.example.com", "plural: backups"]));
});
