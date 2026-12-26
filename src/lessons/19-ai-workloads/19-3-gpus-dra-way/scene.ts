import { caption, card, floor, glyph, link, lit, pod, podStatus, resource, solid } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { note, slotsGlyph } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 19.3 scene: as in lesson 9.7, sheets describe the graphics cards and a claim describes the need. Here a driver
 * writes the sheets, a template makes the claims, and an old Pod gets a claim that nobody wrote.
 */
export interface ClaimState {
  picture: "say" | "driver" | "template" | "found" | "or" | "old" | "limits";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  say: { picture: "say" },
  driver: { picture: "driver" },
  template: { picture: "template" },
  found: { picture: "found" },
  or: { picture: "or" },
  old: { picture: "old" },
  limits: { picture: "limits" },
  recap: { picture: "found" },
} satisfies Record<string, ClaimState>;

type Picture = ClaimState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  say: ["pod-s", "claim-s", "wants", "name-train", "name-claim"],
  driver: ["left", "right", "gpu-1", "gpu-2", "pod-d1", "pod-d2", "slice-1", "slice-2", "up-1", "up-2", "name-drv", "name-slice"],
  template: ["tmpl", "t-1", "t-2", "claim-1", "claim-2", "u-1", "u-2", "pod-1", "pod-2", "name-tmpl", "name-each"],
  found: ["left", "right", "gpu-1", "gpu-2", "sched", "picks", "pod-t", "name-sched", "name-no", "name-yes"],
  or: ["claim-o", "left", "right", "gpu-1", "gpu-3", "gpu-4", "one", "other", "name-first", "name-alt"],
  old: ["pod-l", "class", "made", "knows", "gives", "name-old", "name-cls", "name-made"],
  limits: ["wide", "gpu-w", "pod-has", "pod-more", "name-has", "name-more"],
};
const LIGHTS: Record<Picture, string> = { say: "claim-s", driver: "slice-2", template: "tmpl", found: "gpu-2", or: "claim-o", old: "made", limits: "pod-more" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const PAPER = note(1.6);
const at = (across: number, down: number, z = 0): Box => seen(across, down, { w: PAPER.w, d: PAPER.d, h: 0.1 }, z);
const LOW = 0.3;
const POD = { w: 1.1, d: 1.25, h: 1.05 };
const GPU = { w: 1, d: 1, h: 0.1 };
const PAIR = [seen(-3.8, 2.2, { w: 3.8, d: 3.8, h: LOW }), seen(3.8, 2.2, { w: 3.8, d: 3.8, h: LOW })] as const;
const BIG = note(2.4);
const NEED = seen(2.6, 0, { w: BIG.w, d: BIG.d, h: 0.12 });
const TOP = seen(0, -3.2, { w: 1.6, d: 1.6, h: 0.9 });
const WIDE = seen(-2, 0.4, { w: 4.4, d: 4.4, h: LOW });

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["train", "claim", "claimSub", "drv", "drvSub", "slice", "sliceSub", "tmpl", "tmplSub", "each", "eachSub", "sched", "no", "noSub", "yes", "yesSub", "first", "firstSub", "alt", "altSub", "old", "oldSub", "cls", "clsSub", "made", "madeSub", "has", "more", "moreSub"] as const;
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
  const paper = (id: string, b: Box) => actors.set(id, solid(root, { kind: "chip", cls: "chip", at: b, h: b.h, shape: PAPER, marks: PAPER.marks }));
  const plate = (id: string, b: Box) => actors.set(id, resource(root, { kind: "node", at: b, size: b }));
  /** A graphics card: a chip card, as in lesson 9.7. */
  const gpu = (id: string, b: Box) => actors.set(id, card(root, { sign: "cpu", at: b }));
  const brain = (id: string, b: Box) => {
    const g = resource(root, { kind: "control-plane", at: b, size: b });
    glyph(g, slotsGlyph(b.w * 0.62), { x: b.x + b.w * 0.19, y: b.y + b.d * 0.19, z: b.h });
    actors.set(id, g);
  };
  // A Pod, and what it needs in words.
  make("s", seen(-4, 0, POD));
  const large = (id: string, b: Box) => actors.set(id, solid(root, { kind: "chip", cls: "chip", at: b, h: b.h, shape: BIG, marks: BIG.marks }));
  large("claim-s", NEED);
  call("wants", point(-2.6, 0), point(0.2, 0));
  text("name-train", "train", [], above(seen(-4, 0, POD)), [-10, -60]);
  text("name-claim", "claim", ["claimSub"], above(NEED), [10, -60]);

  // A driver on each node writes down what is there.
  plate("left", PAIR[0]);
  plate("right", PAIR[1]);
  gpu("gpu-1", seen(-2.7, 2.7, GPU, LOW));
  gpu("gpu-2", seen(2.7, 2.7, GPU, LOW));
  make("d1", seen(-4.7, 1.7, POD, LOW));
  make("d2", seen(4.7, 1.7, POD, LOW));
  paper("slice-1", at(-2.2, -2.8));
  paper("slice-2", at(2.2, -2.8));
  call("up-1", point(-4, -1.3), point(-3.2, -2.1));
  call("up-2", point(4, -1.3), point(3.2, -2.1));
  text("name-drv", "drv", ["drvSub"], below(PAIR[0]), [-10, 30]);
  text("name-slice", "slice", ["sliceSub"], above(at(2.2, -2.8)), [10, -36]);

  // A template makes a claim for each Pod.
  large("tmpl", seen(-4.2, 0, { w: BIG.w, d: BIG.d, h: 0.12 }));
  [-2.2, 2.2].forEach((down, i) => {
    call(`t-${i + 1}`, point(-1.8, down * 0.3), point(-0.2, down * 0.8));
    paper(`claim-${i + 1}`, at(1.4, down));
    call(`u-${i + 1}`, point(4, down), point(3, down));
    make(String(i + 1), seen(5.2, down, POD));
  });
  text("name-tmpl", "tmpl", ["tmplSub"], below(seen(-4.2, 0, { w: BIG.w, d: BIG.d, h: 0.12 })), [0, 60]);
  text("name-each", "each", ["eachSub"], above(at(1.4, -2.2)), [-10, -50]);

  // The scheduler compares, and takes the card that fits.
  brain("sched", TOP);
  call("picks", point(1.1, -2), point(2.5, 1.5));
  make("t", seen(4.7, 1.7, POD, LOW));
  text("name-sched", "sched", [], above(TOP), [-10, -40]);
  text("name-no", "no", ["noSub"], below(PAIR[0]), [-10, 30]);
  text("name-yes", "yes", ["yesSub"], below(PAIR[1]), [-10, 30]);

  // A first choice, and a second one.
  paper("claim-o", at(0, -3));
  gpu("gpu-3", seen(2.9, 2.4, GPU, LOW));
  gpu("gpu-4", seen(4.7, 2.4, GPU, LOW));
  call("one", point(-1, -2), point(-2.4, 1.2));
  call("other", point(1, -2), point(3, 0.2));
  text("name-first", "first", ["firstSub"], below(PAIR[0]), [-10, 30]);
  text("name-alt", "alt", ["altSub"], below(PAIR[1]), [-10, 30]);

  // An old Pod asks for a number, and gets a claim.
  make("l", seen(-5, 0, POD));
  paper("class", at(0, 0));
  paper("made", at(5, 0));
  call("knows", point(-3.6, 0), point(-1.6, 0));
  call("gives", point(1.6, 0), point(3.4, 0));
  text("name-old", "old", ["oldSub"], above(seen(-5, 0, POD)), [-10, -60]);
  text("name-cls", "cls", ["clsSub"], below(at(0, 0)), [-20, 70]);
  text("name-made", "made", ["madeSub"], above(at(5, 0)), [-10, -60]);

  // One Pod has the card, and a more important one waits.
  plate("wide", WIDE);
  gpu("gpu-w", seen(-2, 1.7, GPU, LOW));
  make("has", seen(-2, -0.4, POD, LOW));
  make("more", seen(4.4, 0.4, POD));
  text("name-has", "has", [], above(seen(-2, -0.4, POD, LOW)), [-10, -60]);
  text("name-more", "more", ["moreSub"], below(seen(4.4, 0.4, POD)), [-30, 60]);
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
    if (id.startsWith("pod-")) podStatus(el, id === "pod-more" ? "starting" : "ready");
  }
}

export const scene: SceneScript<ClaimState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<ClaimState>({ view }) };
