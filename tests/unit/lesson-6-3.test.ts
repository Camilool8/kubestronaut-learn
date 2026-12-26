// @vitest-environment jsdom
// The scene of lesson 6.3: its steps, its counts, and that every call with an answer goes to the web Pod.
import type { FactValue } from "../../src/lessons/define";
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/06-networking-i/6-3-kube-proxy-iptables-nftables-ipvs/scene";

const STEPS = [
  { id: "nobody", facts: { proxies: 0 } },
  { id: "writes", facts: { proxies: 1 } },
  { id: "changes", facts: { proxies: 1 } },
  { id: "iptables", facts: { proxies: 1 } },
  { id: "nftables", facts: { proxies: 1 } },
  { id: "plugin", facts: { proxies: 0 } },
  { id: "recap", facts: { proxies: 1 } },
] as const;

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("6.3");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("each step shows the count its picture has", () => {
  for (const step of STEPS) {
    const got: FactValue[] = facts(STATES[step.id]);
    expect(Object.fromEntries(got.map((f) => [f.id, f.value])), step.id).toEqual(step.facts);
  }
});

const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("a call reaches the web Pod through the rules, or through the plugin when there is no kube-proxy", () => {
  for (const id of ["changes", "iptables", "nftables"] as const) expect(shown(id), id).toEqual(expect.arrayContaining(["asks", "sheet-0", "leaves", "pod-web"]));
  expect(shown("plugin")).toContain("straight");
  expect(shown("plugin")).not.toContain("sheet-0");
  expect(shown("nobody")).not.toContain("pod-web");
});
