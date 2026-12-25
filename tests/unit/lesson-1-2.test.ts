// @vitest-environment jsdom
// The scene of lesson 1.2: its steps, its counts, and what each picture has.
import type { FactValue } from "../../src/lessons/define";
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/01-containers/1-2-images-layers-tags-digests/scene";

const STEPS = [
  { id: "layers", facts: { images: 1 } },
  { id: "name", facts: { images: 1 } },
  { id: "manifest", facts: { images: 1 } },
  { id: "digest", facts: { images: 1 } },
  { id: "shared", facts: { images: 2 } },
  { id: "tag-moves", facts: { images: 2 } },
  { id: "pin", facts: { images: 2 } },
  { id: "recap", facts: { images: 2 } },
] as const;

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("1.2");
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

test("two images on the server are four layers, and only the missing one travels", () => {
  expect(shown("shared").filter((k) => /^(shared|top)-/.test(k)).length).toBe(4);
  expect(scene.view(STATES.digest)["top-1"]!.at).not.toEqual({ x: 0, y: 0, z: 0 });
  expect(scene.view(STATES.shared)["top-1"]!.at).toEqual({ x: 0, y: 0, z: 0 });
});

test("the tag moves to the new manifest, and the digest points at the old one", () => {
  expect(scene.view(STATES["tag-moves"]).moving!.at).toEqual({ x: 0, y: 0, z: 0 });
  expect(shown("tag-moves")).not.toContain("to-old");
  expect(shown("pin")).toEqual(expect.arrayContaining(["to-new", "to-old"]));
  expect(scene.view(STATES.pin).old!.lit).toBe(true);
});
