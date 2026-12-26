import { app, caption, container, floor, link, lit, pod, podStatus, resource, solid } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import type { IconId } from "../../../engine/shapes";
import { cloud, helm, note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 17.1 scene: first an old app that only stands in a cloud. Then what cloud native means: one way for all places,
 * parts that are loosely tied, five words for a good system, and small changes.
 */
export interface NativeState {
  picture: "word" | "way" | "loose" | "five" | "tools" | "often";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  word: { picture: "word" },
  way: { picture: "way" },
  loose: { picture: "loose" },
  five: { picture: "five" },
  tools: { picture: "tools" },
  often: { picture: "often" },
  recap: { picture: "loose" },
} satisfies Record<string, NativeState>;

type Picture = NativeState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  word: ["sky", "old", "name-old", "name-sky"],
  way: ["files", "go-1", "go-2", "public", "own", "pod-1", "pod-2", "name-files", "name-pub", "name-own"],
  loose: ["pod-3", "pod-4", "no-mail", "to-orders", "to-mail", "name-shop", "name-orders", "name-mail"],
  five: ["s-1", "s-2", "s-3", "s-4", "s-5", "name-sec", "name-res", "name-man", "name-sus", "name-obs"],
  tools: ["con", "mesh", "api", "wheel", "name-con", "name-mesh", "name-api", "name-k8s"],
  often: ["big", "small", "name-big", "name-small"],
};
const LIGHTS: Record<Picture, string> = { word: "old", way: "files", loose: "pod-3", five: "s-2", tools: "wheel", often: "" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const SKY = cloud(4.6);
const SKY_AT = seen(0, 0.4, { w: SKY.w, d: SKY.d, h: 0.3 });
const OLD = seen(0, 0, { w: 1.9, d: 1.9, h: 1.7 }, 0.3);
const POD = { w: 1.05, d: 1.2, h: 1 };
const PAPER = note(1.7);
const FILES = seen(-4.6, 0, { w: PAPER.w, d: PAPER.d, h: 0.1 });
const AIR = cloud(3.2);
const PUBLIC = seen(3.4, -2, { w: AIR.w, d: AIR.d, h: 0.3 });
const OWN = seen(3.4, 2.2, { w: 2, d: 2, h: 0.3 });
const SHOP = seen(-3.6, 0, { w: 1.4, d: 1.6, h: 1.3 });
const ORDERS = seen(2.8, -2, { w: 1.4, d: 1.6, h: 1.3 });
const MAIL = seen(2.8, 2, { w: 1.4, d: 1.6, h: 1.3 });
const STONE = { w: 1.5, d: 1.5, h: 0.5 };
/** Three words above, and two below. */
const FIVE = [seen(-4.8, -1, STONE), seen(0, -1, STONE), seen(4.8, -1, STONE), seen(-2.4, 1.2, STONE), seen(2.4, 1.2, STONE)];
const BOX = seen(-5.4, 0, { w: 1.5, d: 1.5, h: 0.9 });
const MESH = seen(-1.9, 0, { w: 1.6, d: 1.6, h: 0.5 });
const API = seen(1.6, 0, { w: PAPER.w, d: PAPER.d, h: 0.1 });
const WHEEL = helm(2.3);
const WHEEL_AT = seen(5.4, 0, { w: WHEEL.w, d: WHEEL.d, h: 0.3 });
const BIG = seen(-4.6, 0, { w: 2.4, d: 2.4, h: 1.9 });
const SMALL = [0, 1, 2, 3, 4, 5].map((i) => seen(-0.6 + i * 1.25, 0, { w: 0.9, d: 0.9, h: 0.3 }));

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["old", "oldSub", "sky", "files", "pub", "own", "shop", "shopSub", "orders", "mail", "mailSub", "sec", "res", "man", "sus", "obs", "con", "mesh", "api", "k8s", "k8sSub", "big", "bigSub", "small", "smallSub"] as const;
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
  const make = (id: string, b: Box) => actors.set(`pod-${id}`, pod(root, { kind: "pod", at: b, size: b, id }));
  const gone = (id: string, b: Box) => actors.set(id, resource(root, { kind: "ghost", at: b, size: b }));
  const paper = (id: string, b: Box) => actors.set(id, solid(root, { kind: "chip", cls: "chip", at: b, h: b.h, shape: PAPER, marks: PAPER.marks }));
  const block = (id: string, b: Box, icon: IconId, kind: "controller" | "network" | "config" = "controller") => actors.set(id, resource(root, { kind, at: b, size: b, icon }));
  const stone = (id: string, b: Box) => actors.set(id, resource(root, { kind: "chip", at: b, size: b }));
  actors.set("sky", solid(root, { kind: "chip", cls: "cloud", at: SKY_AT, h: SKY_AT.h, shape: SKY, marks: [] }));
  actors.set("old", app(root, { at: OLD, size: OLD }));
  text("name-old", "old", ["oldSub"], above(OLD), [-20, -50]);
  text("name-sky", "sky", [], point(1.4, 2.4), [20, 50]);

  // One way to bring an app to any place.
  paper("files", FILES);
  actors.set("public", solid(root, { kind: "chip", cls: "cloud", at: PUBLIC, h: PUBLIC.h, shape: AIR, marks: [] }));
  actors.set("own", resource(root, { kind: "node", at: OWN, size: OWN }));
  make("1", seen(3.4, -2, POD, 0.3));
  make("2", seen(3.4, 2.2, POD, 0.3));
  call("go-1", point(-2.9, -0.4), point(1.1, -1.7));
  call("go-2", point(-2.9, 0.5), point(1.3, 1.9));
  text("name-files", "files", [], above(FILES), [-10, -60]);
  text("name-pub", "pub", [], point(3.4, -3, 1.3), [10, -50]);
  text("name-own", "own", [], below(OWN), [-20, 40]);

  // Parts that are loosely tied.
  make("3", SHOP);
  make("4", ORDERS);
  gone("no-mail", MAIL);
  call("to-orders", point(-2.2, -0.4), point(1.4, -1.6));
  call("to-mail", point(-2.2, 0.6), point(1.4, 1.8));
  text("name-shop", "shop", ["shopSub"], above(SHOP), [-10, -50]);
  text("name-orders", "orders", [], above(ORDERS), [10, -40]);
  text("name-mail", "mail", ["mailSub"], below(MAIL), [-10, 40]);

  // The five words.
  FIVE.forEach((b, i) => stone(`s-${i + 1}`, b));
  text("name-sec", "sec", [], above(FIVE[0]!), [-10, -50]);
  text("name-res", "res", [], above(FIVE[1]!), [0, -50]);
  text("name-obs", "obs", [], above(FIVE[2]!), [10, -50]);
  text("name-man", "man", [], below(FIVE[3]!), [-10, 50]);
  text("name-sus", "sus", [], below(FIVE[4]!), [10, 50]);

  // Tools that the text names, and one that it does not.
  actors.set("con", container(root, { at: BOX, size: BOX, cls: "container" }));
  block("mesh", MESH, "svc", "network");
  paper("api", API);
  actors.set("wheel", solid(root, { kind: "chip", cls: "chip", at: WHEEL_AT, h: WHEEL_AT.h, shape: WHEEL, marks: WHEEL.marks }));
  text("name-con", "con", [], above(BOX), [-10, -50]);
  text("name-mesh", "mesh", [], below(MESH), [-10, 60]);
  text("name-api", "api", [], above(API), [0, -70]);
  text("name-k8s", "k8s", ["k8sSub"], point(5.4, 1.1), [-20, 60]);

  // One big change, or many small ones.
  stone("big", BIG);
  const first = resource(root, { kind: "chip", at: SMALL[0]!, size: SMALL[0]! });
  SMALL.slice(1).forEach((b) => resource(first, { kind: "chip", at: b, size: b }));
  actors.set("small", first);
  text("name-big", "big", ["bigSub"], above(BIG), [-10, -50]);
  text("name-small", "small", ["smallSub"], below(SMALL[3]!), [0, 60]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: NativeState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: NativeState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<NativeState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<NativeState>({ view }) };
