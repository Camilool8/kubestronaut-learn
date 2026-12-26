import { app, caption, chip, chipSize, door, floor, glyph, link, lit, region, resource, solid } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { loopGlyph, note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 20.4 scene: an app, a server, a key and an API. Then the same four parts at Azure, AWS and Google, the two places
 * where a server can run, and the two kinds of rights that an agent may have.
 */
export interface VendorState {
  picture: "frame" | "azure" | "aws" | "google" | "places" | "rights" | "questions";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  frame: { picture: "frame" },
  azure: { picture: "azure" },
  aws: { picture: "aws" },
  google: { picture: "google" },
  places: { picture: "places" },
  rights: { picture: "rights" },
  questions: { picture: "questions" },
  recap: { picture: "rights" },
} satisfies Record<string, VendorState>;

type Picture = VendorState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  frame: ["agent", "srv", "key-1", "api", "f-1", "f-2", "f-3", "name-app", "name-srv", "name-key", "name-api"],
  azure: ["mach", "agent-2", "srv-2", "api-2", "z-1", "z-2", "name-az", "name-aksmcp", "name-aks", "name-mach"],
  aws: ["agent-3", "key-2", "hall", "srv-3", "api-3", "s-1", "s-2", "s-3", "name-yours", "name-iam", "name-eks"],
  google: ["mach-2", "agent-4", "srv-4", "house", "srv-5", "g-1", "name-yours-2", "name-g2", "name-g1"],
  places: ["mach-2", "srv-6", "key-3", "house-2", "srv-7", "book", "name-near", "name-far"],
  rights: ["agent-5", "key-4", "key-5", "cluster", "api-4", "r-1", "r-2", "r-3", "r-4", "name-kr", "name-cr", "name-clu"],
  questions: ["p-1", "p-2", "p-3", "p-4", "p-5", "name-a1", "name-a2", "name-a3", "name-a4", "name-a5"],
};
const LIGHTS: Record<Picture, string> = { frame: "srv", azure: "srv-2", aws: "srv-3", google: "srv-5", places: "", rights: "key-5", questions: "" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const PAPER = note(1.5);
const at = (across: number, down: number, z = 0): Box => seen(across, down, { w: PAPER.w, d: PAPER.d, h: 0.1 }, z);
const APP = { w: 1.5, d: 1.5, h: 0.9 };
const API = { w: 1.7, d: 1.7, h: 1.1 };
const KEY = chipSize("token");
const MACHINE = seen(-3, 0, { w: 5, d: 5, h: 0 });
const HALL = seen(3.4, 0, { w: 5, d: 5, h: 0 });
const MACH2 = seen(-3.4, 0, { w: 4.8, d: 4.8, h: 0 });
const HOUSE = seen(4.2, 0, { w: 3.6, d: 3.6, h: 0 });
const QUESTIONS = [[-4.4, -1.8], [0, -1.8], [4.4, -1.8], [-2.4, 2], [2.4, 2]] as const;

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["app", "srv", "key", "api", "az", "azSub", "aksmcp", "mach", "aks", "yours", "iam", "iamSub", "eks", "eksSub", "g1", "g1Sub", "g2", "g2Sub", "near", "nearSub", "far", "farSub", "kr", "krSub", "cr", "crSub", "clu", "a1", "a2", "a3", "a4", "a5"] as const;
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
  const paper = (id: string, b: Box) => actors.set(id, solid(root, { kind: "chip", cls: "chip", at: b, h: b.h, shape: PAPER, marks: PAPER.marks }));
  const tool = (id: string, b: Box) => actors.set(id, app(root, { at: b, size: b }));
  /** A whole cluster, or a namespace in it. */
  const place = (id: string, b: Box) => actors.set(id, region(root, { at: b, size: b, line: "dashed", fill: true }));
  const server = (id: string, b: Box) => {
    const g = resource(root, { kind: "control-plane", at: b, size: b, icon: "api" });
    door(g, { at: b, d: b.d, x: 0.35, w: b.w * 0.3, h: b.h * 0.6 });
    actors.set(id, g);
  };
  /** An agent: a program with a loop in it. */
  const agent = (id: string, b: Box) => {
    const g = resource(root, { kind: "app", at: b, size: b });
    glyph(g, loopGlyph(b.w * 0.62), { x: b.x + b.w * 0.19, y: b.y + b.d * 0.19, z: b.h });
    actors.set(id, g);
  };
  const key = (id: string, b: Box) => actors.set(id, chip(root, { look: "token", at: b }));
  const ground = (id: string, b: Box) => actors.set(id, region(root, { at: b, size: b, fill: true }));

  // The four parts.
  agent("agent", seen(-5.8, 0, APP));
  tool("srv", seen(-2, 0, APP));
  key("key-1", seen(1.6, 0, KEY));
  server("api", seen(5.4, 0, API));
  call("f-1", point(-4.4, 0), point(-3.4, 0));
  call("f-2", point(-0.6, 0), point(0.6, 0));
  call("f-3", point(2.6, 0), point(3.8, 0));
  text("name-app", "app", [], above(seen(-5.8, 0, APP)), [-10, -60]);
  text("name-srv", "srv", [], below(seen(-2, 0, APP)), [-20, 60]);
  text("name-key", "key", [], below(seen(1.6, 0, KEY)), [10, 70]);
  text("name-api", "api", [], above(seen(5.4, 0, API)), [-10, -50]);

  // Azure: both on your machine.
  ground("mach", MACHINE);
  agent("agent-2", seen(-3, -2.1, APP));
  tool("srv-2", seen(-3, 2.1, APP));
  server("api-2", seen(5, 0, API));
  call("z-1", point(-1.5, -1.9), point(3.4, -0.5));
  call("z-2", point(-1.5, 1.9), point(3.4, 0.5));
  text("name-az", "az", ["azSub"], above(seen(-3, -2.1, APP)), [-10, -40]);
  text("name-aksmcp", "aksmcp", [], below(seen(-3, 2.1, APP)), [30, 50]);
  text("name-aks", "aks", [], above(seen(5, 0, API)), [10, -60]);
  text("name-mach", "mach", [], [MACHINE.x + MACHINE.w * 0.12, MACHINE.y + MACHINE.d * 0.88, 0], [-20, 40]);

  // AWS: the server runs over there.
  agent("agent-3", seen(-5.8, 0, APP));
  key("key-2", seen(-2.6, 0, KEY));
  ground("hall", HALL);
  tool("srv-3", seen(1.6, 0, APP));
  server("api-3", seen(5.4, 0, API));
  call("s-1", point(-4.4, 0), point(-3.6, 0));
  call("s-2", point(-1.7, 0), point(0.1, 0));
  call("s-3", point(3.1, 0), point(3.8, 0));
  text("name-yours", "yours", [], above(seen(-5.8, 0, APP)), [-10, -60]);
  text("name-iam", "iam", ["iamSub"], below(seen(-2.6, 0, KEY)), [-20, 70]);
  text("name-eks", "eks", ["eksSub"], above(seen(1.6, 0, APP)), [10, -80]);

  // Google: one over there, and one on your machine.
  ground("mach-2", MACH2);
  agent("agent-4", seen(-3.4, -2.1, APP));
  tool("srv-4", seen(-3.4, 2.1, APP));
  ground("house", HOUSE);
  tool("srv-5", seen(4.2, 0, APP));
  call("g-1", point(-1.9, -1.9), point(2.6, -0.5));
  text("name-yours-2", "yours", [], above(seen(-3.4, -2.1, APP)), [-10, -40]);
  text("name-g2", "g2", ["g2Sub"], below(seen(-3.4, 2.1, APP)), [10, 50]);
  text("name-g1", "g1", ["g1Sub"], above(seen(4.2, 0, APP)), [10, -70]);

  // Two places.
  tool("srv-6", seen(-4.8, -0.2, APP));
  key("key-3", seen(-2.6, 0.6, KEY));
  ground("house-2", HOUSE);
  tool("srv-7", seen(3.3, -0.2, APP));
  paper("book", at(5.6, 0.6));
  text("name-near", "near", ["nearSub"], above(seen(-4.8, -0.2, APP)), [-10, -60]);
  text("name-far", "far", ["farSub"], below(HOUSE), [-10, 40]);

  // Two kinds of rights.
  agent("agent-5", seen(-5.4, 0, APP));
  key("key-4", seen(-1.6, -2, KEY));
  key("key-5", seen(-1.6, 2, KEY));
  place("cluster", seen(4.4, 0, { w: 3.6, d: 3.6, h: 0 }));
  server("api-4", seen(4.4, 0, API));
  call("r-1", point(-4, -0.7), point(-2.6, -1.6));
  call("r-2", point(-4, 0.7), point(-2.6, 1.6));
  call("r-3", point(-0.6, -1.7), point(2.8, -0.5));
  call("r-4", point(-0.6, 2), point(2.6, 1.9));
  text("name-kr", "kr", ["krSub"], above(seen(-1.6, -2, KEY)), [-10, -50]);
  text("name-cr", "cr", ["crSub"], below(seen(-1.6, 2, KEY)), [-20, 50]);
  text("name-clu", "clu", [], above(seen(4.4, 0, API)), [10, -60]);

  // Five questions.
  QUESTIONS.forEach(([x, y], i) => paper(`p-${i + 1}`, at(x, y)));
  (["a1", "a2", "a3"] as const).forEach((k, i) => text(`name-${k}`, k, [], above(at(QUESTIONS[i]![0], -1.8)), [-10, -46]));
  (["a4", "a5"] as const).forEach((k, i) => text(`name-${k}`, k, [], below(at(QUESTIONS[i + 3]![0], 2)), [i ? 10 : -10, 40]));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: VendorState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: VendorState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
  }
}

export const scene: SceneScript<VendorState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<VendorState>({ view }) };
