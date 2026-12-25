// @vitest-environment jsdom
// The scene of lesson 1.3: its steps, its counts, and what each picture has.
import type { FactValue } from "../../src/lessons/define";
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/01-containers/1-3-building-small-safe-images/scene";

const STEPS = [
  { id: "one-stage", facts: { extras: 3 } },
  { id: "two-stages", facts: { extras: 2 } },
  { id: "minimal", facts: { extras: 0 } },
  { id: "non-root", facts: { extras: 0 } },
  { id: "rebuild", facts: { extras: 0 } },
  { id: "buildpacks", facts: { extras: 0 } },
  { id: "recap", facts: { extras: 0 } },
] as const;

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("1.3");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("each step shows the counts its picture has", () => {
  for (const step of STEPS) {
    const got: FactValue[] = facts(STATES[step.id]);
    expect(Object.fromEntries(got.map((f) => [f.id, f.value])), step.id).toEqual(step.facts);
    for (const f of got) expect([f.max, f.floor], `${step.id}: ${f.id}`).toEqual([undefined, undefined]);
  }
});

const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o === 1).map(([k]) => k);

test("the image you ship holds the app and the extras that are counted", () => {
  const inside = (id: "one-stage" | "two-stages", prefix: string) => shown(id).filter((k) => k.startsWith(prefix)).length;
  expect(inside("one-stage", "one-")).toBe(4);
  expect(inside("two-stages", "final-")).toBe(3);
  expect(shown("minimal")).toEqual(["tray-small", "alone"]);
});

test("the Dockerfile grows: one stage, two stages, no extras, a user", async () => {
  const { def } = await loadLesson("1.3");
  const file = (id: keyof typeof STATES) => def.code!.lines.map((l, i) => def.codeLines!(STATES[id])[i + 1] ?? l).filter(Boolean);
  const stages = (id: keyof typeof STATES) => file(id).filter((l) => l.startsWith("FROM")).length;
  expect([stages("one-stage"), stages("two-stages"), stages("minimal")]).toEqual([1, 2, 2]);
  expect(file("minimal").some((l) => l.includes("distroless"))).toBe(true);
  expect(file("minimal").some((l) => l.startsWith("USER"))).toBe(false);
  expect(file("non-root")).toContain("USER 65532");
  for (const { id } of STEPS) expect(file(id).at(-1), id).toBe('CMD ["/app"]');
});
