import { app, caption, chip, chipSize, floor, link, lit, pod, podStatus, resource, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 8.3 scene: claims that wait for a disk that you make by hand, then a StorageClass and its program, which make a disk for each claim.
 * The claim waits for a Pod, then the disk comes. Last, the class for claims that name none, and what a class does when the claim goes.
 */
export interface ClassState {
  picture: "hand" | "klass" | "waits" | "made" | "dflt" | "reclaim";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  hand: { picture: "hand" },
  klass: { picture: "klass" },
  waits: { picture: "waits" },
  made: { picture: "made" },
  default: { picture: "dflt" },
  reclaim: { picture: "reclaim" },
  recap: { picture: "made" },
} satisfies Record<string, ClassState>;

type Picture = ClassState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  hand: ["ask-1", "ask-2", "ask-3", "name-asks", "you", "name-you", "single", "name-single", "by-hand", "gives"],
  klass: ["claim", "name-names", "class", "name-class", "maker", "name-maker", "to-class", "to-maker"],
  waits: ["claim", "name-claim", "class", "name-class", "maker", "name-maker", "to-class", "stamp-pending", "no-disk", "name-no-disk"],
  made: ["pod-db", "name-pod", "claim", "name-claim-side", "class", "name-class", "maker", "name-maker", "disk", "name-disk", "mount-db", "to-class", "to-maker", "to-disk"],
  dflt: ["plain", "name-plain", "empty", "name-empty", "std", "name-std", "to-std", "maker", "to-maker", "stamp-none"],
  reclaim: ["name-lost", "name-kept", "r-del", "name-r-del", "no-claim-1", "no-disk-1", "r-ret", "name-r-ret", "no-claim-2", "kept"],
};
const LIGHTS: Record<Picture, string> = { hand: "you", klass: "class", waits: "claim", made: "disk", dflt: "std", reclaim: "kept" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const CLAIM_SIZE = { w: 1.4, d: 1.4, h: 0.3 };
const DISK_SIZE = { w: 1.6, d: 1.6, h: 0.6 };
/** By hand: the claims on the left, you in the middle, one disk on the right. */
const ASKS = [-4.4, 0, 4.4].map((down) => seen(-5.6, down, CLAIM_SIZE));
const YOU = seen(5, 0, chipSize("identity"));
const SINGLE = seen(0, 0, DISK_SIZE);
/** With a class: four things in one line, and the Pod above its claim. */
const CLAIM = seen(-6.2, 0, CLAIM_SIZE);
const CLASS = seen(-2.1, 0, { w: 1.5, d: 1.5, h: 0.6 });
const MAKER = seen(2.1, 0, { w: 1.4, d: 1.4, h: 0.75 });
const DISK = seen(6.2, 0, DISK_SIZE);
const POD = seen(-6.2, -6, { w: 1.05, d: 1.25, h: 1 });
const PLAIN = seen(-6.2, 0, CLAIM_SIZE);
const EMPTY = seen(-6.2, 6.6, CLAIM_SIZE);
/** Two classes under each other: what is left of the claim and its disk. */
const ROWS = [-3, 3.6].map((down) => ({ klass: seen(-5, down, { w: 1.5, d: 1.5, h: 0.6 }), claim: seen(0, down, CLAIM_SIZE), disk: seen(4.8, down, DISK_SIZE) }));

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["claims", "wait", "you", "hand", "one", "ready", "claim", "names", "klass", "keep", "maker", "makes", "pending", "noDisk", "pod", "disk", "own", "noName", "empty", "std", "deflt", "none", "delClass", "delSub", "retClass", "retSub", "lostClaim", "lost", "kept", "released"] as const;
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
  // By hand.
  call("by-hand", point(3.6, 0), point(1.9, 0));
  call("gives", point(-1.9, 0), point(-4, 0));
  ASKS.forEach((b, i) => disk(`ask-${i + 1}`, b, "pvc"));
  text("name-asks", "claims", ["wait"], above(ASKS[0]!), [10, -50]);
  disk("single", SINGLE, "pv");
  text("name-single", "one", ["ready"], above(SINGLE), [10, -70]);
  actors.set("you", chip(root, { look: "identity", at: YOU }));
  text("name-you", "you", ["hand"], [YOU.x + YOU.w - 0.2, YOU.y + YOU.d - 0.2, YOU.h], [-10, 70]);

  // The claim names a class, the class names a program, and the program makes the disk.
  mount("mount-db", point(-6.2, -1.6), point(-6.2, -4.4));
  call("to-class", point(-4.6, 0), point(-3.8, 0));
  call("to-maker", point(-0.5, 0), point(0.6, 0));
  call("to-disk", point(3.6, 0), point(4.5, 0));
  make("db", POD);
  text("name-pod", "pod", [], above(POD), [20, -30]);
  disk("claim", CLAIM, "pvc");
  text("name-names", "claim", ["names"], above(CLAIM), [-6, -70]);
  text("name-claim", "claim", [], above(CLAIM), [-6, -70]);
  text("name-claim-side", "claim", [], below(CLAIM), [-6, 56]);
  disk("class", CLASS, "sc");
  actors.set("maker", app(root, { at: MAKER, size: MAKER }));
  text("name-maker", "maker", ["makes"], below(MAKER), [-30, 60]);
  text("name-class", "klass", ["keep"], above(CLASS), [10, -70]);
  disk("disk", DISK, "pv");
  text("name-disk", "disk", ["own"], below(DISK), [-6, 60]);
  gone("no-disk", DISK);
  text("name-no-disk", "noDisk", [], below(DISK), [-6, 60]);
  actors.set("stamp-pending", stamp(root, { at: point(-5, 3.4, 0.2), text: label("pending") }));

  // No class named, and the empty name.
  disk("plain", PLAIN, "pvc");
  text("name-plain", "noName", [], above(PLAIN), [-6, -70]);
  disk("empty", EMPTY, "pvc");
  text("name-empty", "empty", [], below(EMPTY), [-6, 40]);
  disk("std", CLASS, "sc");
  call("to-std", point(-4.6, 0), point(-3.8, 0));
  text("name-std", "std", ["deflt"], above(CLASS), [-20, -80]);
  actors.set("stamp-none", stamp(root, { at: point(-1.4, 7.4, 0.2), text: label("none") }));

  // Delete and Retain.
  ROWS.forEach((r, i) => {
    disk(i ? "r-ret" : "r-del", r.klass, "sc");
    text(i ? "name-r-ret" : "name-r-del", i ? "retClass" : "delClass", [i ? "retSub" : "delSub"], i ? below(r.klass) : above(r.klass), [0, i ? 50 : -56]);
    gone(`no-claim-${i + 1}`, r.claim);
  });
  gone("no-disk-1", ROWS[0]!.disk);
  disk("kept", ROWS[1]!.disk, "pv");
  text("name-lost", "lostClaim", ["lost"], above(ROWS[0]!.claim), [40, -60]);
  text("name-kept", "kept", ["released"], below(ROWS[1]!.disk), [-6, 40]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: ClassState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: ClassState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<ClassState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<ClassState>({ view }) };
