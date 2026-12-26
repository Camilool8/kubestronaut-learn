import { app, caption, door, floor, laptop, link, lit, pod, podStatus, region, resource, solid } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 12.10 scene: an attacker with a stolen token at the API server, and then inside a Pod. The audit log is written next to the API server,
 * a sensor on the node sees what happens inside the Pod, and at the end the Pod is cut off.
 */
export interface TraceState {
  picture: "assume" | "audit" | "levels" | "blind" | "runtime" | "respond" | "recap";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  assume: { picture: "assume" },
  audit: { picture: "audit" },
  levels: { picture: "levels" },
  blind: { picture: "blind" },
  runtime: { picture: "runtime" },
  respond: { picture: "respond" },
  recap: { picture: "recap" },
} satisfies Record<string, TraceState>;

type Picture = TraceState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  assume: ["laptop", "api", "node", "pod-shop", "asks", "starts", "name-att", "name-api", "name-shop"],
  audit: ["laptop", "api", "node", "pod-shop", "asks", "starts", "writes", "log", "name-att-only", "name-log"],
  levels: ["level-1", "level-2", "level-3", "name-level-1", "name-level-2", "name-level-3"],
  blind: ["laptop", "api", "node", "pod-shop", "asks", "starts", "writes", "log", "name-att-only", "name-log-exec", "name-shop-blind"],
  runtime: ["laptop", "api", "node", "pod-shop", "asks", "starts", "writes", "log", "falco", "watches", "alert", "name-falco", "name-alert"],
  respond: ["api", "node", "pod-shop", "writes", "log", "falco", "alert", "fence", "name-cut"],
  recap: ["laptop", "api", "node", "pod-shop", "asks", "starts", "writes", "log", "falco", "watches", "alert", "name-log", "name-falco", "name-alert"],
};
const LIGHTS: Record<Picture, string> = { assume: "laptop", audit: "log", levels: "level-1", blind: "pod-shop", runtime: "falco", respond: "fence", recap: "falco" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

/** A square on the floor or on `z`, `size` tiles a side. */
const square = (across: number, down: number, size: number, z = 0): Box => seen(across, down, { w: size, d: size, h: 0 }, z);
const PAPER = note(1.15);
const LOW = 0.25;
const LAPTOP = seen(-6.2, 0.4, { w: 1.9, d: 1.5, h: 0.14 });
const API = seen(-1.9, 0.2, { w: 1.9, d: 1.9, h: 1 });
/** What the API server writes down: more and more with each level. */
const LOG = seen(-1.9, -5.2, { w: PAPER.w, d: PAPER.d, h: 0.1 });
const LEVELS = [0.1, 0.35, 0.7].map((h, i) => seen(-4 + i * 4, 0.6, { w: PAPER.w, d: PAPER.d, h }));
const NODE = seen(4.4, 1, { w: 4.1, d: 4.1, h: LOW });
const SHOP = seen(2.7, 0.6, { w: 1.1, d: 1.25, h: 1.1 }, LOW);
const FENCE = square(2.7, 1, 1.9, LOW);
const FALCO = seen(6.1, 1, { w: 1.2, d: 1.2, h: 0.55 }, LOW);
const ALERT = seen(6.1, -4.4, { w: PAPER.w, d: PAPER.d, h: 0.1 });

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["att", "stole", "api", "silent", "log", "who", "meta", "metaSub", "req", "reqSub", "res", "resSub", "execSub", "shop", "shell", "blind", "falco", "falcoSub", "alert", "alertSub", "cut", "cutSub"] as const;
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
  const paper = (id: string, b: Box) => actors.set(id, solid(root, { kind: "chip", cls: "chip", at: b, h: b.h, shape: PAPER, marks: PAPER.marks }));
  /** The most it may use: a dashed line around that ground. */
  const limit = (id: string, b: Box) => actors.set(id, region(root, { at: b, size: b, line: "dashed" }));
  // The attacker goes through the API server first.
  actors.set("laptop", laptop(root, { at: LAPTOP, size: LAPTOP }));
  const foot = below(LAPTOP);
  text("name-att", "att", ["stole"], foot, [-10, 80]);
  text("name-att-only", "att", [], foot, [-20, 40]);
  const api = resource(root, { kind: "control-plane", at: API, size: API, icon: "api" });
  door(api, { at: API, d: API.d, x: 0.4, w: 0.6, h: API.h * 0.6 });
  actors.set("api", api);
  call("asks", point(-4.6, 0.4), point(-3.6, 0.4));
  text("name-api", "api", ["silent"], above(API), [-20, -50]);

  // What it writes down.
  paper("log", LOG);
  actors.set("writes", link(root, point(-1.9, -2.9), point(-1.9, -3.9), { style: "call", cls: "link" }));
  text("name-log", "log", ["who"], above(LOG), [-60, -30]);
  text("name-log-exec", "log", ["execSub"], above(LOG), [-60, -30]);
  LEVELS.forEach((b, i) => paper(`level-${i + 1}`, b));
  text("name-level-1", "meta", ["metaSub"], above(LEVELS[0]!), [-30, -60]);
  text("name-level-2", "req", ["reqSub"], below(LEVELS[1]!), [40, 60]);
  text("name-level-3", "res", ["resSub"], above(LEVELS[2]!), [30, -50]);

  // Inside the Pod, only somebody on the node sees more.
  actors.set("node", resource(root, { kind: "node", at: NODE, size: NODE }));
  call("starts", point(0.4, 1, LOW), point(1.5, 1, LOW));
  limit("fence", FENCE);
  make("shop", SHOP);
  const front: Pt3 = [SHOP.x + 0.3, SHOP.y + SHOP.d, SHOP.z];
  text("name-shop", "shop", ["shell"], front, [-10, 90]);
  text("name-shop-blind", "shop", ["blind"], front, [-10, 90]);
  text("name-cut", "cut", ["cutSub"], front, [-60, 90]);
  actors.set("falco", app(root, { at: FALCO, size: FALCO }));
  text("name-falco", "falco", ["falcoSub"], below(FALCO), [20, 90]);
  call("watches", point(4.8, 1.2, LOW), point(4, 1.2, LOW));
  paper("alert", ALERT);
  text("name-alert", "alert", ["alertSub"], above(ALERT), [20, -50]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: TraceState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: TraceState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<TraceState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<TraceState>({ view }) };
