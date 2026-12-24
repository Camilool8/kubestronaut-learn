// @vitest-environment node
import { staticScene } from "../../src/engine/static";
import type { SceneScript } from "../../src/engine/scene";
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
    // The opening's large Pod, hidden here.
    { actor: "closer-pod-label", title: "Pod, open", sub: "" },
    { actor: "closer-nginx-label", title: "nginx", sub: "" },
    { actor: "closer-label", title: "Pod, closed", sub: "nginx inside" },
  ]);
});

test("the viewBox is the whole scene from declared geometry, whatever build leaves on the svg", async () => {
  // A build that never touches the viewBox (as the example in docs/LESSONS.md): the page without JavaScript still frames every
  // step's actors, stickers included, not a default 100-unit box.
  const { resource } = await import("../../src/engine/builders");
  const { setOpacity } = await import("../../src/engine/scene");
  const box = { x: 0, y: 0, z: 0, w: 3, d: 3, h: 0.5 };
  const far = { ...box, x: 12 };
  const script: SceneScript<number> = {
    labelKeys: [],
    build(root) {
      return new Map([
        ["a", resource(root, { kind: "controller", at: box, size: box, sticker: { title: "Deployment web", offset: [-40, -40] } })],
        ["b", resource(root, { kind: "set", at: far, size: far })],
      ]);
    },
    view: (n) => ({ a: { o: 1 }, b: { o: n > 0 ? 1 : 0 } }),
    render(actors, n) {
      setOpacity(actors.get("a")!, 1);
      setOpacity(actors.get("b")!, n > 0 ? 1 : 0);
    },
    plan: () => [],
    reduce: (s) => s,
  };
  const [x, y, w, h] = staticScene(script, 0, {}, [0, 1]).viewBox.split(" ").map(Number) as [number, number, number, number];
  // b (shown only at step 2) stands 12 tiles along x: about 416 units right of a, and a's sticker sits left of a.
  expect(w).toBeGreaterThan(416);
  expect(x).toBeLessThan(-40);
  expect(h).toBeGreaterThan(0);
  expect(staticScene(script, 0, {}, [0]).viewBox.split(" ").map(Number)[2]).toBeLessThan(w - 300);
  void y;
});

test("never runs the scene's effects hook (the build-time scene has no clock)", async () => {
  const { def, text } = await loadLesson("4.4");
  const effects = vi.fn();
  staticScene({ ...def.scene, effects }, def.steps[1]!.state, text.sceneLabels);
  expect(effects).not.toHaveBeenCalled();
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
  const box = drawBox(g, { x: 0, y: 0, z: 0, w: 1, d: 1, h: 1, kind: "pod" });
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
