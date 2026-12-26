import { caption, floor, link, lit, pod, podStatus, region, resource, app, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import type { IconId } from "../../../engine/shapes";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 11.1 scene: the Deployment web with its Pods in a row in front of it. First somebody changes the number by hand, then an HPA does it.
 * It gets the number it needs from metrics-server, adds Pods, and takes them away again after a while.
 */
export interface ScaleState {
  picture: "hand" | "auto" | "metrics" | "target" | "up" | "down" | "calm";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  hand: { picture: "hand" },
  hpa: { picture: "auto" },
  metrics: { picture: "metrics" },
  target: { picture: "target" },
  up: { picture: "up" },
  down: { picture: "down" },
  recap: { picture: "calm" },
} satisfies Record<string, ScaleState>;

type Picture = ScaleState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  hand: ["web", "pod-1", "pod-2", "name-web-2", "name-busy"],
  auto: ["hpa", "sets", "web", "name-hpa", "pod-1", "pod-2", "name-web", "name-busy"],
  metrics: ["hpa", "sets", "web", "name-hpa", "server", "pod-1", "pod-2", "measures", "gives", "name-web", "name-server", "name-busy"],
  target: ["ask-1", "ask-2", "pod-big-1", "pod-big-2", "name-asks", "name-uses"],
  up: ["hpa", "sets", "web", "name-hpa", "pod-1", "pod-2", "pod-3", "pod-4", "pod-5", "pod-6", "name-web-6", "name-half", "stamp-sum"],
  down: ["hpa", "sets", "web", "name-hpa", "pod-1", "pod-2", "pod-3", "pod-4", "pod-5", "pod-6", "name-web-6", "name-idle", "stamp-wait"],
  calm: ["hpa", "sets", "web", "name-hpa", "pod-1", "pod-2", "name-web-2", "name-half-2"],
};
const LIGHTS: Record<Picture, string> = { hand: "web", auto: "hpa", metrics: "server", target: "ask-1", up: "hpa", down: "hpa", calm: "hpa" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

/** A square on the floor or on `z`, `size` tiles a side. */
const square = (across: number, down: number, size: number, z = 0): Box => seen(across, down, { w: size, d: size, h: 0 }, z);
const POD = { w: 1.05, d: 1.2, h: 1.05 };
const WEB = seen(0, -3.8, { w: 1.9, d: 1.6, h: 0.6 });
const HPA = seen(-5.2, -3.8, { w: 1.7, d: 1.7, h: 0.6 });
const SERVER = seen(-5.2, 2.4, { w: 1.5, d: 1.5, h: 0.6 });
/** The Pods stand in a row, and new ones come at both ends. */
const ROW = [-1.15, 1.15, -3.45, 3.45, -5.75, 5.75].map((x) => seen(x, 2.6, POD));
/** Two Pods seen closer, each on the ground of its request, as in lesson 9.1. */
const ASKS = [-3, 3].map((x) => square(x, 0, 3));
const BIG = [-3, 3].map((x) => seen(x, 0, { w: 1.5, d: 1.7, h: 1.45 }));

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["web", "r2", "r6", "hpa", "hpaSub", "pods2", "pods6", "busy", "half", "idle", "ms", "asks", "askSub", "uses", "useSub", "sum", "wait"] as const;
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
  /** What a Pod asks for: the ground it stands on. */
  const request = (id: string, b: Box) => actors.set(id, region(root, { at: b, size: b, fill: true }));
  const seal = (id: string, text: LabelKey, at: Pt3) => actors.set(id, stamp(root, { at, text: label(text) }));
  const block = (id: string, b: Box, icon: IconId, kind: "controller" | "network" = "controller") => actors.set(id, resource(root, { kind, at: b, size: b, icon }));
  block("web", WEB, "deploy");
  block("hpa", HPA, "hpa");
  text("name-web", "web", [], above(WEB), [20, -50]);
  text("name-web-2", "web", ["r2"], above(WEB), [20, -50]);
  text("name-web-6", "web", ["r6"], above(WEB), [20, -50]);
  text("name-hpa", "hpa", ["hpaSub"], above(HPA), [-10, -50]);
  call("sets", point(-3.4, -3.8), point(-2, -3.8));

  // The Pods, and how busy they are.
  ROW.forEach((b, i) => make(String(i + 1), b));
  text("name-busy", "pods2", ["busy"], below(ROW[1]!), [30, 50]);
  text("name-half-2", "pods2", ["half"], below(ROW[1]!), [30, 50]);
  text("name-half", "pods6", ["half"], below(ROW[1]!), [30, 50]);
  text("name-idle", "pods6", ["idle"], below(ROW[1]!), [30, 50]);
  seal("stamp-sum", "sum", point(4.9, -3.4));
  seal("stamp-wait", "wait", point(4.6, -3.4));

  // Where the number comes from.
  actors.set("server", app(root, { at: SERVER, size: SERVER }));
  text("name-server", "ms", [], below(SERVER), [-10, 50]);
  call("measures", point(-2.3, 2.4), point(-3.6, 2.4));
  call("gives", point(-5.2, 0.9), point(-5.2, -2));

  // What a Pod asks for, and what it uses.
  ASKS.forEach((b, i) => request(`ask-${i + 1}`, b));
  BIG.forEach((b, i) => make(`big-${i + 1}`, b));
  text("name-asks", "asks", ["askSub"], below(ASKS[0]!), [-20, 50]);
  text("name-uses", "uses", ["useSub"], above(BIG[1]!), [20, -50]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: ScaleState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: ScaleState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<ScaleState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<ScaleState>({ view }) };
