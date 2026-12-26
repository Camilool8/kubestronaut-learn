import { caption, chip, chipSize, floor, link, lit, pod, podStatus, POD_SIZE as SMALL_POD, resource } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 8.2 scene: a disk outside the Pod (a PersistentVolume), and the claim that asks for one. The claim gets the disk that fits, a Pod
 * uses the claim, and a new Pod finds the same files. Then how many nodes may use one disk, and what is left when the claim goes.
 */
export interface ClaimState {
  picture: "outside" | "claim" | "mount" | "again" | "modes" | "released";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  outside: { picture: "outside" },
  claim: { picture: "claim" },
  mount: { picture: "mount" },
  again: { picture: "again" },
  modes: { picture: "modes" },
  released: { picture: "released" },
  recap: { picture: "mount" },
} satisfies Record<string, ClaimState>;

type Picture = ClaimState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  outside: ["pod-db", "name-db", "disk", "name-disk"],
  claim: ["team", "name-team", "writes", "claim", "name-claim", "disk", "name-disk", "small", "name-small", "binds"],
  mount: ["pod-db", "name-db", "claim", "name-claim-plain", "disk", "name-disk", "mount-db", "binds"],
  again: ["no-pod", "name-old", "pod-new", "name-new", "claim", "name-claim-low", "disk", "name-disk", "mount-new", "binds"],
  modes: ["node-1", "node-2", "node-3", "pod-a", "pod-b", "pod-c", "pod-d", "one", "many", "name-one", "name-many", "mount-a", "mount-c", "mount-d"],
  released: ["later", "name-later", "no-claim", "name-no-claim", "disk", "name-released"],
};
const LIGHTS: Record<Picture, string> = { outside: "disk", claim: "claim", mount: "claim", again: "pod-new", modes: "none", released: "disk" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const POD = { w: 1.05, d: 1.25, h: 1 };
const DISK = seen(5.2, 0, { w: 2, d: 2, h: 0.7 });
const SMALL = seen(5.2, 5.4, { w: 1.3, d: 1.3, h: 0.45 });
const CLAIM = seen(0, 0, { w: 1.6, d: 1.6, h: 0.3 });
const DB = seen(-5.6, 0, POD);
const OLD = seen(-5.6, -5.4, POD);
const TEAM = seen(-5, 0, chipSize("identity"));
const LATER = seen(-5, 0, { w: 1.6, d: 1.6, h: 0.3 });
/** Three nodes: one with two Pods, and two with one Pod each. */
const PLATE = { w: 2.3, d: 2.3, h: 0.3 };
const NODES = [-5, 0.6, 5.2].map((a) => seen(a, -1.6, PLATE));
const STANDS = [[-5.9, -1.6], [-4.1, -1.6], [0.6, -1.6], [5.2, -1.6]].map(([a, b]) => seen(a!, b!, { w: SMALL_POD.w * 0.9, d: SMALL_POD.d * 0.9, h: SMALL_POD.h * 0.9 }, PLATE.h));
const SHARED = { w: 1.4, d: 1.4, h: 0.45 };
const ONE = seen(-5, 4.4, SHARED);
const MANY = seen(2.9, 4.4, SHARED);

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["pod", "pv", "pvSize", "claim", "asks", "small", "smallSize", "bound", "newPod", "hasAll", "old", "rwo", "rwoSub", "rwx", "rwxSub", "team", "later", "laterSub", "noClaim", "deleted", "released", "keeps"] as const;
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
  const make = (id: string, b: Box) => actors.set(`pod-${id}`, pod(root, { kind: "pod", at: b, size: b, id }));
  // The disk, and the claim that gets it.
  call("binds", point(1.8, 0), point(3, 0));
  disk("disk", DISK, "pv");
  text("name-disk", "pv", ["pvSize"], above(DISK), [10, -70]);
  text("name-released", "released", ["keeps"], below(DISK), [-10, 60]);
  disk("small", SMALL, "pv");
  text("name-small", "small", ["smallSize"], [SMALL.x + 0.1, SMALL.y + SMALL.d - 0.1, 0], [-70, 14]);
  disk("claim", CLAIM, "pvc");
  text("name-claim", "claim", ["asks"], above(CLAIM), [-10, -70]);
  text("name-claim-plain", "claim", ["bound"], below(CLAIM), [10, 60]);
  text("name-claim-low", "claim", ["bound"], below(CLAIM), [10, 60]);
  gone("no-claim", CLAIM);
  text("name-no-claim", "noClaim", ["deleted"], above(CLAIM), [-10, -70]);

  // The team that asks, and a claim that comes later.
  call("writes", point(-3.5, 0), point(-1.8, 0));
  actors.set("team", chip(root, { look: "identity", at: TEAM }));
  text("name-team", "team", [], above(TEAM), [-10, -70]);
  disk("later", LATER, "pvc");
  text("name-later", "later", ["laterSub"], below(LATER), [-10, 60]);

  // The Pod names the claim, and a new Pod names the same one.
  mount("mount-db", point(-1.7, 0), point(-4.3, 0));
  mount("mount-new", point(-1.7, 0), point(-4.3, 0));
  make("db", DB);
  text("name-db", "pod", [], above(DB), [-10, -70]);
  gone("no-pod", OLD);
  text("name-old", "old", [], above(OLD), [10, -40]);
  make("new", DB);
  text("name-new", "newPod", ["hasAll"], below(DB), [-10, 60]);

  // One node or many.
  NODES.forEach((b, i) => actors.set(`node-${i + 1}`, resource(root, { kind: "node", at: b, size: b, icon: { id: "node", at: { x: 1.6, y: 1.6 }, size: 0.55 } })));
  mount("mount-a", point(-5, 3, 0), point(-5, 1, 0));
  mount("mount-c", point(2.2, 3.2, 0), point(1.2, 1, 0));
  mount("mount-d", point(3.6, 3.2, 0), point(4.6, 1, 0));
  (["a", "b", "c", "d"] as const).forEach((id, i) => make(id, STANDS[i]!));
  disk("one", ONE, "pv");
  disk("many", MANY, "pv");
  text("name-one", "rwo", ["rwoSub"], below(ONE), [-10, 50]);
  text("name-many", "rwx", ["rwxSub"], below(MANY), [0, 50]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: ClaimState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: ClaimState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<ClaimState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<ClaimState>({ view }) };
