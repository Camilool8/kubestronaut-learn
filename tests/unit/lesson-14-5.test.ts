// @vitest-environment jsdom
// The scene of lesson 14.5: its steps, and who signs which certificate.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/14-operations/14-5-certificates-cluster-pki/scene";

const STEPS = [
  { id: "both" },
  { id: "ca" },
  { id: "key" },
  { id: "three" },
  { id: "year" },
  { id: "late" },
  { id: "renew" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("14.5");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("both sides show a certificate, and an old one is refused", () => {
  expect(shown("both")).toEqual(expect.arrayContaining(["shows-k", "shows-a"]));
  expect(shown("late")).toContain("stamp-refused");
  expect(shown("late")).not.toContain("card-a");
});

test("there are three CAs, and each one signs", () => {
  for (const id of ["three", "year"] as const) expect(shown(id), id).toEqual(expect.arrayContaining(["ca-main", "ca-etcd", "ca-proxy"]));
  expect(shown("year").filter((k) => k.startsWith("gives-"))).toHaveLength(3);
});
