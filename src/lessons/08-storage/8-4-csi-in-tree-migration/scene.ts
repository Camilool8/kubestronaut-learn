import { app, caption, container, floor, link, lit, plugged, pod, podStatus, resource, rim, server, socket, SOCKET } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 8.4 scene: the kubelet with a storage driver that is part of it, and then with one that is plugged in, as the runtime in 0.9. Then the
 * two parts of a driver, its controller part from the inside, the way of one disk to a Pod, and an old volume whose driver is no longer built in.
 */
export interface CsiState {
  picture: "builtin" | "csi" | "parts" | "helpers" | "way" | "moved";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  "built-in": { picture: "builtin" },
  csi: { picture: "csi" },
  parts: { picture: "parts" },
  helpers: { picture: "helpers" },
  way: { picture: "way" },
  moved: { picture: "moved" },
  recap: { picture: "way" },
} satisfies Record<string, CsiState>;

type Picture = CsiState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  builtin: ["kubelet", "name-kubelet", "inside", "name-inside", "storage", "name-storage", "to-storage"],
  csi: ["kubelet", "name-kubelet", "socket", "name-csi", "driver", "name-driver", "other", "name-other"],
  parts: ["ctrl", "name-ctrl", "system", "name-system", "to-system", "node-1", "node-2", "part-1", "part-2", "name-part"],
  helpers: ["api", "name-api", "pod-open", "name-open", "prov", "name-prov", "att", "name-att", "vendor", "name-vendor", "asks-prov", "asks-att", "prov-vendor", "att-vendor"],
  way: ["claim", "name-claim", "maker", "name-maker", "to-maker", "disk", "name-disk", "makes", "node-way", "part-way", "name-part-way", "pod-db", "name-db", "mount"],
  moved: ["old", "name-old", "to-kubelet", "kubelet", "name-sends", "socket", "driver", "name-new"],
};
const LIGHTS: Record<Picture, string> = { builtin: "inside", csi: "socket", parts: "ctrl", helpers: "vendor", way: "disk", moved: "driver" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

/** The kubelet with a driver on its right side, down the x axis, as in 0.9. */
const KUBELET = seen(-1.8, -1, { w: 2.4, d: 2.4, h: 1 });
const PART = { w: 1.7, d: SOCKET.wide, h: 0.66 };
const against = (gap: number): Box => ({ x: KUBELET.x + KUBELET.w + gap, y: KUBELET.y + (KUBELET.d - PART.d) / 2, z: 0, ...PART });
const INSIDE = against(-0.08);
const PLUGGED = against(SOCKET.deep);
const OTHER: Box = { ...PLUGGED, x: PLUGGED.x + 2.9, y: PLUGGED.y - 1.6 };
const STORAGE = seen(5.6, 3.4, { w: 1.8, d: 1.8, h: 0.8 });
const OLD = seen(-6.6, -1, { w: 1.5, d: 1.5, h: 0.6 });
/** The two parts: one for the cluster, and one on each node. */
const APP = { w: 1.4, d: 1.4, h: 0.75 };
const CTRL = seen(-5.8, 0, APP);
const SYSTEM = seen(-1.2, 0, { w: 1.8, d: 1.8, h: 0.8 });
const PLATE = { w: 2.5, d: 2.5, h: 0.3 };
const NODES = [seen(4.6, -3, PLATE), seen(4.6, 3, PLATE)];
const NODE_PARTS = [seen(4.6, -3, APP, PLATE.h), seen(4.6, 3, APP, PLATE.h)];
/** The controller part from the inside: a tray, as in 4.1. */
const TRAY = seen(1.4, 0, { w: 4.6, d: 4.6, h: 0.45 });
const BOX = { w: 1.2, d: 1.2, h: 1 };
const PROV = seen(-0.8, -0.9, BOX, TRAY.h);
const ATT = seen(0.7, 1.7, BOX, TRAY.h);
const VENDOR = seen(3.4, -0.4, BOX, TRAY.h);
const API = seen(-6.6, 1, { w: 1.7, d: 1.7, h: 1.1 });
/** The way of one disk, in one line. */
const CLAIM = seen(-6.4, 0, { w: 1.4, d: 1.4, h: 0.3 });
const MAKER = seen(-2.6, 0, APP);
const DISK = seen(1, 0, { w: 1.5, d: 1.5, h: 0.6 });
const WAY = seen(5.4, 0, { w: 2.9, d: 2.9, h: 0.3 });
const WAY_PART = seen(4.2, 0.2, { w: 1.1, d: 1.1, h: 0.65 }, WAY.h);
const DB = seen(6.7, 0.2, { w: 0.9, d: 1.1, h: 0.9 }, WAY.h);

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["kubelet", "inside", "insideSub", "storage", "storageSub", "csi", "driver", "driverSub", "other", "ctrl", "ctrlSub", "node", "nodeSub", "api", "prov", "provSub", "att", "attSub", "vendor", "pod", "podSub", "claim", "makes", "disk", "mounts", "db", "old", "oldSub", "sends", "new", "newSub"] as const;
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
  const mount = (id: string, from: Pt3, to: Pt3) => actors.set(id, link(root, from, to, { style: "mount", cls: "link" }));
  const make = (id: string, b: Box) => actors.set(`pod-${id}`, pod(root, { kind: "pod", at: b, size: b, id }));
  const program = (id: string, b: Box) => actors.set(id, app(root, { at: b, size: b }));
  // Built in, and plugged in.
  call("to-storage", point(2.2, 1.6), point(4, 2.6));
  call("to-kubelet", point(-5, -1), point(-4.1, -1));
  actors.set("kubelet", resource(root, { kind: "node", at: KUBELET, size: KUBELET, icon: "kubelet" }));
  text("name-kubelet", "kubelet", [], above(KUBELET), [-20, -50]);
  text("name-sends", "kubelet", ["sends"], above(KUBELET), [10, -56]);
  program("inside", INSIDE);
  text("name-inside", "inside", ["insideSub"], [INSIDE.x + PART.w, INSIDE.y + PART.d * 0.9, 0], [-60, 60]);
  actors.set("socket", socket(root, { at: { x: KUBELET.x + KUBELET.w, y: PLUGGED.y, z: 0 } }));
  text("name-csi", "csi", [], [KUBELET.x + KUBELET.w + 0.12, PLUGGED.y + SOCKET.wide, 0.4], [-60, 60]);
  const driver = app(root, { at: PLUGGED, size: PART, plug: "x" });
  plugged(driver, true);
  actors.set("driver", driver);
  text("name-driver", "driver", ["driverSub"], [PLUGGED.x + PART.w, PLUGGED.y + PART.d * 0.9, 0.3], [0, 60]);
  text("name-new", "new", ["newSub"], [PLUGGED.x + PART.w, PLUGGED.y + PART.d * 0.9, 0.3], [0, 60]);
  actors.set("other", app(root, { at: OTHER, size: PART, plug: "x" }));
  text("name-other", "other", [], above(OTHER), [20, -70]);
  actors.set("storage", server(root, { at: STORAGE, size: STORAGE }));
  text("name-storage", "storage", ["storageSub"], above(STORAGE), [0, -80]);
  disk("old", OLD, "pv");
  text("name-old", "old", ["oldSub"], above(OLD), [-10, -90]);

  // The two parts.
  call("to-system", point(-4.2, 0), point(-3.1, 0));
  program("ctrl", CTRL);
  text("name-ctrl", "ctrl", ["ctrlSub"], above(CTRL), [-10, -80]);
  actors.set("system", server(root, { at: SYSTEM, size: SYSTEM }));
  text("name-system", "storage", [], below(SYSTEM), [-10, 60]);
  NODES.forEach((b, i) => {
    actors.set(`node-${i + 1}`, resource(root, { kind: "node", at: b, size: b, icon: { id: "node", at: { x: 1.9, y: 1.9 }, size: 0.5 } }));
    program(`part-${i + 1}`, NODE_PARTS[i]!);
  });
  text("name-part", "node", ["nodeSub"], above(NODE_PARTS[0]!), [-10, -50]);

  // The controller part from the inside.
  actors.set("api", resource(root, { kind: "control-plane", at: API, size: API, icon: "api" }));
  text("name-api", "api", [], above(API), [-6, -60]);
  const g = pod(root, { kind: "pod", at: TRAY, size: TRAY, id: "open", icon: { at: { x: 0.25, y: TRAY.d - 0.9 }, size: 0.65 } });
  rim(g, TRAY);
  actors.set("pod-open", g);
  text("name-open", "pod", ["podSub"], below(TRAY), [20, 34]);
  call("asks-prov", point(-4.9, 0.4), point(-2, -0.7, TRAY.h));
  call("asks-att", point(-4.9, 1.3), point(-0.5, 1.9, TRAY.h));
  const box = (id: string, b: Box) => actors.set(id, container(root, { at: b, size: b, cls: "container" }));
  box("prov", PROV);
  call("prov-vendor", point(0.5, -0.7, TRAY.h), point(2.1, -0.5, TRAY.h));
  box("vendor", VENDOR);
  call("att-vendor", point(1.9, 1.4, TRAY.h), point(2.7, 0.6, TRAY.h));
  box("att", ATT);
  text("name-prov", "prov", ["provSub"], above(PROV), [-20, -80]);
  text("name-att", "att", ["attSub"], below(ATT), [-60, 90]);
  text("name-vendor", "vendor", ["driverSub"], above(VENDOR), [10, -70]);

  // From the claim to the Pod.
  call("to-maker", point(-4.9, 0), point(-4.1, 0));
  call("makes", point(-1.1, 0), point(-0.6, 0));
  disk("claim", CLAIM, "pvc");
  text("name-claim", "claim", [], above(CLAIM), [-6, -70]);
  program("maker", MAKER);
  text("name-maker", "ctrl", ["makes"], below(MAKER), [-30, 70]);
  disk("disk", DISK, "pv");
  text("name-disk", "disk", [], above(DISK), [-10, -80]);
  actors.set("node-way", resource(root, { kind: "node", at: WAY, size: WAY, icon: { id: "node", at: { x: 2.2, y: 2.2 }, size: 0.55 } }));
  mount("mount", point(2.5, 0), point(3.1, 0, WAY.h));
  program("part-way", WAY_PART);
  make("db", DB);
  text("name-part-way", "node", ["mounts"], below(WAY_PART), [-40, 80]);
  text("name-db", "db", [], above(DB), [4, -70]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: CsiState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: CsiState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<CsiState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<CsiState>({ view }) };
