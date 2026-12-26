// @vitest-environment jsdom
// The scene of lesson 13.1: its steps, and which part is plugged in.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/13-extending/13-1-plug-in-interfaces-together/scene";

const STEPS = [
  { id: "gaps" },
  { id: "cri" },
  { id: "cni" },
  { id: "csi" },
  { id: "devices" },
  { id: "missing" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("13.1");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("the network plugin needs the runtime, and never stands alone", () => {
  for (const id of Object.keys(STATES) as (keyof typeof STATES)[]) if (shown(id).includes("network")) expect(shown(id), id).toContain("runtime");
  expect(shown("cri")).not.toContain("network");
});

test("the Pod is only a wish before the runtime is there, and when a part is missing", () => {
  for (const id of ["gaps", "missing"] as const) {
    expect(shown(id), id).toContain("no-pod");
    expect(shown(id), id).not.toContain("pod-web");
  }
  expect(shown("recap")).toEqual(expect.arrayContaining(["pod-web", "runtime", "network", "driver", "device"]));
});
