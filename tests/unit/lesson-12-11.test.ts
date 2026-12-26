// @vitest-environment jsdom
// The scene of lesson 12.11: its steps, and the three doors of the cluster.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/12-security/12-11-cluster-hardening-compliance/scene";

const STEPS = [
  { id: "doors" },
  { id: "api" },
  { id: "kubelet" },
  { id: "etcd" },
  { id: "bench" },
  { id: "versions" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("12.11");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("the three doors are there in every step but the one about versions", () => {
  for (const id of ["doors", "api", "kubelet", "etcd", "bench", "recap"] as const) expect(shown(id), id).toEqual(expect.arrayContaining(["api", "kubelet", "etcd"]));
  expect(shown("versions").filter((k) => /^version-\d$/.test(k))).toHaveLength(4);
});

test("the stranger is stopped at both doors", () => {
  expect(shown("api")).toContain("stamp-api");
  expect(shown("kubelet")).toContain("stamp-kubelet");
});
