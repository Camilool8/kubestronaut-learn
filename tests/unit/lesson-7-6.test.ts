// @vitest-environment jsdom
// The scene of lesson 7.6: its steps, and that the picture closes what the manifest closes.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/07-networking-ii/7-6-egress-multi-cluster-multi-network/scene";

const STEPS = [
  { id: "leaving" },
  { id: "limit" },
  { id: "fixed" },
  { id: "name" },
  { id: "clusters" },
  { id: "network" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("7.6");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("the manifest opens names and one range, and nothing else", async () => {
  const { def } = await loadLesson("7.6");
  const code = def.code!.lines;
  expect(code[7]).toContain("Egress");
  expect(code.filter((l) => l.includes("port: 53"))).toHaveLength(2);
  expect(code.filter((l) => l.includes("ipBlock"))).toHaveLength(1);
});

test("the policy lets one call out and stops the other one", () => {
  expect(shown("limit")).toEqual(expect.arrayContaining(["ring", "out-one", "other-stops"]));
  expect(shown("leaving")).not.toContain("ring");
});

test("both nodes send their calls through the egress gateway, also in the recap", () => {
  expect(shown("fixed")).toEqual(expect.arrayContaining(["node-1", "node-2", "gateway", "gw-out"]));
  expect(STATES.recap).toEqual(STATES.fixed);
});
