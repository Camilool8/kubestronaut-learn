// @vitest-environment jsdom
// The scene of lesson 7.2: its steps, its counts, and that the shares in the picture are the ones in the manifest.
import type { FactValue } from "../../src/lessons/define";
import { loadLesson } from "../../src/lessons/registry";
import { codeLines, facts, scene, STATES } from "../../src/lessons/07-networking-ii/7-2-gateway-api/scene";

const STEPS = [
  { id: "split", facts: { routes: 0 } },
  { id: "install", facts: { routes: 0 } },
  { id: "gateway", facts: { routes: 0 } },
  { id: "route", facts: { routes: 1 } },
  { id: "weights", facts: { routes: 1 } },
  { id: "recap", facts: { routes: 1 } },
] as const;

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("7.2");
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

test("the shares change in the step that shows two Services, and add up to 100", async () => {
  const { def } = await loadLesson("7.2");
  const weight = (line: string) => Number(/weight: (\d+)/.exec(line)![1]);
  expect([def.code!.lines[22], def.code!.lines[23]].map((l) => weight(l!))).toEqual([100, 0]);
  const lines = codeLines(STATES.weights);
  expect([weight(lines[23]!), weight(lines[24]!)]).toEqual([90, 10]);
  expect(codeLines(STATES.route)).toEqual({});
});

test("no call goes on to a Service before there is a route", () => {
  expect(shown("gateway").some((k) => k.startsWith("svc"))).toBe(false);
  expect(shown("route").some((k) => k.startsWith("svc"))).toBe(true);
});
