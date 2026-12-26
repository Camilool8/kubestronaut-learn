import { caption, chip, chipSize, door, floor, link, lit, pod, podStatus, region, resource, solid, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { helm, note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 19.8 scene: two clusters that passed the same tests, and only one can train a model. So there is a second list: its
 * six parts, its lines that must and should, the way to the badge, and what the badge does not say.
 */
export interface ConformState {
  picture: "gap" | "parts" | "must" | "should" | "way" | "read";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  gap: { picture: "gap" },
  parts: { picture: "parts" },
  must: { picture: "must" },
  should: { picture: "should" },
  way: { picture: "way" },
  read: { picture: "read" },
  recap: { picture: "should" },
} satisfies Record<string, ConformState>;

type Picture = ConformState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  gap: ["c-1", "c-2", "api-1", "api-2", "pod-1", "no-pod", "wheel-1", "wheel-2", "name-both", "name-runs", "name-fails"],
  parts: ["p-1", "p-2", "p-3", "p-4", "p-5", "p-6", "name-gpus", "name-net", "name-sch", "name-met", "name-sec", "name-ops"],
  must: ["musts", "name-must"],
  should: ["musts", "shoulds", "name-must", "name-should"],
  way: ["who", "sheet", "house", "badge", "w-1", "w-2", "w-3", "name-vendor", "name-cncf", "name-badge"],
  read: ["big", "stamp-fast", "name-one"],
};
const LIGHTS: Record<Picture, string> = { gap: "c-2", parts: "", must: "", should: "", way: "badge", read: "big" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const PAPER = note(1.5);
const at = (across: number, down: number, z = 0): Box => seen(across, down, { w: PAPER.w, d: PAPER.d, h: 0.1 }, z);
const WHO = chipSize("identity");
const POD = { w: 1.1, d: 1.25, h: 1.05 };
const CLUSTERS = [seen(-3.8, 0, { w: 3.9, d: 3.9, h: 0 }), seen(3.8, 0, { w: 3.9, d: 3.9, h: 0 })] as const;
const SMALL = { w: 1.3, d: 1.3, h: 0.9 };
const WHEEL = helm(1.1);
const wheelAt = (across: number, down: number): Box => seen(across, down, { w: WHEEL.w, d: WHEEL.d, h: 0.12 });
const PARTS = [[-4.4, -1.8], [0, -1.8], [4.4, -1.8], [-4.4, 1.8], [0, 1.8], [4.4, 1.8]].map(([x, y]) => at(x!, y!));
/** Eight lines on the left, seven on the right. */
const LINE = note(1);
const lineAt = (across: number, down: number): Box => seen(across, down, { w: LINE.w, d: LINE.d, h: 0.1 });
const grid = (middle: number, count: number): Box[] => Array.from({ length: count }, (_, i) => lineAt(middle + ((i % 2) - 0.5) * 2.2, -2.8 + Math.floor(i / 2) * 1.9));
const HOUSE = seen(4, -0.6, { w: 3.4, d: 3.4, h: 0 });
const BADGE = helm(1.8);
const LARGE = helm(3.4);

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["both", "runs", "fails", "gpus", "net", "sch", "met", "sec", "ops", "must", "mustSub", "should", "shouldSub", "vendor", "vendorSub", "cncf", "cncfSub", "badge", "badgeSub", "one", "oneSub", "fast"] as const;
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
  const make = (id: string, b: Box, kind: "pod" | "pod-alt" = "pod") => actors.set(`pod-${id}`, pod(root, { kind, at: b, size: b, id }));
  const gone = (id: string, b: Box) => actors.set(id, resource(root, { kind: "ghost", at: b, size: b }));
  const paper = (id: string, b: Box) => actors.set(id, solid(root, { kind: "chip", cls: "chip", at: b, h: b.h, shape: PAPER, marks: PAPER.marks }));
  const seal = (id: string, text: LabelKey, at: Pt3) => actors.set(id, stamp(root, { at, text: label(text) }));
  /** A whole cluster, or a namespace in it. */
  const place = (id: string, b: Box) => actors.set(id, region(root, { at: b, size: b, line: "dashed", fill: true }));
  const server = (id: string, b: Box) => {
    const g = resource(root, { kind: "control-plane", at: b, size: b, icon: "api" });
    door(g, { at: b, d: b.d, x: 0.35, w: b.w * 0.3, h: b.h * 0.6 });
    actors.set(id, g);
  };
  // Two clusters with the same badge.
  const wheel = (id: string, b: Box) => actors.set(id, solid(root, { kind: "chip", cls: "chip", at: b, h: b.h, shape: WHEEL, marks: WHEEL.marks }));
  CLUSTERS.forEach((b, i) => place(`c-${i + 1}`, b));
  [-3.8, 3.8].forEach((x, i) => {
    server(`api-${i + 1}`, seen(x - 1.3, -0.2, SMALL));
    wheel(`wheel-${i + 1}`, wheelAt(x, 2));
  });
  make("1", seen(-2.4, 0, POD));
  gone("no-pod", seen(5.2, 0, POD));
  text("name-both", "both", [], below(wheelAt(-3.8, 2)), [20, 60]);
  text("name-runs", "runs", [], above(seen(-2.4, 0, POD)), [-20, -70]);
  text("name-fails", "fails", [], above(seen(5.2, 0, POD)), [10, -70]);

  // The six parts of the list.
  PARTS.forEach((b, i) => paper(`p-${i + 1}`, b));
  (["gpus", "net", "sch"] as const).forEach((k, i) => text(`name-${k}`, k, [], above(PARTS[i]!), [-10, -46]));
  (["met", "sec", "ops"] as const).forEach((k, i) => text(`name-${k}`, k, [], below(PARTS[i + 3]!), [-10, 40]));

  // Eight lines that must, and seven that should.
  const lines = grid(-3, 8);
  const line = (parent: SVGGElement, b: Box) => solid(parent, { kind: "chip", cls: "chip", at: b, h: b.h, shape: LINE, marks: LINE.marks });
  const musts = line(root, lines[0]!);
  lines.slice(1).forEach((b) => line(musts, b));
  actors.set("musts", musts);
  const wishes = grid(3, 7);
  const dashed = (parent: SVGGElement, b: Box) => resource(parent, { kind: "ghost", at: b, size: b });
  const shoulds = dashed(root, wishes[0]!);
  wishes.slice(1).forEach((b) => dashed(shoulds, b));
  actors.set("shoulds", shoulds);
  text("name-must", "must", ["mustSub"], above(lines[0]!), [0, -40]);
  text("name-should", "should", ["shouldSub"], above(wishes[1]!), [0, -40]);

  // From the vendor to the CNCF, and back with a badge.
  actors.set("who", chip(root, { look: "identity", at: seen(-5.4, -0.6, WHO) }));
  paper("sheet", at(-1, -2));
  actors.set("house", region(root, { at: HOUSE, size: HOUSE, fill: true }));
  actors.set("badge", solid(root, { kind: "chip", cls: "chip", at: seen(-1, 2.6, { w: BADGE.w, d: BADGE.d, h: 0.15 }), h: 0.15, shape: BADGE, marks: BADGE.marks }));
  call("w-1", point(-4.2, -1), point(-2.4, -1.7));
  call("w-2", point(0.4, -1.8), point(2, -1.2));
  call("w-3", point(2.2, 0.8), point(0.9, 1.9));
  text("name-vendor", "vendor", ["vendorSub"], above(seen(-5.4, -0.6, WHO)), [-10, -60]);
  text("name-cncf", "cncf", ["cncfSub"], point(4, -3, 0), [10, -40]);
  text("name-badge", "badge", ["badgeSub"], below(seen(-1, 2.6, { w: BADGE.w, d: BADGE.d, h: 0.15 })), [-20, 36]);

  // What it says, and what it does not say.
  const LARGE_AT = seen(-1, 0, { w: LARGE.w, d: LARGE.d, h: 0.2 });
  actors.set("big", solid(root, { kind: "chip", cls: "chip", at: LARGE_AT, h: 0.2, shape: LARGE, marks: LARGE.marks }));
  text("name-one", "one", ["oneSub"], above(LARGE_AT), [-10, -50]);
  seal("stamp-fast", "fast", point(3.6, 2));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: ConformState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: ConformState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<ConformState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<ConformState>({ view }) };
