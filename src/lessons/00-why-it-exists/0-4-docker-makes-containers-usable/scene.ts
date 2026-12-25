import { app, caption, card, floor, image, imageLayer, imageLayers, laptop, link, lit, region, registry, server, solid } from "../../../engine/builders";
import { leftOf, rightOf, seen, type Box } from "../../../engine/layout";
import { note } from "../../../engine/outlines";
import { place, setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 0.4 scene: one app on its way from a laptop, on the left, to a server, on the right. The app and its files are
 * packed into an image, drawn large in the middle; then the same image, small, goes to a registry and down to the server.
 */
export interface ImageState {
  picture: "by-hand" | "image" | "build" | "registry" | "run";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  "by-hand": { picture: "by-hand" },
  image: { picture: "image" },
  build: { picture: "build" },
  registry: { picture: "registry" },
  "run-anywhere": { picture: "run" },
  recap: { picture: "run" },
} satisfies Record<string, ImageState>;

const COPIES: Record<ImageState["picture"], number> = { "by-hand": 0, image: 1, build: 1, registry: 2, run: 3 };
/** The facts: how many copies of the image there are, and the layers in it. */
export const facts = (s: ImageState) => [
  { id: "copies", value: COPIES[s.picture] },
  { id: "layers", value: s.picture === "by-hand" ? 0 : 3 },
];

/* ---------------------------------------------------------------- layout (grid tiles) */

const MACHINE = { w: 3.7, d: 3.3, h: 0.36 };
const LAPTOP = seen(-4.6, 1.6, MACHINE);
const SERVER = seen(4.6, 1.6, MACHINE);
const REGISTRY = seen(0, -4, { w: 3, d: 2, h: 0.75 });
const APP = { w: 1, d: 1, h: 0.62 };
/** On a machine: the container along the back, the image in front of it. */
const wallOn = (m: Box) => ({ at: { x: m.x + 0.75, y: m.y + 0.4, z: m.h }, size: { w: 2.7, d: 1.35 } });
const appOn = (m: Box): Box => ({ x: m.x + 0.95, y: m.y + 0.58, z: m.h, ...APP });
const filesOn = (m: Box) => ({ x: m.x + 2.25, y: m.y + 0.58, z: m.h });
const SMALL = { w: 1.15, d: 1.15, h: 0.17 };
const GAP = 0.06;
const imageOn = (m: Box) => ({ x: m.x + 0.4, y: m.y + 1.95, z: m.h });
const STORED = { x: REGISTRY.x + (REGISTRY.w - SMALL.w) / 2, y: REGISTRY.y + (REGISTRY.d - SMALL.d) / 2, z: REGISTRY.h };
const top = (at: { x: number; y: number; z: number }): Box => imageLayers(at, SMALL, GAP)[2]!;

/** A point as it looks: `across` and `down` from the centre, just above the floor. */
const point = (across: number, down: number): Pt3 => {
  const { x, y } = seen(across, down, { w: 0, d: 0, h: 0 });
  return [x, y, 0.1];
};

/** The image drawn large, its layers apart. */
const LARGE = seen(2.9, 1.3, { w: 2.5, d: 2.5, h: 0.32 });
const LAYERS = imageLayers(LARGE, LARGE, 0.42);
/** What goes into it, on its left. */
const LOOSE_APP = seen(-3.3, -0.75, APP);
const LOOSE_FILES = seen(-3.3, 1.55, { w: 1, d: 1, h: 0.1 });
const SHEET = note(2);
const DOCKERFILE = seen(-3.5, 0.5, { w: SHEET.w, d: SHEET.d, h: 0.08 });

const LABEL_KEYS = ["laptop", "server", "container", "files", "missing", "app", "image", "libs", "system", "dockerfile", "registry"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });

  actors.set("registry", registry(root, { at: REGISTRY, size: REGISTRY, sticker: { title: label("registry"), offset: [40, -40], anchor: rightOf(REGISTRY) } }));
  actors.set("laptop", laptop(root, { at: LAPTOP, size: LAPTOP, sticker: { title: label("laptop"), offset: [-20, 76], anchor: [LAPTOP.x + 1.4, LAPTOP.y + LAPTOP.d, LAPTOP.h] } }));
  actors.set("server", server(root, { at: SERVER, size: SERVER, sticker: { title: label("server"), offset: [30, 60], anchor: [SERVER.x + SERVER.w, SERVER.y + 2.4, SERVER.h] } }));

  for (const [name, m] of [["laptop", LAPTOP], ["server", SERVER]] as const) {
    const wall = wallOn(m);
    actors.set(`container-${name}`, region(root, { ...wall, line: "dotted", fill: true }));
    actors.set(`app-${name}`, app(root, { at: appOn(m), size: APP }));
    actors.set(`files-${name}`, card(root, { sign: "files", at: filesOn(m) }));
  }
  const gap = filesOn(SERVER);
  actors.set("missing", region(root, { at: gap, size: { w: 1, d: 1 }, line: "dashed", sticker: { title: label("missing"), offset: [40, -50], anchor: [gap.x + 1, gap.y + 0.2, gap.z] } }));
  const corner = wallOn(SERVER);
  actors.set("name-container", caption(root, { title: label("container"), anchor: [corner.at.x + corner.size.w, corner.at.y + 0.3, SERVER.h], offset: [40, -50] }));
  const left = wallOn(LAPTOP);
  actors.set("name-container-laptop", caption(root, { title: label("container"), anchor: [left.at.x, left.at.y + left.size.d - 0.2, LAPTOP.h], offset: [-50, -70] }));
  const card1 = filesOn(LAPTOP);
  actors.set("name-files", caption(root, { title: label("files"), anchor: [card1.x + 0.95, card1.y + 0.9, card1.z + 0.1], offset: [40, 50] }));

  // The large image and what goes into it.
  actors.set("loose-app", app(root, { at: LOOSE_APP, size: APP, sticker: { title: label("app"), offset: [-40, -50], anchor: leftOf(LOOSE_APP) } }));
  actors.set("loose-files", card(root, { sign: "files", at: LOOSE_FILES, sticker: { title: label("files"), offset: [-40, 40], anchor: leftOf(LOOSE_FILES) } }));
  actors.set("dockerfile", solid(root, { kind: "chip", cls: "dockerfile", at: DOCKERFILE, h: DOCKERFILE.h, shape: SHEET, marks: SHEET.marks, sticker: { title: label("dockerfile"), offset: [-30, -60], anchor: [DOCKERFILE.x + 0.1, DOCKERFILE.y + 1.2, DOCKERFILE.h] } }));
  actors.set("pack", link(root, point(-1.1, 0.4), point(0.1, 0.4), { style: "call", cls: "link" }));
  LAYERS.forEach((b, i) => actors.set(`layer-${i}`, imageLayer(root, { at: b, size: b, top: i === 2 })));
  (["system", "libs", "app"] as const).forEach((k, i) => actors.set(`name-layer-${i}`, caption(root, { title: label(k), anchor: rightOf(LAYERS[i]!), offset: [40, i === 0 ? 24 : -14] })));
  actors.set("name-image", caption(root, { title: label("image"), anchor: rightOf(LAYERS[2]!), offset: [40, -50] }));

  // The small copies. The server's starts on the registry and travels down.
  actors.set("push", link(root, point(-0.7, 1.5), point(-0.35, -1.5), { style: "call", cls: "link" }));
  actors.set("pull", link(root, point(1, 1), point(1.1, -1.5), { style: "call", cls: "link" }));
  const mine = imageOn(LAPTOP);
  actors.set("image-laptop", image(root, { at: mine, size: SMALL, gap: GAP }));
  actors.set("name-small", caption(root, { title: label("image"), anchor: leftOf(top(mine)), offset: [-40, -60] }));
  actors.set("image-registry", image(root, { at: STORED, size: SMALL, gap: GAP }));
  actors.set("image-server", image(root, { at: imageOn(SERVER), size: SMALL, gap: GAP }));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const LARGE_IMAGE = ["layer-0", "layer-1", "layer-2", "pack"];
