import { app, caption, door, floor, link, lit, region, resource, solid, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { disc, note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 13.2 scene: the API groups of 3.4, and a kind that the cluster does not know. A CRD adds a group with the kind Backup.
 * Then one Backup goes the way of every object: the API server checks it and stores it in etcd, and nothing else happens.
 */
export interface KindsState {
  picture: "unknown" | "crd" | "object" | "schema" | "nothing" | "delete";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  unknown: { picture: "unknown" },
  crd: { picture: "crd" },
  object: { picture: "object" },
  schema: { picture: "schema" },
  nothing: { picture: "nothing" },
  delete: { picture: "delete" },
  recap: { picture: "crd" },
} satisfies Record<string, KindsState>;

type Picture = KindsState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  unknown: ["group-core", "core-0", "core-1", "group-apps", "apps-0", "apps-1", "no-kind", "name-core", "name-apps", "name-unknown"],
  crd: ["group-core", "core-0", "core-1", "group-apps", "apps-0", "apps-1", "group-mine", "mine", "crd", "adds", "name-core", "name-apps", "name-mine", "name-crd"],
  object: ["kubectl", "sends", "api", "etcd", "stores", "nightly", "name-kubectl", "name-nightly", "name-etcd"],
  schema: ["kubectl", "sends", "api", "etcd", "bad", "stamp-refused", "name-kubectl", "name-bad", "name-checks"],
  nothing: ["api", "etcd", "stores", "nightly", "node", "name-only", "name-node"],
  delete: ["kubectl", "sends", "api", "etcd", "gone", "name-gone", "name-deletes"],
};
const LIGHTS: Record<Picture, string> = { unknown: "no-kind", crd: "crd", object: "nightly", schema: "bad", nothing: "node", delete: "gone" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const PAPER = note(1.25);
const BIG = note(1.7);
const PLOT = { w: 3.3, d: 3.3, h: 0 };
const CUBE = { w: 1.25, d: 1.25, h: 0.55 };
/** The groups of 3.4, left to right, and the place of a new one. */
const [CORE, APPS, MINE] = [-6.9, 0, 6.9].map((x) => seen(x, 0.6, PLOT)) as [Box, Box, Box];
const kindAt = (g: Box, i: number): Box => ({ x: g.x + (i ? 1.75 : 0.3), y: g.y + (i ? 0.3 : 1.75), z: 0, ...CUBE });
const KIND = seen(6.9, 0.6, { w: PAPER.w, d: PAPER.d, h: 0.1 });
const CRD = seen(6.9, -5, { w: BIG.w, d: BIG.d, h: 0.1 });

const KUBECTL = seen(-5.6, 0.4, { w: 1.7, d: 1.7, h: 0.8 });
const API = seen(0, 0.4, { w: 2.3, d: 2.3, h: 1.1 });
const ETCD = seen(5.4, 0.4, { w: 1.7, d: 1.7, h: 0.9 });
const NIGHTLY = seen(0, 0.4, { w: PAPER.w, d: PAPER.d, h: 0.1 }, API.h);
const BAD = seen(-2.8, 4.4, { w: PAPER.w, d: PAPER.d, h: 0.1 });
const NODE = seen(0, 6.6, { w: 3.4, d: 3.4, h: 0.25 });

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["core", "coreSub", "apps", "appsSub", "unknown", "unknownSub", "mine", "mineSub", "crd", "crdSub", "kubectl", "you", "api", "checks", "nightly", "like", "etcd", "bad", "badSub", "refused", "only", "node", "nothing", "gone", "goneSub", "crdGone", "crdGoneSub"] as const;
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
  const gone = (id: string, b: Box) => actors.set(id, resource(root, { kind: "ghost", at: b, size: b }));
  const paper = (id: string, b: Box) => actors.set(id, solid(root, { kind: "chip", cls: "chip", at: b, h: b.h, shape: PAPER, marks: PAPER.marks }));
  const seal = (id: string, text: LabelKey, at: Pt3) => actors.set(id, stamp(root, { at, text: label(text) }));
  // The kinds that a cluster knows, in their groups.
  const plot = (id: string, b: Box) => actors.set(`group-${id}`, region(root, { at: b, size: b, line: "dotted" }));
  plot("core", CORE);
  actors.set("core-0", resource(root, { kind: "pod", at: kindAt(CORE, 0), size: CUBE, icon: "pod" }));
  actors.set("core-1", resource(root, { kind: "network", at: kindAt(CORE, 1), size: CUBE, icon: "svc" }));
  plot("apps", APPS);
  actors.set("apps-0", resource(root, { kind: "controller", at: kindAt(APPS, 0), size: CUBE, icon: "deploy" }));
  actors.set("apps-1", resource(root, { kind: "controller", at: kindAt(APPS, 1), size: CUBE, icon: "sts" }));
  plot("mine", MINE);
  const under = (b: Box): Pt3 => [b.x + b.w * 0.5, b.y + b.d, 0];
  text("name-core", "core", ["coreSub"], under(CORE), [-16, 60]);
  text("name-apps", "apps", ["appsSub"], under(APPS), [0, 60]);
  text("name-mine", "mine", ["mineSub"], under(MINE), [16, 60]);
  gone("no-kind", { ...KIND, h: 0.35 });
  text("name-unknown", "unknown", ["unknownSub"], below(KIND), [16, 70]);
  paper("mine", KIND);
  actors.set("crd", solid(root, { kind: "chip", cls: "chip", at: CRD, h: CRD.h, shape: BIG, marks: BIG.fold, icon: "crd", iconFrac: 0.62 }));
  call("adds", point(6.9, -3.3), point(6.9, -1.7));
  text("name-crd", "crd", ["crdSub"], above(CRD), [-80, -30]);

  // One object, from you to etcd.
  actors.set("kubectl", app(root, { at: KUBECTL, size: KUBECTL }));
  text("name-kubectl", "kubectl", ["you"], above(KUBECTL), [-20, -50]);
  text("name-deletes", "crdGone", ["crdGoneSub"], above(KUBECTL), [-20, -50]);
  call("sends", point(-3.9, 0.6), point(-1.9, 0.6));
  const api = resource(root, { kind: "control-plane", at: API, size: API });
  door(api, { at: API, d: API.d, x: 0.4, w: 0.6, h: API.h * 0.6 });
  actors.set("api", api);
  actors.set("etcd", solid(root, { kind: "control-plane", cls: "etcd", at: ETCD, h: ETCD.h, shape: { ring: disc(ETCD.w), w: ETCD.w, d: ETCD.d }, bands: [ETCD.h * 0.34, ETCD.h * 0.68], icon: "etcd", iconFrac: 0.6 }));
  call("stores", point(1.9, 0.6), point(3.8, 0.6));
  text("name-etcd", "etcd", [], below(ETCD), [20, 50]);
  paper("nightly", NIGHTLY);
  text("name-nightly", "nightly", ["like"], above(NIGHTLY), [30, -60]);
  text("name-only", "nightly", ["only"], above(NIGHTLY), [30, -60]);
  gone("gone", { ...NIGHTLY, h: 0.3 });
  text("name-gone", "gone", ["goneSub"], above(NIGHTLY), [30, -60]);
  paper("bad", BAD);
  text("name-bad", "bad", ["badSub"], below(BAD), [-30, 40]);
  text("name-checks", "api", ["checks"], above(API), [30, -60]);
  seal("stamp-refused", "refused", point(0.6, 4.6));
  actors.set("node", resource(root, { kind: "node", at: NODE, size: NODE }));
  text("name-node", "node", ["nothing"], below(NODE), [50, 10]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: KindsState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: KindsState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
  }
}

export const scene: SceneScript<KindsState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<KindsState>({ view }) };
