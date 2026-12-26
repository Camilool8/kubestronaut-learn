import { app, caption, floor, link, lit, pod, podStatus, resource, solid, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 8.5 scene: the claim orders and a snapshot of it, what a cluster needs for snapshots, and a new claim that starts with the files of the
 * snapshot. Then the other things a claim can start from, and the claim orders when it has grown.
 */
export interface SnapshotState {
  picture: "snap" | "addon" | "restore" | "sources" | "grow";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  snapshot: { picture: "snap" },
  addon: { picture: "addon" },
  restore: { picture: "restore" },
  sources: { picture: "sources" },
  grow: { picture: "grow" },
  recap: { picture: "restore" },
} satisfies Record<string, SnapshotState>;

type Picture = SnapshotState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  snap: ["pod-db", "name-db", "mount-db", "data", "name-good", "to-snap", "snap", "name-snap"],
  addon: ["kinds", "name-kinds", "ctrl", "name-ctrl", "driver", "name-driver", "kinds-ctrl", "ctrl-driver"],
  restore: ["pod-db", "name-db", "mount-db", "data", "name-bad", "snap", "name-snap", "from-snap", "new", "name-new"],
  sources: ["src-snap", "name-src-snap", "src-claim", "name-src-claim", "src-else", "name-src-else", "from-1", "from-2", "from-3", "target", "name-target"],
  grow: ["pod-db", "name-db", "mount-db", "tall", "name-tall", "stamp-never"],
};
const LIGHTS: Record<Picture, string> = { snap: "snap", addon: "ctrl", restore: "new", sources: "target", grow: "tall" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const SLAB = { w: 1.7, d: 1.7, h: 0.5 };
const POD = seen(-6.4, 0, { w: 1.05, d: 1.25, h: 1 });
const DATA = seen(-2.2, 0, SLAB);
/** The same claim with more room: the same place, but higher. */
const TALL = seen(-2.2, 0, { ...SLAB, h: 1.3 });
const SNAP = seen(2, 0, { w: 1.7, d: 1.7, h: 0.16 });
const NEW = seen(6.2, 0, SLAB);
const PAPER = note(1.6);
const KINDS = seen(-5.2, 0, { w: PAPER.w, d: PAPER.d, h: 0.1 });
const APP = { w: 1.5, d: 1.5, h: 0.8 };
const CTRL = seen(0, 0, APP);
const DRIVER = seen(5.2, 0, APP);
/** Three things to start from, under each other. */
const FROM_SNAP = seen(-3.6, -4.6, { w: 1.4, d: 1.4, h: 0.16 });
const FROM_CLAIM = seen(-3.6, 0, { w: 1.4, d: 1.4, h: 0.4 });
const FROM_ELSE = seen(-3.6, 4.6, { w: PAPER.w, d: PAPER.d, h: 0.1 });
const TARGET = seen(4.4, 0, SLAB);

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["db", "claim", "good", "bad", "snap", "monday", "kinds", "kindsSub", "ctrl", "driver", "must", "new", "full", "other", "else_", "populator", "target", "targetSub", "big", "bigSub", "never"] as const;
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
  const paper = (id: string, b: Box) => actors.set(id, solid(root, { kind: "chip", cls: "chip", at: b, h: b.h, shape: PAPER, marks: PAPER.marks }));
  const corner = (b: Box): Pt3 => [b.x + b.w - 0.3, b.y + b.d - 0.3, b.h];
  // One claim, its snapshot, and a new claim.
  mount("mount-db", point(-5.2, 0), point(-4, 0));
  call("to-snap", point(-0.4, 0), point(0.2, 0));
  call("from-snap", point(3.8, 0), point(4.4, 0));
  make("db", POD);
  text("name-db", "db", [], above(POD), [-6, -70]);
  disk("data", DATA, "pvc");
  text("name-good", "claim", ["good"], above(DATA), [0, -80]);
  text("name-bad", "claim", ["bad"], below(DATA), [-20, 70]);
  disk("tall", TALL, "pvc");
  text("name-tall", "big", ["bigSub"], above(TALL), [30, -60]);
  actors.set("stamp-never", stamp(root, { at: point(1.4, 2.4, 0.2), text: label("never") }));
  disk("snap", SNAP, "vol");
  text("name-snap", "snap", ["monday"], below(SNAP), [10, 70]);
  disk("new", NEW, "pvc");
  text("name-new", "new", ["full"], above(NEW), [-10, -80]);

  // What a cluster needs for this.
  call("kinds-ctrl", point(-3.5, 0), point(-1.8, 0));
  call("ctrl-driver", point(1.7, 0), point(3.4, 0));
  paper("kinds", KINDS);
  text("name-kinds", "kinds", ["kindsSub"], corner(KINDS), [-10, 70]);
  program("ctrl", CTRL);
  text("name-ctrl", "ctrl", [], above(CTRL), [0, -80]);
  program("driver", DRIVER);
  text("name-driver", "driver", ["must"], below(DRIVER), [-10, 70]);

  // Three things to start from.
  call("from-1", point(-1.8, -3.6), point(2.4, -1));
  call("from-2", point(-1.8, 0), point(2.4, 0));
  call("from-3", point(-1.8, 3.6), point(2.4, 1));
  disk("src-snap", FROM_SNAP, "vol");
  text("name-src-snap", "snap", [], above(FROM_SNAP), [20, -50]);
  disk("src-claim", FROM_CLAIM, "pvc");
  text("name-src-claim", "other", [], [FROM_CLAIM.x + 0.1, FROM_CLAIM.y + FROM_CLAIM.d - 0.2, 0.4], [-50, -40]);
  paper("src-else", FROM_ELSE);
  text("name-src-else", "else_", ["populator"], corner(FROM_ELSE), [30, 40]);
  disk("target", TARGET, "pvc");
  text("name-target", "target", ["targetSub"], above(TARGET), [0, -80]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: SnapshotState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: SnapshotState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<SnapshotState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<SnapshotState>({ view }) };
