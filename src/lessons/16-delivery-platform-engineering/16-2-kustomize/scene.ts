import { caption, floor, link, lit, pod, podStatus, region, resource, solid } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import type { IconId } from "../../../engine/shapes";
import { note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 16.2 scene: a folder with the plain files on the left, and small folders that point at it: one for each place where the app runs.
 * On the right is the result: first as files, then as objects in the cluster.
 */
export interface KustomizeState {
  picture: "base" | "overlays" | "built" | "changed" | "patched" | "applied" | "hashed" | "all";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  base: { picture: "base" },
  overlay: { picture: "overlays" },
  build: { picture: "built" },
  change: { picture: "changed" },
  patch: { picture: "patched" },
  apply: { picture: "applied" },
  hash: { picture: "hashed" },
  recap: { picture: "all" },
} satisfies Record<string, KustomizeState>;

type Picture = KustomizeState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  base: ["base", "name-base"],
  overlays: ["base", "prod", "staging", "to-1", "to-2", "name-base", "name-prod", "name-stag"],
  built: ["base", "prod", "to-1", "gives", "out-1", "out-2", "name-prod", "name-out"],
  changed: ["base", "prod", "to-1", "gives", "web", "pod-1", "pod-2", "pod-3", "name-web"],
  patched: ["base", "prod", "to-1", "patch", "gives", "web", "pod-1", "pod-2", "pod-3", "name-patch"],
  applied: ["base", "prod", "to-1", "patch", "gives", "space", "web", "pod-1", "pod-2", "pod-3", "name-ns", "name-web"],
  hashed: ["base", "prod", "to-1", "patch", "gives", "web", "pod-1", "pod-2", "pod-3", "old", "new", "reads", "name-old", "name-new"],
  all: ["base", "prod", "staging", "to-1", "to-2", "space", "web", "pod-1", "pod-2", "pod-3", "name-base", "name-prod", "name-ns"],
};
const LIGHTS: Record<Picture, string> = { base: "base", overlays: "prod", built: "out-1", changed: "web", patched: "patch", applied: "space", hashed: "new", all: "prod" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const FILE = note(0.85);
const POD = { w: 0.95, d: 1.1, h: 0.9 };
const PODS = [seen(5, -2.9, POD), seen(6.3, -1.5, POD), seen(5, -0.1, POD)];
const SPACE = seen(4.9, -1.5, { w: 3.1, d: 3.1, h: 0 });
const WEB = seen(3.3, -1.5, { w: 1.3, d: 1.3, h: 0.5 });
const RESULTS = [seen(4, -1.5, { w: FILE.w, d: FILE.d, h: 0.1 }), seen(5.6, -1.5, { w: FILE.w, d: FILE.d, h: 0.1 })];
const PATCH = seen(0.5, -1.8, { w: FILE.w, d: FILE.d, h: 0.08 }, 0.25);
const OLD = seen(2.6, 2.7, { w: 1.2, d: 1.2, h: 0.4 });
const NEW = seen(5.2, 2.7, { w: 1.2, d: 1.2, h: 0.4 });

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["base", "baseSub", "prod", "prodSub", "stag", "out", "outSub", "patch", "patchSub", "ns", "web", "webSub", "old", "oldSub", "new", "newSub"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });
  const call = (id: string, from: Pt3, to: Pt3) => actors.set(id, link(root, from, to, { style: "call", cls: "link" }));
  const text = (id: string, title: LabelKey, sub: LabelKey[], anchor: Pt3, offset: Offset) => actors.set(id, caption(root, { title: label(title), ...(sub.length ? { sub: sub.map(label) } : {}), anchor, offset }));
  const below = (b: Box): Pt3 => [b.x + b.w - 0.1, b.y + b.d - 0.1, b.z];
  const make = (id: string, b: Box) => actors.set(`pod-${id}`, pod(root, { kind: "pod", at: b, size: b, id }));
  const gone = (id: string, b: Box) => actors.set(id, resource(root, { kind: "ghost", at: b, size: b }));
  const block = (id: string, b: Box, icon: IconId, kind: "controller" | "network" | "config" = "controller") => actors.set(id, resource(root, { kind, at: b, size: b, icon }));
  /** A folder: a dark plate with its files on it, side by side. */
  const folder = (id: string, across: number, down: number, size: number, files: number, shift = 0) => {
    const b = seen(across, down, { w: size, d: size, h: 0.25 });
    const el = resource(root, { kind: "layer", at: b, size: b });
    for (let i = 0; i < files; i++) {
      const at = seen(across + shift + (i - (files - 1) / 2) * 1.5, down, { w: FILE.w, d: FILE.d, h: 0.08 }, 0.25);
      solid(el, { kind: "chip", cls: "chip", at, h: at.h, shape: FILE, marks: FILE.marks });
    }
    actors.set(id, el);
  };
  folder("base", -5, 0.2, 2.5, 2);
  folder("prod", -0.3, -1.8, 2.3, 1, -0.75);
  folder("staging", -0.3, 2.7, 2.3, 1, -0.75);
  actors.set("patch", solid(root, { kind: "chip", cls: "chip", at: PATCH, h: PATCH.h, shape: FILE, marks: FILE.marks }));
  // An overlay points at the base.
  actors.set("to-1", link(root, point(-2.2, -1.3), point(-3.2, -0.6), { style: "mount", cls: "link" }));
  actors.set("to-2", link(root, point(-2.2, 2.2), point(-3.2, 1.2), { style: "mount", cls: "link" }));
  text("name-base", "base", ["baseSub"], point(-5, 2.3), [-10, 40]);
  text("name-prod", "prod", ["prodSub"], point(-0.3, -3.6, 0.25), [-20, -40]);
  text("name-stag", "stag", [], point(-0.3, 4.6), [10, 40]);
  text("name-patch", "patch", ["patchSub"], point(0.6, -2.1, 0.33), [-40, -70]);

  // The result.
  call("gives", point(1.6, -1.6), point(2.2, -1.6));
  RESULTS.forEach((b, i) => actors.set(`out-${i + 1}`, solid(root, { kind: "chip", cls: "chip", at: b, h: b.h, shape: FILE, marks: FILE.marks })));
  text("name-out", "out", ["outSub"], below(RESULTS[1]!), [-20, 60]);
  actors.set("space", region(root, { at: SPACE, size: SPACE, line: "dashed", fill: true }));
  block("web", WEB, "deploy");
  PODS.forEach((b, i) => make(String(i + 1), b));
  text("name-web", "web", ["webSub"], below(WEB), [-40, 80]);
  text("name-ns", "ns", [], point(4.9, 1), [10, 40]);

  // The ConfigMap, with its content in its name.
  gone("old", OLD);
  block("new", NEW, "cm", "config");
  actors.set("reads", link(root, point(3.7, -0.2), point(4.8, 1.6), { style: "mount", cls: "link" }));
  text("name-old", "old", ["oldSub"], below(OLD), [-10, 40]);
  text("name-new", "new", ["newSub"], below(NEW), [10, 40]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: KustomizeState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: KustomizeState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<KustomizeState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<KustomizeState>({ view }) };
