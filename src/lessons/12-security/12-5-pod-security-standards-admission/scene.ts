import { caption, chip, floor, link, lit, pod, podStatus, region, resource, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import type { IconId } from "../../../engine/shapes";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 12.5 scene: three fences, one behind the other, for the three levels. Each Pod gets as far as its settings allow.
 * Then the namespace shop as a plot, with its labels, and the Pods that try to get in.
 */
export interface LevelState {
  picture: "levels" | "pods" | "labels" | "refused" | "warned" | "deploy";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  levels: { picture: "levels" },
  pods: { picture: "pods" },
  labels: { picture: "labels" },
  refused: { picture: "refused" },
  warned: { picture: "warned" },
  deploy: { picture: "deploy" },
  recap: { picture: "pods" },
} satisfies Record<string, LevelState>;

type Picture = LevelState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  levels: ["wide", "middle", "narrow", "name-p", "name-b", "name-r"],
  pods: ["wide", "middle", "narrow", "pod-root", "pod-web", "pod-app", "name-root", "name-web", "name-app"],
  labels: ["plot", "tag-1", "tag-2", "name-plot", "name-enforce", "name-warn"],
  refused: ["plot", "tag-1", "tag-2", "pod-try", "tries", "name-try-root", "name-plot-enforce", "stamp-forbidden"],
  warned: ["plot", "tag-1", "tag-2", "pod-in", "name-in-web", "name-plot-warn", "stamp-warning"],
  deploy: ["plot", "tag-1", "tag-2", "deploy-in", "no-pod", "makes", "name-deploy", "name-no-pod", "name-plot-enforce"],
};
const LIGHTS: Record<Picture, string> = { levels: "narrow", pods: "pod-app", labels: "tag-1", refused: "pod-try", warned: "pod-in", deploy: "no-pod" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

/** A square on the floor or on `z`, `size` tiles a side. */
const square = (across: number, down: number, size: number, z = 0): Box => seen(across, down, { w: size, d: size, h: 0 }, z);
const POD = { w: 1, d: 1.15, h: 1 };
/** The three levels, each inside the one before it. */
const WIDE = square(0, 0.6, 7.4);
const MIDDLE = square(1.5, 0.6, 5.3);
const NARROW = square(3, 0.6, 3.1);
const ROOT = seen(-5.2, 0.4, POD);
const WEB = seen(-1.6, 0.4, POD);
const APP = seen(3, 0.4, POD);
/** The namespace, and who wants to get in. */
const PLOT = square(2, 1, 5.4);
const TRY = seen(-5.8, 0.6, POD);
const IN = seen(2, 2.4, POD);
const DEPLOY = seen(0, 2, { w: 1.6, d: 1.6, h: 0.5 });
const NO_POD = seen(4.2, 2, POD);

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["p", "pSub", "b", "bSub", "r", "rSub", "root", "rootSub", "web", "webSub", "app", "appSub", "shop", "shopSub", "enforce", "warn", "forbidden", "warning", "dep", "depSub", "noPod", "noPodSub"] as const;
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
  const seal = (id: string, text: LabelKey, at: Pt3) => actors.set(id, stamp(root, { at, text: label(text) }));
  const block = (id: string, b: Box, icon: IconId, kind: "controller" | "network" | "config" = "controller") => actors.set(id, resource(root, { kind, at: b, size: b, icon }));
  const fence = (id: string, b: Box) => actors.set(id, region(root, { at: b, size: b, fill: true }));
  const top = (b: Box): Pt3 => [b.x + 0.1, b.y + 0.1, 0];
  fence("wide", WIDE);
  fence("middle", MIDDLE);
  fence("narrow", NARROW);
  text("name-p", "p", ["pSub"], [WIDE.x + 0.1, WIDE.y + WIDE.d - 0.2, 0], [10, 70]);
  text("name-b", "b", ["bSub"], top(MIDDLE), [-60, -60]);
  text("name-r", "r", ["rSub"], below(NARROW), [40, 60]);
  make("root", ROOT);
  make("web", WEB);
  make("app", APP);
  text("name-root", "root", ["rootSub"], above(ROOT), [-10, -60]);
  text("name-web", "web", ["webSub"], below(WEB), [-20, 80]);
  text("name-app", "app", ["appSub"], above(APP), [20, -60]);

  // The labels of the namespace shop.
  fence("plot", PLOT);
  text("name-plot", "shop", ["shopSub"], below(PLOT), [40, 30]);
  text("name-plot-enforce", "shop", ["enforce"], below(PLOT), [40, 30]);
  text("name-plot-warn", "shop", ["warn"], below(PLOT), [40, 30]);
  ([["tag-1", 0.8], ["tag-2", 3.4]] as const).forEach(([id, x]) => {
    const [ax, ay] = point(x, x < 2 ? -2.6 : -2.4);
    actors.set(id, chip(root, { look: "tag", at: { x: ax, y: ay, z: 0 } }));
    text(id === "tag-1" ? "name-enforce" : "name-warn", id === "tag-1" ? "enforce" : "warn", [], [ax + 0.2, ay + 0.1, 0.1], x < 2 ? [-60, -50] : [40, -40]);
  });

  // Who gets in.
  make("try", TRY);
  text("name-try-root", "root", ["rootSub"], above(TRY), [-10, -60]);
  call("tries", point(-4.6, 0.8), point(-2.9, 0.9));
  seal("stamp-forbidden", "forbidden", point(-4.8, 4.4));
  make("in", IN);
  text("name-in-web", "web", ["webSub"], below(IN), [-110, 70]);
  seal("stamp-warning", "warning", point(5.2, 1.4));
  block("deploy-in", DEPLOY, "deploy");
  text("name-deploy", "dep", ["depSub"], above(DEPLOY), [-40, -70]);
  gone("no-pod", NO_POD);
  text("name-no-pod", "noPod", ["noPodSub"], above(NO_POD), [20, -70]);
  call("makes", point(1.5, 2), point(3.1, 2));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: LevelState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: LevelState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<LevelState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<LevelState>({ view }) };
