import { app, caption, card, chip, floor, image, imageLayer, imageLayers, link, lit, region, registry, server, solid } from "../../../engine/builders";
import { leftOf, rightOf, seen, type Box, type Offset } from "../../../engine/layout";
import { note } from "../../../engine/outlines";
import { place, setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 1.2 scene: lesson 0.4's image, taken apart. Its three layers, its name in a registry, the manifest that lists
 * the layers, and a server that keeps each layer once; then two manifests, and a tag that moves between them while a
 * digest stays with the first.
 */
export interface NamesState {
  picture: "layers" | "name" | "manifest" | "digest" | "shared" | "moved" | "pinned";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  layers: { picture: "layers" },
  name: { picture: "name" },
  manifest: { picture: "manifest" },
  digest: { picture: "digest" },
  shared: { picture: "shared" },
  "tag-moves": { picture: "moved" },
  pin: { picture: "pinned" },
  recap: { picture: "pinned" },
} satisfies Record<string, NamesState>;

type Picture = NamesState["picture"];
/** The fact: how many images the picture is about. */
export const facts = (s: NamesState) => [{ id: "images", value: ["shared", "moved", "pinned"].includes(s.picture) ? 2 : 1 }];

/* ---------------------------------------------------------------- layout (grid tiles) */

/** A point on the floor as it looks: `across` and `down` from the centre. */
const point = (across: number, down: number): Pt3 => {
  const { x, y } = seen(across, down, { w: 0, d: 0, h: 0 });
  return [x, y, 0.1];
};

const TILE = { w: 2.4, d: 2.4, h: 0.3 };
const LEFT = imageLayers(seen(-3, 1.2, TILE), TILE, 0.42);
const RIGHT = imageLayers(seen(4.4, 1.2, TILE), TILE, 0.42);
const WALL = seen(4, 0.6, { w: 3.2, d: 2, h: 0 });
const APP = { w: 1, d: 1, h: 0.62 };

const REGISTRY = seen(0, 0.6, { w: 4.2, d: 3, h: 0.75 });
const STORED = { x: REGISTRY.x + 0.5, y: REGISTRY.y + 0.7, z: REGISTRY.h };
const STORED_SIZE = { w: 1.5, d: 1.5, h: 0.2 };

const SHEET = note(1.8);
const FLAT = { w: SHEET.w, d: SHEET.d, h: 0.08 };
const MANIFEST = seen(-1, 0.6, FLAT);
const TAG_AT = seen(-5.4, 0.6, { w: 1, d: 0.6, h: 0.1 });

const SERVER = seen(-1.2, 1.6, { w: 5.4, d: 3.8, h: 0.36 });
const STORE = seen(5.8, -3, { w: 3, d: 2, h: 0.75 });
const WIDE = { w: 3.6, d: 1.9, h: 0.28 };
const BASE = { x: SERVER.x + 0.9, y: SERVER.y + 0.7, z: SERVER.h };
const SHARED = [0, 1].map((i): Box => ({ ...BASE, z: BASE.z + i * (WIDE.h + 0.1), ...WIDE }));
const ON = BASE.z + 2 * (WIDE.h + 0.1);
const HALF = { w: 1.65, d: 1.9, h: 0.28 };
const TOPS: Box[] = [{ x: BASE.x, y: BASE.y, z: ON, ...HALF }, { x: BASE.x + WIDE.w - HALF.w, y: BASE.y, z: ON, ...HALF }];

const OLD = seen(3, -2.4, FLAT);
const NEW = seen(3, 3, FLAT);
/** The tag beside each of the two manifests. */
const TAG_NEW = seen(-1.2, 3, { w: 1, d: 0.6, h: 0.1 });
const TAG_OLD = seen(-1.2, -2.4, { w: 1, d: 0.6, h: 0.1 });

const LABEL_KEYS = [
  "image", "system", "libs", "app", "otherApp", "container", "registry", "host", "nginx", "tag", "manifest", "oldManifest", "newManifest",
  "digestM", "digest0", "digest1", "digest2", "server",
] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });
  const sheet = (at: Box, title: LabelKey, offset: Offset) =>
    solid(root, { kind: "chip", cls: "manifest", at, h: FLAT.h, shape: SHEET, marks: SHEET.marks, sticker: { title: label(title), offset, anchor: [at.x + (offset[0] < 0 ? 0.1 : at.w - 0.1), at.y + (offset[0] < 0 ? at.d - 0.3 : 0.7), FLAT.h] } });

  // The image, and the container that starts from it.
  LEFT.forEach((b, i) => actors.set(`left-${i}`, imageLayer(root, { at: b, size: b, top: i === 2 })));
  (["system", "libs", "app"] as const).forEach((k, i) => actors.set(`name-left-${i}`, caption(root, { title: label(k), anchor: leftOf(LEFT[i]!), offset: [-40, i === 0 ? 30 : i === 1 ? 0 : -30] })));
  actors.set("starts", link(root, point(-0.6, 0.6), point(1.2, 0.6), { style: "call", cls: "link" }));
  actors.set("container", region(root, { at: WALL, size: WALL, line: "dotted", fill: true, sticker: { title: label("container"), offset: [40, -50], anchor: [WALL.x + WALL.w, WALL.y + 0.3, 0] } }));
  actors.set("running", app(root, { at: { x: WALL.x + 0.4, y: WALL.y + 0.5, z: 0 }, size: APP }));
  actors.set("files", card(root, { sign: "files", at: { x: WALL.x + 1.8, y: WALL.y + 0.5, z: 0 } }));

  // The name: a registry, an image in it, and its tag.
  actors.set("registry", registry(root, { at: REGISTRY, size: REGISTRY, sticker: { title: label("registry"), sub: [label("host")], offset: [-50, 50], anchor: [REGISTRY.x, REGISTRY.y + REGISTRY.d - 0.3, REGISTRY.h] } }));
  actors.set("stored", image(root, { at: STORED, size: STORED_SIZE, gap: 0.07, sticker: { title: label("image"), sub: [label("nginx")], offset: [-40, -56], anchor: leftOf({ ...STORED, ...STORED_SIZE, h: 0.7 }) } }));
  actors.set("stored-tag", chip(root, { look: "tag", at: { x: STORED.x + 2.1, y: STORED.y + 0.4, z: REGISTRY.h }, sticker: { title: label("tag"), offset: [50, -50] } }));

  // The tag, the manifest and the layers it lists.
  actors.set("tag", chip(root, { look: "tag", at: TAG_AT, sticker: { title: label("tag"), offset: [-20, -50] } }));
  actors.set("leads", link(root, point(-4.3, 0.6), point(-3, 0.6), { style: "call", cls: "link" }));
  actors.set("manifest", sheet(MANIFEST, "manifest", [-20, 60]));
  actors.set("lists", link(root, point(0.9, 0.6), point(1.9, 0.6), { style: "call", cls: "link" }));
  RIGHT.forEach((b, i) => actors.set(`right-${i}`, imageLayer(root, { at: b, size: b, top: i === 2 })));
  (["system", "libs", "app"] as const).forEach((k, i) => actors.set(`name-right-${i}`, caption(root, { title: label(k), anchor: rightOf(RIGHT[i]!), offset: [40, i === 0 ? 30 : i === 1 ? 0 : -30] })));
  (["digest0", "digest1", "digest2"] as const).forEach((k, i) => actors.set(`digest-${i}`, caption(root, { title: label(k), anchor: rightOf(RIGHT[i]!), offset: [40, i === 0 ? 30 : i === 1 ? 0 : -30] })));
  actors.set("digest-manifest", caption(root, { title: label("digestM"), anchor: [MANIFEST.x + 0.3, MANIFEST.y + 0.1, FLAT.h], offset: [-10, -80] }));

  // One server, two images, four layers.
  actors.set("store", registry(root, { at: STORE, size: STORE, sticker: { title: label("registry"), offset: [40, -40], anchor: rightOf(STORE) } }));
  actors.set("server", server(root, { at: SERVER, size: SERVER, sticker: { title: label("server"), offset: [-40, 50], anchor: [SERVER.x + 1.6, SERVER.y + SERVER.d - 0.1, SERVER.h] } }));
  actors.set("pull", link(root, point(2.9, -0.8), point(4.1, -1.9), { style: "call", cls: "link" }));
  SHARED.forEach((b, i) => actors.set(`shared-${i}`, imageLayer(root, { at: b, size: b, sticker: { title: label(i ? "libs" : "system"), offset: [-50, i ? -20 : 20], anchor: leftOf(b) } })));
  TOPS.forEach((b, i) => {
    actors.set(`top-${i}`, imageLayer(root, { at: b, size: b, top: true }));
    actors.set(`name-top-${i}`, caption(root, { title: label(i ? "otherApp" : "app"), offset: i ? [50, 60] : [-50, -50], anchor: i ? rightOf(b) : leftOf(b) }));
  });

  // Two builds with one tag.
  actors.set("old", sheet(OLD, "oldManifest", [50, -30]));
  actors.set("new", sheet(NEW, "newManifest", [50, -10]));
  actors.set("to-new", link(root, point(-0.1, 3), point(1, 3), { style: "call", cls: "link" }));
  actors.set("moving", chip(root, { look: "tag", at: TAG_NEW, sticker: { title: label("tag"), offset: [-30, 50] } }));
  const pin = point(-0.7, -2.4);
  actors.set("to-old", link(root, pin, point(1, -2.4), { style: "call", cls: "link" }));
  actors.set("name-pin", caption(root, { title: label("digestM"), anchor: pin, offset: [-40, -50] }));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const LIST = ["tag", "leads", "manifest", "lists", "right-0", "right-1", "right-2"];
