// @vitest-environment jsdom
// The scene of lesson 7.5: its steps, its counts, and that a count is the number of proxies you see.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/07-networking-ii/7-5-service-mesh-encryption/scene";

const STEPS = [
  { id: "plain", facts: { proxies: 0 } },
  { id: "mtls", facts: { proxies: 0 } },
  { id: "mesh", facts: { proxies: 2 } },
  { id: "sidecar", facts: { proxies: 2 } },
  { id: "ambient", facts: { proxies: 2 } },
  { id: "without", facts: { proxies: 0 } },
  { id: "recap", facts: { proxies: 2 } },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("7.5");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("each step shows the count its picture has", () => {
  for (const step of STEPS) expect(facts(STATES[step.id]), step.id).toEqual([{ id: "proxies", value: step.facts.proxies }]);
});

test("the count is the number of proxies in the picture", () => {
  for (const step of STEPS) {
    const seen = shown(step.id).filter((k) => /^(proxy|side|nodeproxy)-\d$/.test(k)).length;
    expect(seen, step.id).toBe(step.facts.proxies);
  }
});

test("without a mesh, the network plugin stands where the proxy of the node stood", () => {
  expect(shown("without")).toEqual(expect.arrayContaining(["plugin-1", "plugin-2"]));
  expect(STATES.recap).toEqual(STATES.mesh);
});
