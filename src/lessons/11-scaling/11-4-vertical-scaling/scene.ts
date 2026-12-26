import { app, caption, floor, link, lit, pod, podStatus, region, resource, solid, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import type { IconId } from "../../../engine/shapes";
import { note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 11.4 scene: the Pod api on the ground of its request, as in 9.1. The ground is far too big. The VPA watches the Pod, says which size is better,
 * and gives that size to a new Pod or to the same one. An HPA must not work on the same number.
 */
export interface SizeState {
  picture: "guess" | "watch" | "advice" | "replace" | "inplace" | "two" | "right";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  guess: { picture: "guess" },
  vpa: { picture: "watch" },
  advice: { picture: "advice" },
  replace: { picture: "replace" },
  inplace: { picture: "inplace" },
  two: { picture: "two" },
  recap: { picture: "right" },
} satisfies Record<string, SizeState>;

type Picture = SizeState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  guess: ["ground-big", "pod-api", "name-pod", "name-big"],
  watch: ["vpa", "watches", "ground-big", "pod-api", "name-vpa-watch", "name-pod", "name-big"],
  advice: ["vpa", "watches", "sheet", "writes", "ground-big", "pod-api", "name-vpa", "name-sheet", "name-big"],
  replace: ["vpa", "sets-new", "ground-big", "no-pod", "ground-new", "pod-new", "name-vpa", "name-old", "name-new", "name-small-new"],
  inplace: ["vpa", "watches", "ground-small", "pod-api", "name-vpa", "name-same", "name-small"],
  two: ["vpa", "watches", "hpa", "pulls", "ground-small", "pod-api", "name-vpa", "name-hpa", "name-cpu", "stamp-stop"],
  right: ["vpa", "watches", "ground-small", "pod-api", "name-vpa", "name-pod", "name-small"],
};
const LIGHTS: Record<Picture, string> = { guess: "ground-big", watch: "vpa", advice: "sheet", replace: "ground-new", inplace: "ground-small", two: "hpa", right: "ground-small" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

/** A square on the floor or on `z`, `size` tiles a side. */
const square = (across: number, down: number, size: number, z = 0): Box => seen(across, down, { w: size, d: size, h: 0 }, z);
const PAPER = note(1.5);
const VPA = seen(-6, -3.6, { w: 1.7, d: 1.7, h: 0.6 });
const HPA = seen(6, -3.6, { w: 1.7, d: 1.7, h: 0.6 });
const SHEET = seen(-6.2, 2.4, { w: PAPER.w, d: PAPER.d, h: 0.12 });
const SIZE = { w: 1.2, d: 1.35, h: 1.15 };
/** The Pod stands in the middle, and its new copy at the right. The ground is what it asks for. */
const POD = seen(0, 1.4, SIZE);
const COPY = seen(6.6, 1.4, SIZE);

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["pod", "uses", "asks", "asks2", "sub", "vpa", "watch", "advice", "target", "range", "old", "new", "same", "sameSub", "hpa", "cpu", "stop"] as const;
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
  /** What a Pod asks for: the ground it stands on. */
  const request = (id: string, b: Box) => actors.set(id, region(root, { at: b, size: b, fill: true }));
  const seal = (id: string, text: LabelKey, at: Pt3) => actors.set(id, stamp(root, { at, text: label(text) }));
  const block = (id: string, b: Box, icon: IconId, kind: "controller" | "network" = "controller") => actors.set(id, resource(root, { kind, at: b, size: b, icon }));
  request("ground-big", square(0, 1.4, 4.2));
  request("ground-small", square(0, 1.4, 1.9));
  request("ground-new", square(6.6, 1.4, 1.9));
  gone("no-pod", POD);
  make("api", POD);
  make("new", COPY);
  const ground = (id: string, across: number, size: number, sub: LabelKey) => {
    const b = square(across, 1.4, size);
    text(id, sub, ["sub"], below(b), [30, 40]);
  };
  ground("name-big", 0, 4.2, "asks");
  ground("name-small", 0, 1.9, "asks2");
  ground("name-small-new", 6.6, 1.9, "asks2");
  text("name-pod", "pod", ["uses"], above(POD), [30, -60]);
  text("name-same", "same", ["sameSub"], above(POD), [30, -60]);
  text("name-cpu", "pod", ["cpu"], below(POD), [30, 60]);
  text("name-old", "old", ["asks"], below(square(0, 1.4, 4.2)), [-60, 40]);
  text("name-new", "new", [], above(COPY), [20, -50]);

  // The VPA watches, writes its advice, and gives the size to the Pods.
  actors.set("vpa", app(root, { at: VPA, size: VPA }));
  text("name-vpa", "vpa", [], above(VPA), [-10, -50]);
  text("name-vpa-watch", "vpa", ["watch"], above(VPA), [-10, -50]);
  call("watches", point(-4.4, -3), point(-1.1, -0.8, 0.6));
  call("writes", point(-6, -1.7), point(-6.1, 0.8));
  actors.set("sheet", solid(root, { kind: "chip", cls: "chip", at: SHEET, h: SHEET.h, shape: PAPER, marks: PAPER.marks }));
  text("name-sheet", "advice", ["target", "range"], below(SHEET), [-20, 50]);
  call("sets-new", point(-4.2, -3.5), point(5.4, -0.9, 0.6));

  // An HPA that looks at the same number.
  block("hpa", HPA, "hpa");
  text("name-hpa", "hpa", [], above(HPA), [10, -50]);
  call("pulls", point(4.4, -3), point(1.1, -0.8, 0.6));
  seal("stamp-stop", "stop", point(0, -5));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: SizeState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: SizeState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<SizeState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<SizeState>({ view }) };
