// @vitest-environment jsdom
// The scene of lesson 7.3: its steps, its counts, and that the days start again when the certificate is renewed.
import type { FactValue } from "../../src/lessons/define";
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/07-networking-ii/7-3-tls-cert-manager/scene";

const STEPS = [
  { id: "expires", facts: { days: 0 } },
  { id: "manager", facts: { days: 0 } },
  { id: "issuer", facts: { days: 0 } },
  { id: "certificate", facts: { days: 90 } },
  { id: "renews", facts: { days: 90 } },
  { id: "ingress", facts: { days: 90 } },
  { id: "recap", facts: { days: 90 } },
] as const;

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("7.3");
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

test("cert-manager is there in every step after the certificate expired", () => {
  expect(shown("expires")).not.toContain("ctrl");
  for (const id of ["manager", "issuer", "certificate", "renews", "ingress", "recap"] as const) expect(shown(id), id).toContain("ctrl");
});
