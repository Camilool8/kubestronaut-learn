// @vitest-environment jsdom
// The scene of lesson 0.8: its steps, its count, and where the project stands at each of them.
import type { FactValue } from "../../src/lessons/define";
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/00-why-it-exists/0-8-orchestration-wars/scene";

const STEPS = [
  { id: "three-ways", facts: { added: 0 } },
  { id: "cost-of-choice", facts: { added: 0 } },
  { id: "converge", facts: { added: 4 } },
  { id: "certified", facts: { added: 4 } },
  { id: "docker-after", facts: { added: 4 } },
  { id: "recap", facts: { added: 4 } },
] as const;
const LIMITS: Record<string, { max?: number; floor?: number }> = { added: {} };

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("0.8");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("each step shows the counts its picture has", () => {
  for (const step of STEPS) {
    const got: FactValue[] = facts(STATES[step.id]);
    expect(Object.fromEntries(got.map((f) => [f.id, f.value])), step.id).toEqual(step.facts);
    for (const f of got) expect({ max: f.max, floor: f.floor }, `${step.id}: ${f.id}`).toEqual({ max: LIMITS[f.id]?.max, floor: LIMITS[f.id]?.floor });
  }
});

const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o === 1).map(([k]) => k);

test("a setup is written once, for the system above it, and has to be written again for the others", () => {
  expect(shown("cost-of-choice").filter((k) => k.startsWith("setup"))).toEqual(["setup-0", "setup-1", "setup-2"]);
  expect(scene.view(STATES["cost-of-choice"])["setup-0"]!.lit).toBe(true);
});

test("every company that points to Kubernetes is counted", () => {
  expect(shown("converge").filter((k) => k.startsWith("join-"))).toHaveLength(4);
});

test("Docker's image stands between the laptop and Kubernetes", () => {
  expect(shown("docker-after")).toEqual(expect.arrayContaining(["laptop", "image", "project"]));
});
