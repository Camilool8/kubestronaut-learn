// @vitest-environment jsdom
// The scene of lesson 14.3: its steps, and what is stored.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/14-operations/14-3-etcd-backup-restore/scene";

const STEPS = [
  { id: "all" },
  { id: "save" },
  { id: "away" },
  { id: "after" },
  { id: "restore" },
  { id: "back" },
  { id: "members" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("14.3");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("the restore brings back web, and loses shop", () => {
  expect(shown("after")).toEqual(expect.arrayContaining(["no-web", "shop"]));
  for (const id of ["back", "recap"] as const) expect(shown(id), id).toEqual(expect.arrayContaining(["web", "no-shop"]));
});

test("the API server is stopped while the new folder is filled", () => {
  expect(shown("restore")).toEqual(expect.arrayContaining(["no-api", "new-etcd", "file"]));
  expect(shown("restore")).not.toContain("api");
});

test("three members lose the same object", () => {
  expect(shown("members")).toEqual(expect.arrayContaining(["etcd", "etcd-2", "etcd-3", "no-web"]));
});
