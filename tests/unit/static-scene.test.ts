// @vitest-environment node
import { staticScene } from "../../src/engine/static";
import { loadLesson } from "../../src/lessons/registry";

test("renders a lesson's scene at a state without a browser, and leaves no global document behind", async () => {
  const { def, text } = await loadLesson("4.4");
  const last = def.steps[def.steps.length - 1]!.state;
  expect((globalThis as { document?: unknown }).document).toBeUndefined();
  const out = staticScene(def.scene, last, text.sceneLabels);
  expect((globalThis as { document?: unknown }).document).toBeUndefined();

  expect(out.viewBox).toMatch(/^-?[\d.]+ -?[\d.]+ [\d.]+ [\d.]+$/);
  expect(out.markup.startsWith('<g class="scene-actors')).toBe(true);
  // Six Pod slots, three ready in the last step (ReplicaSet web-7d9c4 back at three Pods).
  expect(out.markup.match(/data-pod="/g)).toHaveLength(6);
  expect(out.markup.match(/data-state="ready"/g)).toHaveLength(3);
  // Labels come from the lesson text, and the stamp shows the revision.
  expect(out.markup).toContain("Deployment web");
  expect(out.markup).toContain("rev 2");
  expect(out.stickers).toEqual([
    { actor: "deploy", title: "Deployment web", sub: "replicas: 3" },
    { actor: "rs-a", title: "ReplicaSet web-7d9c4", sub: "nginx:1.27" },
    { actor: "rs-b", title: "ReplicaSet web-5f6b8", sub: "nginx:1.28" },
  ]);
});

test("restores a document that was already there", async () => {
  const { def, text } = await loadLesson("4.4");
  const marker = { marker: true };
  (globalThis as { document?: unknown }).document = marker;
  try {
    staticScene(def.scene, def.steps[0]!.state, text.sceneLabels);
    expect((globalThis as { document?: unknown }).document).toBe(marker);
  } finally {
    delete (globalThis as { document?: unknown }).document;
  }
});
