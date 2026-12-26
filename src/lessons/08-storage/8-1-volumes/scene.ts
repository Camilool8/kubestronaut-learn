import { caption, container, floor, image, link, lit, pod, podStatus, resource, rim, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 8.1 scene: the Pod db from the inside, a tray as in 4.1. First its container starts again without its files, then a volume in the
 * Pod keeps them. A second volume is filled from an image, a third one is a folder of the node. At the end the Pod goes, and its volume too.
 */
export interface VolumeState {
  picture: "lost" | "emptydir" | "image" | "hostpath" | "gone";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  lost: { picture: "lost" },
  emptydir: { picture: "emptydir" },
  image: { picture: "image" },
  hostpath: { picture: "hostpath" },
  gone: { picture: "gone" },
  recap: { picture: "emptydir" },
} satisfies Record<string, VolumeState>;

type Picture = VolumeState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  lost: ["pod-open", "name-pod", "old", "name-old", "again", "new", "name-new"],
  emptydir: ["pod-open", "name-pod", "db", "name-db", "volume", "mount-volume", "name-volume"],
  image: ["pod-open", "name-pod", "db", "files", "mount-files", "name-files", "source", "fills", "name-source"],
  hostpath: ["node", "name-node", "pod-small", "name-small", "db-small", "folder", "mount-folder", "name-folder"],
  gone: ["no-pod", "no-db", "no-volume", "stamp-deleted", "name-gone"],
};
const LIGHTS: Record<Picture, string> = { lost: "new", emptydir: "volume", image: "files", hostpath: "folder", gone: "none" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const TRAY = seen(0, 0, { w: 5, d: 5, h: 0.45 });
const TOP = TRAY.h;
const INSIDE = { w: 1.35, d: 1.35, h: 1.15 };
const OLD = seen(-2.4, 0, INSIDE, TOP);
const NEW = seen(2.4, 0, INSIDE, TOP);
const DB = seen(0, -2.2, INSIDE, TOP);
const VOLUME = seen(0, 2.5, { w: 1.5, d: 1.5, h: 0.4 }, TOP);
const SOURCE = seen(-6.2, 2.5, { w: 1.5, d: 1.5, h: 0.3 });
/** The node as a plate, with the Pod and a folder of its own on it. */
const NODE = seen(0, 0, { w: 6.6, d: 6.6, h: 0.35 });
const SMALL = seen(-2.6, 0, { w: 3, d: 3, h: 0.4 }, NODE.h);
const DB_SMALL = seen(-2.6, 0, INSIDE, NODE.h + SMALL.h);
const FOLDER = seen(3.6, 0, { w: 1.6, d: 1.6, h: 0.45 }, NODE.h);

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["pod", "first", "had", "second", "empty", "db", "sees", "volume", "kind", "image", "files", "filesSub", "node", "folder", "danger", "deleted", "volGone", "with_"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });
  const call = (id: string, from: Pt3, to: Pt3) => actors.set(id, link(root, from, to, { style: "call", cls: "link" }));
  const text = (id: string, title: LabelKey, sub: LabelKey[], anchor: Pt3, offset: Offset) => actors.set(id, caption(root, { title: label(title), ...(sub.length ? { sub: sub.map(label) } : {}), anchor, offset }));
  const above = (b: Box): Pt3 => [b.x + 0.1, b.y + 0.1, b.z + b.h];
  const below = (b: Box): Pt3 => [b.x + b.w - 0.1, b.y + b.d - 0.1, b.z];
  const disk = (id: string, b: Box, icon: "vol" | "pv" | "pvc" | "sc") => actors.set(id, resource(root, { kind: "storage", at: b, size: b, icon }));
  const gone = (id: string, b: Box) => actors.set(id, resource(root, { kind: "ghost", at: b, size: b }));
  const mount = (id: string, from: Pt3, to: Pt3) => actors.set(id, link(root, from, to, { style: "mount", cls: "link" }));
  const tray = (id: string, b: Box, size: number) => {
    const g = pod(root, { kind: "pod", at: b, size: b, id, icon: { at: { x: 0.25, y: b.d - size - 0.25 }, size } });
    rim(g, b);
    actors.set(`pod-${id}`, g);
  };
  const box = (id: string, b: Box) => actors.set(id, container(root, { at: b, size: b, cls: "container" }));

  // The node under a Pod, and a folder on it.
  actors.set("node", resource(root, { kind: "node", at: NODE, size: NODE, icon: { id: "node", at: { x: 5.5, y: 5.5 }, size: 0.8 } }));
  text("name-node", "node", [], below(NODE), [20, 34]);
  tray("small", SMALL, 0.55);
  text("name-small", "pod", [], above(DB_SMALL), [-10, -80]);

  tray("open", TRAY, 0.7);
  text("name-pod", "pod", [], below(TRAY), [40, 24]);

  // One container after the other. The second one starts from the image again.
  gone("old", OLD);
  box("new", NEW);
  call("again", point(-1, 0, TOP), point(1, 0, TOP));
  text("name-old", "first", ["had"], above(OLD), [-10, -80]);
  text("name-new", "second", ["empty"], above(NEW), [10, -80]);

  // The volume belongs to the Pod, and the container has it as a folder.
  mount("mount-volume", point(0, 1.1, TOP), point(0, -0.8, TOP));
  mount("mount-files", point(0, 1.1, TOP), point(0, -0.8, TOP));
  box("db", DB);
  text("name-db", "db", ["sees"], above(DB), [10, -70]);
  disk("volume", VOLUME, "vol");
  text("name-volume", "volume", ["kind"], [VOLUME.x + VOLUME.w - 0.1, VOLUME.y + 0.3, TOP + VOLUME.h], [90, -20]);

  // A volume that is filled from an image.
  actors.set("source", image(root, { at: SOURCE, size: SOURCE, gap: 0.08 }));
  text("name-source", "image", [], below(SOURCE), [-10, 50]);
  call("fills", point(-4.5, 2.5), point(-1.7, 2.5, TOP));
  disk("files", VOLUME, "vol");
  text("name-files", "files", ["filesSub"], [VOLUME.x + VOLUME.w - 0.1, VOLUME.y + 0.3, TOP + VOLUME.h], [90, -20]);

  mount("mount-folder", point(2, 0, NODE.h), point(-1, 0, NODE.h + SMALL.h));
  box("db-small", DB_SMALL);
  disk("folder", FOLDER, "vol");
  text("name-folder", "folder", ["danger"], above(FOLDER), [10, -80]);

  // The Pod is deleted.
  gone("no-pod", TRAY);
  gone("no-db", DB);
  gone("no-volume", VOLUME);
  actors.set("stamp-deleted", stamp(root, { at: point(-2.6, 0.2, TOP + 0.4), text: label("deleted") }));
  text("name-gone", "volGone", ["with_"], [VOLUME.x + VOLUME.w - 0.1, VOLUME.y + 0.3, TOP + VOLUME.h], [90, -20]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: VolumeState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: VolumeState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<VolumeState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<VolumeState>({ view }) };
