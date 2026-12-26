// @vitest-environment jsdom
// The scene of lesson 12.9: its steps, and the papers that travel with the image.
import { loadLesson } from "../../src/lessons/registry";
import { facts, scene, STATES } from "../../src/lessons/12-security/12-9-supply-chain-security/scene";

const STEPS = [
  { id: "chain" },
  { id: "digest" },
  { id: "sbom" },
  { id: "sign" },
  { id: "provenance" },
  { id: "admit" },
  { id: "recap" },
] as const;
const shown = (id: keyof typeof STATES) => Object.entries(scene.view(STATES[id])).filter(([, a]) => a.o > 0).map(([k]) => k);

test("the scene has one state per step, in order", async () => {
  const { def } = await loadLesson("12.9");
  expect(Object.keys(STATES)).toEqual(STEPS.map((s) => s.id));
  expect(def.steps.map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
});

test("the lesson shows no count", () => {
  expect(facts()).toEqual([]);
});

test("each paper stays with the image once it has it", () => {
  for (const id of ["sbom", "sign", "provenance", "recap"] as const) expect(shown(id), id).toContain("list");
  for (const id of ["sign", "provenance", "recap"] as const) expect(shown(id), id).toContain("card");
  for (const id of ["provenance", "recap"] as const) expect(shown(id), id).toContain("origin");
});

test("the image without a signature is refused, and a Pod runs only at the end", () => {
  expect(shown("admit")).toEqual(expect.arrayContaining(["name-bad", "stamp-refused"]));
  expect(shown("admit")).not.toContain("pod-web");
  expect(shown("recap")).toContain("pod-web");
});
