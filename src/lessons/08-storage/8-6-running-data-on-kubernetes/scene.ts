import { app, caption, chip, chipSize, floor, link, lit, pod, podStatus, resource, server, solid } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 8.6 scene: a database of three Pods, as in 4.6, and who looks after it: first you, then an operator that reads a sheet. The primary goes and
 * a replica takes its place, a backup leaves the cluster, and a second operator runs the disks. Last, an operator beside a managed database.
 */
export interface DatabaseState {
  picture: "chores" | "operator" | "failover" | "backup" | "storage" | "choose";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  chores: { picture: "chores" },
  operator: { picture: "operator" },
  failover: { picture: "failover" },
  backup: { picture: "backup" },
  storage: { picture: "storage" },
  choose: { picture: "choose" },
  recap: { picture: "operator" },
} satisfies Record<string, DatabaseState>;

type Picture = DatabaseState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  chores: ["you", "name-you", "pod-1", "pod-2", "pod-3", "disk-1", "disk-2", "disk-3", "mount-1", "mount-2", "mount-3", "name-primary-up", "name-replicas-up"],
  operator: ["sheet", "name-sheet", "op", "name-op", "to-op", "op-1", "op-2", "op-3", "pod-1", "pod-2", "pod-3", "name-primary", "name-replicas"],
  failover: ["no-1", "name-gone", "pod-2", "name-new", "pod-3", "name-replica-3", "svc", "name-svc", "to-2", "op-side", "name-picks"],
  backup: ["pod-1", "name-db", "away", "name-away", "to-away", "pod-new", "name-restored", "to-new"],
  storage: ["rook", "name-rook", "n-1", "n-2", "n-3", "d-1", "d-2", "d-3", "name-disks", "r-1", "r-2", "r-3"],
  choose: ["you", "name-you", "to-own", "to-managed", "own", "name-own", "managed", "name-managed"],
};
const LIGHTS: Record<Picture, string> = { chores: "you", operator: "op", failover: "pod-2", backup: "away", storage: "rook", choose: "you" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const POD = { w: 1.05, d: 1.25, h: 1 };
const ACROSS = [-5, 0, 5];
const PODS = ACROSS.map((x) => seen(x, 1.8, POD));
const DISKS = ACROSS.map((x) => seen(x, 6.4, { w: 1.3, d: 1.3, h: 0.45 }));
const YOU = seen(0, -4.4, chipSize("identity"));
const APP = { w: 1.4, d: 1.4, h: 0.75 };
const OP = seen(0, -4.2, APP);
const OP_SIDE = seen(5, -4.2, APP);
const PAPER = note(1.6);
const SHEET = seen(-5, -4.2, { w: PAPER.w, d: PAPER.d, h: 0.1 });
const SVC = seen(0, -4.2, { w: 1.6, d: 1.4, h: 0.5 });
const AWAY = seen(0, 1.8, { w: 1.8, d: 1.8, h: 0.8 });
const PLATE = { w: 2.2, d: 2.2, h: 0.3 };
const NODES = ACROSS.map((x) => seen(x, 3.2, PLATE));
const NODE_DISKS = ACROSS.map((x) => seen(x, 3, { w: 1.1, d: 1.1, h: 0.4 }, PLATE.h));
const OWN = seen(-4.2, 3, APP);
const MANAGED = seen(4.2, 3, { w: 1.8, d: 1.8, h: 0.8 });

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["you", "primary", "replica", "replicas", "sheet", "three", "op", "svc", "rw", "gone", "newPrimary", "outside", "outSub", "restored", "restSub", "rook", "rookSub", "disks", "own", "ownSub", "managed", "managedSub", "db"] as const;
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
  // Three Pods, each with a disk.
  ACROSS.forEach((x, i) => mount(`mount-${i + 1}`, point(x, 3.3), point(x, 5.3)));
  [-1.4, 0, 1.4].forEach((x, i) => {
    call(`op-${i + 1}`, point(x, -2.6), point(i === 1 ? 0 : x * 2.6, i === 1 ? -0.9 : -0.3));
    call(`r-${i + 1}`, point(x, -2.6), point(i === 1 ? 0 : x * 2.6, 0.7));
  });
  actors.set("no-1", resource(root, { kind: "ghost", at: PODS[0]!, size: POD }));
  PODS.forEach((b, i) => make(`${i + 1}`, b));
  make("new", PODS[2]!);
  DISKS.forEach((b, i) => disk(`disk-${i + 1}`, b, "pvc"));
  text("name-primary-up", "primary", [], above(PODS[0]!), [-10, -80]);
  text("name-replicas-up", "replicas", [], above(PODS[2]!), [-4, -80]);
  text("name-primary", "primary", [], below(PODS[0]!), [-14, 60]);
  text("name-replicas", "replicas", [], below(PODS[2]!), [-6, 60]);
  text("name-replica-3", "replica", [], below(PODS[2]!), [14, 60]);
  text("name-gone", "gone", [], below(PODS[0]!), [-14, 60]);
  text("name-new", "newPrimary", [], below(PODS[1]!), [4, 60]);

  // Who looks after them.
  actors.set("you", chip(root, { look: "identity", at: YOU }));
  text("name-you", "you", [], [YOU.x + 0.2, YOU.y + 0.2, YOU.h], [14, -40]);
  call("to-op", point(-3.4, -4.2), point(-1.7, -4.2));
  paper("sheet", SHEET);
  text("name-sheet", "sheet", ["three"], [SHEET.x + 0.2, SHEET.y + 0.2, SHEET.h], [-6, -46]);
  program("op", OP);
  text("name-op", "op", [], above(OP), [14, -40]);
  program("op-side", OP_SIDE);
  text("name-picks", "op", [], above(OP_SIDE), [14, -40]);
  call("to-2", point(0, -2.9), point(0, -0.9));
  actors.set("svc", resource(root, { kind: "network", at: SVC, size: SVC, icon: "svc" }));
  text("name-svc", "svc", ["rw"], above(SVC), [-10, -46]);

  // A backup outside, and a new database from it.
  call("to-away", point(-3.6, 1.8), point(-2, 1.8));
  call("to-new", point(2, 1.8), point(3.6, 1.8));
  actors.set("away", server(root, { at: AWAY, size: AWAY }));
  text("name-db", "db", [], above(PODS[0]!), [-6, -60]);
  text("name-away", "outside", ["outSub"], below(AWAY), [-10, 60]);
  text("name-restored", "restored", ["restSub"], above(PODS[2]!), [-6, -60]);

  // The disks of the nodes, run by an operator too.
  NODES.forEach((b, i) => {
    actors.set(`n-${i + 1}`, resource(root, { kind: "node", at: b, size: b, icon: { id: "node", at: { x: 1.65, y: 1.65 }, size: 0.45 } }));
    disk(`d-${i + 1}`, NODE_DISKS[i]!, "vol");
  });
  program("rook", OP);
  text("name-rook", "rook", ["rookSub"], above(OP), [14, -40]);
  text("name-disks", "disks", [], below(NODES[1]!), [14, 50]);

  // Run it yourself, or not.
  call("to-own", point(-1.2, -2.9), point(-3, 0.5));
  call("to-managed", point(1.2, -2.9), point(3, 0.3));
  program("own", OWN);
  text("name-own", "own", ["ownSub"], below(OWN), [-20, 60]);
  actors.set("managed", server(root, { at: MANAGED, size: MANAGED }));
  text("name-managed", "managed", ["managedSub"], below(MANAGED), [8, 60]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: DatabaseState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: DatabaseState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<DatabaseState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<DatabaseState>({ view }) };
