import { app, caption, floor, link, lit, pod, podStatus, resource, solid, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import type { IconId } from "../../../engine/shapes";
import { disc, note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 18.1 scene: the shop as one program, and then as three. Each picture shows one thing that keeps the three apart:
 * a name, a config from outside, data outside, and a limit for the waiting.
 */
export interface CoupledState {
  picture: "one" | "split" | "name" | "config" | "state" | "wait" | "price";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  one: { picture: "one" },
  split: { picture: "split" },
  name: { picture: "name" },
  config: { picture: "config" },
  state: { picture: "state" },
  wait: { picture: "wait" },
  price: { picture: "price" },
  recap: { picture: "split" },
} satisfies Record<string, CoupledState>;

type Picture = CoupledState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  one: ["old", "change", "goes", "name-old", "name-line"],
  split: ["pod-1", "pod-2", "pod-3", "change-2", "goes-2", "name-shop", "name-orders", "name-pay"],
  name: ["pod-4", "svc", "no-pod", "pod-5", "pod-6", "asks", "to-1", "to-2", "name-svc", "name-new"],
  config: ["cfg-t", "pod-t", "db-t", "reads-t", "uses-t", "cfg-p", "pod-p", "db-p", "reads-p", "uses-p", "name-test", "name-prod", "name-same"],
  state: ["pod-7", "no-copy", "pod-8", "db", "s-1", "s-2", "name-cart", "name-db"],
  wait: ["pod-9", "no-pay", "tries", "stamp-nope", "name-asks", "name-payw"],
  price: ["old-2", "pod-10", "pod-11", "pod-12", "n-1", "n-2", "name-ins", "name-net"],
};
const LIGHTS: Record<Picture, string> = { one: "old", split: "pod-3", name: "svc", config: "cfg-p", state: "db", wait: "pod-9", price: "" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const PAPER = note(1.5);
const OLD = seen(3, 0, { w: 2.2, d: 2.2, h: 1.9 });
const CHANGE = seen(-4, 0, { w: PAPER.w, d: PAPER.d, h: 0.1 });
const POD = { w: 1.3, d: 1.5, h: 1.2 };
const THREE = [-4.6, 0, 4.6].map((x) => seen(x, -1, POD));
const CHANGE_2 = seen(4.6, 3.2, { w: PAPER.w, d: PAPER.d, h: 0.1 });
const ONE = seen(-5, 0, POD);
const SVC = seen(-0.8, 0, { w: 1.7, d: 1.7, h: 0.6 });
const BEHIND = [seen(4.2, -2.2, POD), seen(4.2, 0.2, POD), seen(4.2, 2.6, POD)];
const CFG = { w: 1.3, d: 1.3, h: 0.5 };
const DB = { w: 1.5, d: 1.5, h: 1 };
const STORE = seen(4, 0, { w: 2, d: 2, h: 1.3 });
const COPIES = [-2.3, 0, 2.3].map((down) => seen(-3.6, down, POD));
const SMALL = seen(-4.4, 0, { w: 1.8, d: 1.8, h: 1.5 });
const CHAIN = [0, 3, 6].map((x) => seen(x, 0, { w: 1.1, d: 1.25, h: 1 }));

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["old", "oldSub", "line", "lineSub", "shop", "orders", "pay", "svc", "svcSub", "new", "newSub", "test", "testSub", "prod", "prodSub", "same", "cart", "cartSub", "db", "dbSub", "nope", "asks", "asksSub", "ins", "insSub", "net", "netSub"] as const;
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
  const block = (id: string, b: Box, icon: IconId, kind: "controller" | "network" | "config" = "controller") => actors.set(id, resource(root, { kind, at: b, size: b, icon }));
  const tool = (id: string, b: Box) => actors.set(id, app(root, { at: b, size: b }));
  /** A database or a store: a brown cylinder with bands. */
  const store = (id: string, b: Box) => actors.set(id, solid(root, { kind: "app", cls: "store", at: b, h: b.h, shape: { ring: disc(b.w), w: b.w, d: b.d }, bands: [b.h * 0.34, b.h * 0.68] }));
  // One program, and one small change to it.
  tool("old", OLD);
  paper("change", CHANGE);
  call("goes", point(-2.2, 0), point(0.8, 0));
  text("name-old", "old", ["oldSub"], above(OLD), [-10, -50]);
  text("name-line", "line", ["lineSub"], below(CHANGE), [-10, 60]);

  // Three programs, and the same change.
  make("1", THREE[0]!);
  make("2", THREE[1]!);
  make("3", THREE[2]!, "pod-alt");
  paper("change-2", CHANGE_2);
  call("goes-2", point(4.6, 2), point(4.6, 0.8));
  text("name-shop", "shop", [], above(THREE[0]!), [-10, -50]);
  text("name-orders", "orders", [], above(THREE[1]!), [0, -50]);
  text("name-pay", "pay", [], above(THREE[2]!), [10, -50]);

  // A name in front of Pods that come and go.
  make("4", ONE);
  block("svc", SVC, "svc", "network");
  make("5", BEHIND[0]!);
  gone("no-pod", BEHIND[1]!);
  make("6", BEHIND[2]!);
  call("asks", point(-3.6, 0), point(-2.6, 0));
  call("to-1", point(0.9, -0.3), point(2.8, -1.7));
  call("to-2", point(0.9, 0.5), point(2.8, 2.3));
  text("name-svc", "svc", ["svcSub"], above(SVC), [-10, -90]);
  text("name-new", "new", ["newSub"], below(BEHIND[2]!), [-20, 40]);

  // The same image in two places.
  for (const [t, down] of [["t", -2], ["p", 2.2]] as const) {
    const [cfg, one, db] = [seen(-3.8, down, CFG), seen(0, down, POD), seen(3.8, down, DB)];
    block(`cfg-${t}`, cfg, "cm", "config");
    make(t, one);
    store(`db-${t}`, db);
    call(`reads-${t}`, point(-2.5, down), point(-1.3, down));
    call(`uses-${t}`, point(1.3, down), point(2.4, down));
  }
  text("name-test", "test", ["testSub"], above(seen(-3.8, -2, CFG)), [-10, -50]);
  text("name-same", "same", [], above(seen(0, -2, POD)), [10, -40]);
  text("name-prod", "prod", ["prodSub"], below(seen(-3.8, 2.2, CFG)), [-10, 40]);

  // Copies that keep nothing, and a database that does.
  make("7", COPIES[0]!);
  gone("no-copy", COPIES[1]!);
  make("8", COPIES[2]!);
  store("db", STORE);
  call("s-1", point(-2.2, -1.9), point(1.9, -0.4));
  call("s-2", point(-2.2, 1.9), point(1.9, 0.6));
  text("name-cart", "cart", ["cartSub"], above(COPIES[0]!), [-10, -40]);
  text("name-db", "db", ["dbSub"], [STORE.x + 0.4, STORE.y + 0.4, STORE.h], [10, -50]);

  // A limit for the waiting.
  make("9", seen(-4, 0, POD));
  gone("no-pay", seen(4, 0, POD));
  call("tries", point(-2.5, 0), point(2.5, 0));
  seal("stamp-nope", "nope", point(0, 1.8));
  text("name-asks", "asks", ["asksSub"], above(seen(-4, 0, POD)), [-10, -50]);
  text("name-payw", "pay", [], above(seen(4, 0, POD)), [10, -50]);

  // What it costs.
  tool("old-2", SMALL);
  CHAIN.forEach((b, i) => make(String(i + 10), b));
  call("n-1", point(1.1, 0), point(1.9, 0));
  call("n-2", point(4.1, 0), point(4.9, 0));
  text("name-ins", "ins", ["insSub"], above(SMALL), [-10, -50]);
  text("name-net", "net", ["netSub"], below(CHAIN[1]!), [0, 60]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: CoupledState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: CoupledState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<CoupledState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<CoupledState>({ view }) };
