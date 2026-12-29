import { app, caption, floor, laptop, link, lit, pod, podStatus, region, registry, resource, solid, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import type { IconId } from "../../../engine/shapes";
import { note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 16.3 scene: the way of one change, from left to right: your computer, the pipeline, the registry, the cluster.
 * First you do each step by hand, then the pipeline does it.
 */
export interface PipelineState {
  picture: "hand" | "test" | "image" | "line" | "change" | "check" | "all";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  hand: { picture: "hand" },
  test: { picture: "test" },
  image: { picture: "image" },
  line: { picture: "line" },
  change: { picture: "change" },
  check: { picture: "check" },
  recap: { picture: "all" },
} satisfies Record<string, PipelineState>;

type Picture = PipelineState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  hand: ["laptop", "by-1", "by-2", "registry", "cluster", "web", "pod-1", "pod-2", "name-you", "name-reg", "name-clu"],
  test: ["laptop", "commit", "ci", "stamp-ok", "registry", "cluster", "web", "pod-1", "pod-2", "name-ci"],
  image: ["laptop", "commit", "ci", "pushes", "registry", "cluster", "web", "pod-1", "pod-2", "name-img"],
  line: ["laptop", "commit", "ci", "pushes", "registry", "stamp-gate", "cluster", "web", "pod-1", "pod-2", "name-left", "name-right"],
  change: ["laptop", "commit", "ci", "pushes", "registry", "file", "applies", "cluster", "web", "pod-1", "pod-2", "name-file"],
  check: ["laptop", "commit", "ci", "pushes", "registry", "file", "applies", "watches", "cluster", "web", "pod-3", "pod-4", "name-wait"],
  all: ["laptop", "commit", "ci", "pushes", "registry", "file", "applies", "cluster", "web", "pod-3", "pod-4", "name-left", "name-right"],
};
const LIGHTS: Record<Picture, string> = { hand: "laptop", test: "ci", image: "registry", line: "cluster", change: "file", check: "ci", all: "ci" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const FILE = note(0.85);
const POD = { w: 0.95, d: 1.1, h: 0.9 };
const LAPTOP = seen(-6.2, 0, { w: 1.6, d: 1.6, h: 0.2 });
const PIPE = seen(-2.7, 0, { w: 1.4, d: 1.4, h: 0.7 });
const REGISTRY = seen(0.6, 0, { w: 1.5, d: 1.5, h: 1 });
const CLUSTER = seen(5, 0, { w: 2.8, d: 2.8, h: 0 });
const WEB = seen(3.9, 0, { w: 1.3, d: 1.3, h: 0.5 });
const PODS = [seen(5.7, -1, POD), seen(5.7, 0.7, POD)];
const MANIFEST = seen(0.6, 3.3, { w: FILE.w, d: FILE.d, h: 0.1 });

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["you", "youSub", "ci", "ciSub", "reg", "img", "imgSub", "clu", "ok", "left", "leftSub", "right", "rightSub", "gate", "file", "fileSub", "wait", "waitSub"] as const;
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
  const seal = (id: string, text: LabelKey, at: Pt3) => actors.set(id, stamp(root, { at, text: label(text) }));
  const block = (id: string, b: Box, icon: IconId, kind: "controller" | "network" | "config" = "controller") => actors.set(id, resource(root, { kind, at: b, size: b, icon }));
  // The way of a change, from left to right.
  actors.set("laptop", laptop(root, { at: LAPTOP, size: LAPTOP }));
  actors.set("ci", app(root, { at: PIPE, size: PIPE }));
  actors.set("registry", registry(root, { at: REGISTRY, size: REGISTRY }));
  actors.set("cluster", region(root, { at: CLUSTER, size: CLUSTER, line: "dashed", fill: true }));
  block("web", WEB, "deploy");
  const make = (id: string, b: Box, kind: "pod" | "pod-alt" = "pod") => actors.set(`pod-${id}`, pod(root, { kind, at: b, size: b, id }));
  PODS.forEach((b, i) => {
    make(String(i + 1), b);
    make(String(i + 3), b, "pod-alt");
  });
  call("commit", point(-4.8, 0.2), point(-4.1, 0.2));
  call("pushes", point(-1.4, 0.2), point(-0.8, 0.2));
  call("by-1", point(-4.8, 0.2), point(-0.8, 0.2));
  call("by-2", point(-5.4, 1.4), point(3.3, 1.6));
  text("name-you", "you", ["youSub"], below(LAPTOP), [-10, 60]);
  text("name-ci", "ci", ["ciSub"], above(PIPE), [-10, -50]);
  text("name-reg", "reg", [], above(REGISTRY), [0, -40]);
  text("name-img", "img", ["imgSub"], above(REGISTRY), [0, -50]);
  text("name-clu", "clu", [], [CLUSTER.x + 0.1, CLUSTER.y + 0.1, 0], [10, -40]);
  text("name-left", "left", ["leftSub"], above(PIPE), [-10, -50]);
  text("name-right", "right", ["rightSub"], [CLUSTER.x + 0.1, CLUSTER.y + 0.1, 0], [10, -40]);
  text("name-wait", "wait", ["waitSub"], above(PIPE), [-10, -50]);
  seal("stamp-ok", "ok", point(-2.7, 2.2));
  seal("stamp-gate", "gate", point(0.6, 2.8));

  // The file that says which image runs.
  actors.set("file", solid(root, { kind: "chip", cls: "chip", at: MANIFEST, h: MANIFEST.h, shape: FILE, marks: FILE.marks }));
  call("applies", point(1.6, 2.9), point(3.4, 1.8));
  actors.set("watches", link(root, point(3.3, 1.5), point(-2.2, 1.7), { style: "selector", cls: "link" }));
  text("name-file", "file", ["fileSub"], below(MANIFEST), [-20, 30]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: PipelineState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: PipelineState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<PipelineState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<PipelineState>({ view }) };
