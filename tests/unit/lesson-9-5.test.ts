// @vitest-environment jsdom
// The scene of lesson 9.5: its steps, and who removes a Pod, the kubelet or the kernel.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/09-resources/9-5-node-memory-swap-pressure/scene";

const STEPS = [
  { id: "promised" },
  { id: "pressure" },
  { id: "evict" },
  { id: "order" },
  { id: "kernel" },
  { id: "swap" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("9.5");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("the kubelet evicts, and the kernel kills when the kubelet is too late", () => {
  expect(shown("evict")).toEqual(expect.arrayContaining(["kubelet", "no-3", "stamp-evicted"]));
  expect(shown("kernel")).toEqual(expect.arrayContaining(["kernel", "no-3", "stamp-killed"]));
  expect(shown("kernel")).not.toContain("kubelet");
});

test("all three Pods are there until the node is out of memory", () => {
  for (const id of ["promised", "pressure"] as const) expect(shown(id).filter((k) => /^pod-\d$/.test(k)), id).toHaveLength(3);
});

test("the soft line is above the hard one", async () => {
  const code = (await loadLesson("9.5")).def.code!.lines.join("\n");
  const [hard, soft] = [...code.matchAll(/memory\.available: "?(\d+)Mi/g)].map((m) => Number(m[1]));
  expect(soft).toBeGreaterThan(hard!);
});
