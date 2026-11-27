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
  // Every actor carries its resting opacity as an attribute (the build-time scene matches the live one at rest):
  // hidden ones at 0, and no inline style.
  const actors = [...out.markup.matchAll(/<g [^>]*data-actor="[^"]+"[^>]*>/g)].map((m) => m[0]);
  expect(actors.length).toBeGreaterThan(10);
  for (const tag of actors) {
    expect(tag, tag).toMatch(/ opacity="(0|0\.55|1)"/);
    expect(tag.includes(" data-hidden")).toBe(tag.includes(' opacity="0"'));
    expect(tag).not.toMatch(/style="[^"]*opacity/);
  }
  // Labels come from the lesson text, and the stamp shows the revision.
  expect(out.markup).toContain("Deployment web");
  expect(out.markup).toContain("rev 2");
  expect(out.stickers).toEqual([
    { actor: "deploy", title: "Deployment web", sub: "replicas: 3" },
    { actor: "rs-a", title: "ReplicaSet web-7d9c4", sub: "nginx:1.27" },
    { actor: "rs-b", title: "ReplicaSet web-5f6b8", sub: "nginx:1.28" },
    // The Service lists the addresses it sends traffic to: the rolled-back Pods are new, with new addresses.
    { actor: "svc", title: "Service web", sub: "10.1.0.31, 10.1.0.32, 10.1.0.33" },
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

test("the shape primitives create nodes in the parent's own document (no global document needed)", async () => {
  const { JSDOM } = await import("jsdom");
  const { drawBox, drawDecal, drawLink, drawSticker, svgEl } = await import("../../src/engine/shapes");
  const doc = new JSDOM("<!doctype html><body></body>").window.document;
  expect((globalThis as { document?: unknown }).document).toBeUndefined();
  const g = doc.createElementNS("http://www.w3.org/2000/svg", "g") as SVGGElement;
  const box = drawBox(g, { x: 0, y: 0, z: 0, w: 1, d: 1, h: 1, kind: "pod-new" });
  const decal = drawDecal(g, "pod", 0, 0, 1, 1, 1);
  const sticker = drawSticker(g, [0, 0], [40, -30], "web", "nginx");
  const link = drawLink(g, [0, 0], [1, 1], [2, 2]);
  const circle = svgEl(g, "circle", { r: 3 });
  for (const node of [box, decal, sticker, link, circle]) {
    expect(node.ownerDocument).toBe(doc);
    expect(node.namespaceURI).toBe("http://www.w3.org/2000/svg");
    expect(node.parentNode).toBe(g);
  }
  expect(circle.getAttribute("r")).toBe("3");
});