const HOLDS: Record<Picture, readonly string[]> = {
  layers: ["left-0", "left-1", "left-2", "name-left-0", "name-left-1", "name-left-2", "starts", "container", "running", "files"],
  name: ["registry", "stored", "stored-tag"],
  manifest: [...LIST, "name-right-0", "name-right-1", "name-right-2"],
  digest: [...LIST, "digest-0", "digest-1", "digest-2", "digest-manifest"],
  shared: ["store", "server", "pull", "shared-0", "shared-1", "top-0", "top-1", "name-top-0", "name-top-1"],
  moved: ["old", "new", "moving", "to-new"],
  pinned: ["old", "new", "moving", "to-new", "to-old", "name-pin"],
};
const LIGHTS: Record<Picture, readonly string[]> = {
  layers: ["left-0", "left-1", "left-2"],
  name: ["stored-tag"],
  manifest: ["manifest"],
  digest: ["manifest", "right-0", "right-1", "right-2"],
  shared: ["top-1"],
  moved: ["moving"],
  pinned: ["old"],
};
const ACTORS = [...new Set(Object.values(HOLDS).flat())];
/** Where a traveller waits before its step: the tag at the old manifest, the missing layer at the registry. */
const HOME = { x: 0, y: 0, z: 0 };
const FROM: Record<string, { at: { x: number; y: number; z: number }; until: readonly Picture[] }> = {
  moving: { at: { x: TAG_OLD.x - TAG_NEW.x, y: TAG_OLD.y - TAG_NEW.y, z: 0 }, until: ["moved", "pinned"] },
  "top-1": { at: { x: STORE.x + 0.7 - TOPS[1]!.x, y: STORE.y - TOPS[1]!.y, z: STORE.h - TOPS[1]!.z }, until: ["shared"] },
};

function view(s: NamesState): Record<string, ActorView> {
  const p = s.picture;
  return Object.fromEntries(
    ACTORS.map((id) => {
      const from = FROM[id];
      return [id, { o: HOLDS[p].includes(id) ? 1 : 0, lit: LIGHTS[p].includes(id), ...(from ? { at: from.until.includes(p) ? HOME : from.at } : {}) }];
    }),
  );
}

function render(actors: Map<string, SVGGElement>, s: NamesState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    if (a.at) place(el, a.at);
    lit(el, !!a.lit);
  }
}

export const scene: SceneScript<NamesState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<NamesState>({ view }) };
