// @vitest-environment jsdom
// The scene of lesson 14.2: its steps, and which part of the cluster is there.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/14-operations/14-2-building-cluster-with-kubeadm/scene";

const STEPS = [
  { id: "init" },
  { id: "files" },
  { id: "admin" },
  { id: "network" },
  { id: "join" },
  { id: "token" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("14.2");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("the control plane comes from the files, and stays", () => {
  for (const id of ["init", "files"] as const) expect(shown(id), id).not.toContain("api");
  for (const id of ["admin", "network", "join", "token", "recap"] as const) expect(shown(id), id).toEqual(expect.arrayContaining(["api", "etcd", "sched", "cm"]));
});

test("a Pod of yours runs only after the network and the worker are there", () => {
  expect(shown("recap")).toEqual(expect.arrayContaining(["worker", "pod-app"]));
  for (const id of ["init", "files", "admin", "network", "join", "token"] as const) expect(shown(id), id).not.toContain("pod-app");
});