const STORE = ["laptop", "image-laptop", "registry", "image-registry", "image-server", "name-small"];
const HOLDS: Record<ImageState["picture"], readonly string[]> = {
  "by-hand": ["laptop", "server", "container-laptop", "app-laptop", "files-laptop", "container-server", "app-server", "missing", "name-files", "name-container-laptop"],
  image: [...LARGE_IMAGE, "loose-app", "loose-files", "name-image"],
  build: [...LARGE_IMAGE, "dockerfile", "name-layer-0", "name-layer-1", "name-layer-2"],
  registry: [...STORE, "push"],
  run: [...STORE, "server", "pull", "container-server", "app-server", "files-server", "name-container"],
};
const LIGHTS: Partial<Record<ImageState["picture"], readonly string[]>> = {
  "by-hand": ["missing"],
  image: ["layer-0", "layer-1", "layer-2"],
  build: ["dockerfile"],
  registry: ["registry"],
  run: ["container-server"],
};
const ACTORS = [...new Set(Object.values(HOLDS).flat())];
/** From the server back to the registry, where its copy waits. */
const WAITING = { x: STORED.x - imageOn(SERVER).x, y: STORED.y - imageOn(SERVER).y, z: STORED.z - imageOn(SERVER).z };

function view(s: ImageState): Record<string, ActorView> {
  const p = s.picture;
  return Object.fromEntries(
    ACTORS.map((id) => [
      id,
      { o: HOLDS[p].includes(id) ? 1 : 0, lit: LIGHTS[p]?.includes(id) ?? false, ...(id === "image-server" ? { at: p === "run" ? { x: 0, y: 0, z: 0 } : WAITING } : {}) },
    ]),
  );
}

function render(actors: Map<string, SVGGElement>, s: ImageState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    if (a.at) place(el, a.at);
    lit(el, !!a.lit);
  }
}

export const scene: SceneScript<ImageState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<ImageState>({ view }) };
