import { app, caption, container, floor, link, lit, pod, resource, rim, solid, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { disc, note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 18.2 scene: one Pod seen from the inside, with the app that never changes. Beside it stands a helper, each time
 * with another job, and the lines say which way the work goes.
 */
export interface PatternsState {
  picture: "why" | "sidecar" | "adapter" | "ambassador" | "together" | "apart";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  why: { picture: "why" },
  sidecar: { picture: "sidecar" },
  adapter: { picture: "adapter" },
  ambassador: { picture: "ambassador" },
  together: { picture: "together" },
  apart: { picture: "apart" },
  recap: { picture: "ambassador" },
} satisfies Record<string, PatternsState>;

type Picture = PatternsState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  why: ["pod-main", "app", "no-help", "name-app", "name-free"],
  sidecar: ["pod-main", "helper-l", "app-r", "git", "pulls", "file", "gives", "name-git", "name-side", "name-show"],
  adapter: ["pod-main", "app", "helper", "prom", "writes", "reads", "name-raw", "name-ada", "name-prom"],
  ambassador: ["pod-main", "app", "helper", "db-1", "db-2", "local", "out-1", "out-2", "name-loc", "name-amb", "name-dbs"],
  together: ["node", "pod-up", "up-1", "up-2", "talk", "name-node", "name-both"],
  apart: ["pod-a", "a-1", "a-2", "pod-b", "b-1", "b-2", "stamp-data", "name-bad"],
};
const LIGHTS: Record<Picture, string> = { why: "app", sidecar: "helper-l", adapter: "helper", ambassador: "helper", together: "node", apart: "" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const PAPER = note(0.9);
const TRAY = seen(-0.6, 0, { w: 4.8, d: 4.8, h: 0.35 });
const TOP = 0.35;
const BOX = { w: 1.3, d: 1.3, h: 1 };
const LEFT = seen(-2.4, 0, BOX, TOP);
const RIGHT = seen(1.2, 0, BOX, TOP);
const BIG = note(1.6);
const GIT = seen(-6.7, 0, { w: BIG.w, d: BIG.d, h: 0.1 });
const FILE = seen(-0.6, 0, { w: PAPER.w, d: PAPER.d, h: 0.08 }, TOP);
const PROM = seen(5.8, 0, { w: 1.6, d: 1.6, h: 0.9 });
const DB = { w: 1.4, d: 1.4, h: 0.9 };
const NODE = seen(0, 0, { w: 6, d: 6, h: 0.3 });
const UP = seen(0, 0, { w: 4.4, d: 4.4, h: 0.35 }, 0.3);
const DOWN = [-3.6, 3.6].map((x) => seen(x, 0, { w: 3.6, d: 3.6, h: 0.35 }));
const HALF = { w: 1.15, d: 1.15, h: 0.9 };

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["app", "appSub", "free", "git", "side", "sideSub", "show", "showSub", "raw", "rawSub", "ada", "adaSub", "prom", "loc", "locSub", "amb", "ambSub", "dbs", "node", "nodeSub", "both", "bothSub", "bad", "badSub", "data"] as const;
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
  const box = (id: string, b: Box) => actors.set(id, container(root, { at: b, size: b, cls: "container" }));
  const tool = (id: string, b: Box) => actors.set(id, app(root, { at: b, size: b }));
  /** A database or a store: a brown cylinder with bands. */
  const store = (id: string, b: Box) => actors.set(id, solid(root, { kind: "app", cls: "store", at: b, h: b.h, shape: { ring: disc(b.w), w: b.w, d: b.d }, bands: [b.h * 0.34, b.h * 0.68] }));
  /** A Pod seen from the inside: a tray that its containers stand in. */
  const tray = (id: string, b: Box) => {
    const g = pod(root, { kind: "pod", at: b, size: b, icon: { at: { x: b.w - 0.95, y: b.d - 0.95 }, size: 0.7 } });
    rim(g, b);
    actors.set(`pod-${id}`, g);
  };
  // The Pod, the app and its helper.
  tray("main", TRAY);
  box("app", LEFT);
  gone("no-help", RIGHT);
  tool("helper", RIGHT);
  tool("helper-l", LEFT);
  box("app-r", RIGHT);
  text("name-app", "app", ["appSub"], above(LEFT), [-20, -60]);
  text("name-free", "free", [], above(RIGHT), [20, -60]);

  // A sidecar adds something.
  actors.set("git", solid(root, { kind: "chip", cls: "chip", at: GIT, h: GIT.h, shape: BIG, marks: BIG.marks }));
  call("pulls", point(-3.4, 0.2, TOP), point(-5.4, 0.2));
  paper("file", FILE);
  call("gives", point(0, 0.2, TOP), point(0.4, 0.2, TOP));
  text("name-git", "git", [], below(GIT), [-10, 60]);
  text("name-side", "side", ["sideSub"], above(LEFT), [-20, -60]);
  text("name-show", "show", ["showSub"], above(RIGHT), [20, -60]);

  // An adapter translates what comes out.
  tool("prom", PROM);
  call("writes", point(-1, 0.2, TOP), point(0, 0.2, TOP));
  call("reads", point(4.4, 0.2), point(2.6, 0.2, TOP));
  text("name-raw", "raw", ["rawSub"], above(LEFT), [-20, -60]);
  text("name-ada", "ada", ["adaSub"], above(RIGHT), [10, -60]);
  text("name-prom", "prom", [], below(PROM), [-10, 50]);

  // An ambassador carries the calls out.
  const dbs = [seen(5.8, -1.9, DB), seen(5.8, 1.9, DB)] as const;
  store("db-1", dbs[0]);
  store("db-2", dbs[1]);
  call("local", point(-1, 0.2, TOP), point(0, 0.2, TOP));
  call("out-1", point(2.6, -0.2, TOP), point(4.5, -1.5));
  call("out-2", point(2.6, 0.6, TOP), point(4.5, 1.6));
  text("name-loc", "loc", ["locSub"], above(LEFT), [-20, -60]);
  text("name-amb", "amb", ["ambSub"], above(RIGHT), [10, -60]);
  text("name-dbs", "dbs", [], below(dbs[1]), [-10, 40]);

  // What a Pod means for them.
  actors.set("node", resource(root, { kind: "node", at: NODE, size: NODE }));
  tray("up", UP);
  box("up-1", seen(-1.6, 0, BOX, 0.65));
  tool("up-2", seen(1.6, 0, BOX, 0.65));
  call("talk", point(-0.3, 0.2, 0.65), point(0.4, 0.2, 0.65));
  text("name-node", "node", ["nodeSub"], below(NODE), [-20, 30]);
  text("name-both", "both", ["bothSub"], above(seen(1.6, 0, BOX, 0.65)), [10, -60]);

  // What does not belong together.
  DOWN.forEach((b, i) => {
    const t = ["a", "b"][i]!;
    const x = [-3.6, 3.6][i]!;
    tray(t, b);
    box(`${t}-1`, seen(x - 1.3, 0, HALF, TOP));
    store(`${t}-2`, seen(x + 1.3, 0, HALF, TOP));
  });
  seal("stamp-data", "data", point(0, 2.8));
  text("name-bad", "bad", ["badSub"], above(seen(-4.9, 0, HALF, TOP)), [-10, -50]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: PatternsState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: PatternsState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
  }
}

export const scene: SceneScript<PatternsState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<PatternsState>({ view }) };
