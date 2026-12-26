import { app, caption, floor, laptop, link, lit, pod, podStatus, resource, solid, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import type { IconId } from "../../../engine/shapes";
import { note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 11.3 scene: a visitor at the left calls an app that has no Pod. A plain Service cannot help. Knative holds the request, starts a Pod, adds more when
 * many come, goes back to zero, and shares the visitors between two versions.
 */
export interface RequestState {
  picture: "fails" | "one" | "hold" | "many" | "zero" | "versions";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  fails: { picture: "fails" },
  knative: { picture: "one" },
  hold: { picture: "hold" },
  many: { picture: "many" },
  zero: { picture: "zero" },
  versions: { picture: "versions" },
  recap: { picture: "hold" },
} satisfies Record<string, RequestState>;

type Picture = RequestState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  fails: ["laptop", "to-middle", "svc", "to-pod", "no-pod", "name-visitor", "name-svc", "name-none", "stamp-fails"],
  one: ["sheet", "knative", "made-1", "made-2", "made-3", "dep", "addr", "name-file", "name-kn", "name-dep", "name-addr"],
  hold: ["laptop", "to-middle", "activator", "to-pod", "pod-new", "name-visitor", "name-act", "name-new"],
  many: ["laptop", "to-a", "to-b", "to-c", "pod-a", "pod-new", "pod-c", "name-visitors", "name-many"],
  zero: ["laptop", "activator", "no-pod", "name-visitor", "name-act-free", "name-zero"],
  versions: ["laptop", "to-a", "to-c", "pod-a", "pod-second", "name-visitors", "name-r1", "name-r2"],
};
const LIGHTS: Record<Picture, string> = { fails: "no-pod", one: "knative", hold: "activator", many: "pod-new", zero: "no-pod", versions: "pod-second" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const PAPER = note(1.9);
const LAPTOP = seen(-6.4, 0, { w: 2, d: 1.6, h: 0.16 });
const MIDDLE = seen(-0.4, 0, { w: 1.7, d: 1.7, h: 0.6 });
const POD = { w: 1.1, d: 1.25, h: 1.05 };
/** Three places for Pods at the right: back, middle and front. */
const [BACK, PLACE, FRONT] = [-3.9, 0, 3.9].map((down) => seen(down ? 4.6 : 6.2, down, POD)) as [Box, Box, Box];
const SHEET = seen(-6, 0, { w: PAPER.w, d: PAPER.d, h: 0.12 });
const MADE = [-3.2, 3.2].map((down) => seen(5.4, down, { w: 1.7, d: 1.5, h: 0.6 })) as [Box, Box];

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["visitor", "visitors", "svc", "noPod", "file", "fileSub", "kn", "dep", "addr", "act", "holds", "free", "newPod", "starts", "many", "each", "zero", "rev1", "rev2", "p90", "p10", "fails"] as const;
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
  const block = (id: string, b: Box, icon: IconId, kind: "controller" | "network" = "controller") => actors.set(id, resource(root, { kind, at: b, size: b, icon }));
  actors.set("laptop", laptop(root, { at: LAPTOP, size: LAPTOP }));
  text("name-visitor", "visitor", [], [LAPTOP.x + 0.6, LAPTOP.y + LAPTOP.d, 0], [-10, 50]);
  text("name-visitors", "visitors", [], [LAPTOP.x + 0.6, LAPTOP.y + LAPTOP.d, 0], [-10, 50]);
  call("to-middle", point(-4.2, 0), point(-2.3, 0));
  call("to-pod", point(1.5, 0), point(4.6, 0));

  // A plain Service has no Pod to send the visitor to.
  block("svc", MIDDLE, "svc", "network");
  text("name-svc", "svc", [], above(MIDDLE), [0, -60]);
  gone("no-pod", PLACE);
  text("name-none", "noPod", [], below(PLACE), [10, 50]);
  text("name-zero", "zero", [], below(PLACE), [10, 50]);
  seal("stamp-fails", "fails", point(-0.2, 3.4));

  // You write one object, and Knative makes the rest.
  actors.set("sheet", solid(root, { kind: "chip", cls: "chip", at: SHEET, h: SHEET.h, shape: PAPER, marks: PAPER.marks }));
  text("name-file", "file", ["fileSub"], above(SHEET), [-10, -60]);
  actors.set("knative", app(root, { at: MIDDLE, size: MIDDLE }));
  text("name-kn", "kn", [], above(MIDDLE), [0, -60]);
  call("made-1", point(-4, 0), point(-2.3, 0));
  call("made-2", point(1.2, -0.8), point(3.6, -2.6));
  call("made-3", point(1.2, 0.8), point(3.6, 2.6));
  block("dep", MADE[0], "deploy");
  block("addr", MADE[1], "svc", "network");
  text("name-dep", "dep", [], above(MADE[0]), [10, -50]);
  text("name-addr", "addr", [], below(MADE[1]), [0, 50]);

  // The activator holds a request until a Pod is there. With many, they go to the Pods directly.
  actors.set("activator", app(root, { at: MIDDLE, size: MIDDLE }));
  text("name-act", "act", ["holds"], above(MIDDLE), [0, -60]);
  text("name-act-free", "act", [], above(MIDDLE), [0, -60]);
  call("to-a", point(-4.2, -0.6), point(3, -3.4));
  call("to-b", point(-4.2, 0), point(4.6, 0));
  call("to-c", point(-4.2, 0.6), point(3, 3.4));
  make("a", BACK);
  make("new", PLACE);
  make("c", FRONT);
  text("name-new", "newPod", ["starts"], below(PLACE), [10, 50]);
  text("name-many", "many", ["each"], below(FRONT), [-30, 50]);

  // Two versions share the visitors.
  actors.set("pod-second", pod(root, { kind: "pod-alt", at: FRONT, size: FRONT, id: "second" }));
  text("name-r1", "rev1", ["p90"], above(BACK), [10, -50]);
  text("name-r2", "rev2", ["p10"], below(FRONT), [-30, 50]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: RequestState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: RequestState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<RequestState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<RequestState>({ view }) };
