import { caption, floor, glyph, laptop, link, lit, pod, podStatus, resource, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import type { IconId } from "../../../engine/shapes";
import { shieldGlyph } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 18.3 scene: three nodes and the Pods of one Deployment. Each picture breaks something, and shows the one setting
 * that keeps the app running.
 */
export interface FailureState {
  picture: "one" | "copies" | "spread" | "ready" | "planned" | "version" | "test";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  one: { picture: "one" },
  copies: { picture: "copies" },
  spread: { picture: "spread" },
  ready: { picture: "ready" },
  planned: { picture: "planned" },
  version: { picture: "version" },
  test: { picture: "test" },
  recap: { picture: "spread" },
} satisfies Record<string, FailureState>;

type Picture = FailureState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  one: ["you", "asks", "no-node", "no-pod", "name-you", "name-only"],
  copies: ["wide", "pod-a", "pod-b", "pod-c", "name-three", "name-one"],
  spread: ["node-1", "node-2", "no-node-3", "pod-1", "pod-2", "no-pod-3", "name-each", "name-lost"],
  ready: ["svc", "node-1", "node-2", "node-3", "pod-1", "pod-2", "pod-slow", "s-1", "s-2", "name-svc", "name-nr"],
  planned: ["node-1", "node-2", "node-3", "pod-1", "pod-2", "no-pod-3", "pdb", "name-fix", "name-pdb"],
  version: ["node-1", "node-2", "node-3", "pod-1", "pod-2", "pod-3", "pod-new", "stamp-stop", "name-old", "name-new"],
  test: ["you-2", "hits", "node-1", "node-2", "node-3", "no-pod-1", "pod-back", "pod-2", "pod-3", "name-test", "name-back"],
};
const LIGHTS: Record<Picture, string> = { one: "no-pod", copies: "wide", spread: "node-1", ready: "svc", planned: "pdb", version: "pod-new", test: "you-2" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const POD = { w: 1.15, d: 1.3, h: 1.1 };
const LOW = 0.3;
const NODE = { w: 2.6, d: 2.6, h: LOW };
const ACROSS = [-4.8, 0, 4.8] as const;
const NODES = ACROSS.map((x) => seen(x, 2.2, NODE));
const PODS = ACROSS.map((x) => seen(x, 1.8, POD, LOW));
const LAPTOP = seen(-4.4, 0, { w: 2, d: 2, h: 0.2 });
const ONE = seen(3.6, 0.4, NODE);
const WIDE = seen(0, 0.4, { w: 4.6, d: 4.6, h: LOW });
const SVC = seen(0, -4, { w: 1.6, d: 1.6, h: 0.6 });
const RULE = seen(0, -4, { w: 1.5, d: 1.5, h: 0.5 });
const HERE = seen(0, -4.2, { w: 1.6, d: 1.6, h: 0.2 });
const NEW = seen(1.5, 3.1, { w: 0.95, d: 1.1, h: 0.9 }, LOW);

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["you", "youSub", "only", "onlySub", "three", "oneNode", "oneNodeSub", "each", "lost", "lostSub", "svc", "svcSub", "nr", "nrSub", "fix", "pdb", "pdbSub", "old", "oldSub", "new", "newSub", "stop", "test", "testSub", "back", "backSub"] as const;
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
  const seal = (id: string, text: LabelKey, at: Pt3) => actors.set(id, stamp(root, { at, text: label(text) }));
  const block = (id: string, b: Box, icon: IconId, kind: "controller" | "network" | "config" = "controller") => actors.set(id, resource(root, { kind, at: b, size: b, icon }));
  const screen = (id: string, b: Box) => actors.set(id, laptop(root, { at: b, size: b }));
  const plate = (id: string, b: Box) => actors.set(id, resource(root, { kind: "node", at: b, size: b }));
  // One Pod on one node, and both are gone.
  screen("you", LAPTOP);
  gone("no-node", ONE);
  gone("no-pod", seen(3.6, 0, POD, LOW));
  call("asks", point(-2.3, 0.2), point(1.4, 0.2));
  text("name-you", "you", ["youSub"], below(LAPTOP), [-10, 50]);
  text("name-only", "only", ["onlySub"], above(seen(3.6, 0, POD, LOW)), [10, -50]);

  // Three copies, on one node and on three.
  plate("wide", WIDE);
  ["a", "b", "c"].forEach((id, i) => make(id, seen([-2, 0, 2][i]!, 0, POD, LOW)));
  text("name-three", "three", [], above(seen(0, 0, POD, LOW)), [0, -50]);
  text("name-one", "oneNode", ["oneNodeSub"], below(WIDE), [-20, 40]);
  NODES.forEach((b, i) => plate(`node-${i + 1}`, b));
  gone("no-node-3", NODES[2]!);
  PODS.forEach((b, i) => make(String(i + 1), b));
  gone("no-pod-1", PODS[0]!);
  gone("no-pod-3", PODS[2]!);
  text("name-each", "each", [], above(PODS[0]!), [10, -50]);
  text("name-lost", "lost", ["lostSub"], below(NODES[2]!), [-20, 40]);

  // Only ready Pods get requests.
  make("slow", PODS[2]!);
  block("svc", SVC, "svc", "network");
  call("s-1", point(-1.2, -3.2), point(-3.9, 0));
  call("s-2", point(0, -2.3), point(0, -0.7));
  text("name-svc", "svc", ["svcSub"], above(SVC), [10, -30]);
  text("name-nr", "nr", ["nrSub"], below(NODES[2]!), [-20, 40]);

  // Work on a node, with a rule for how many must stay.
  const pdb = resource(root, { kind: "config", at: RULE, size: RULE });
  glyph(pdb, shieldGlyph(RULE.w * 0.76), { x: RULE.x + RULE.w * 0.12, y: RULE.y + RULE.d * 0.12, z: RULE.h });
  actors.set("pdb", pdb);
  text("name-fix", "fix", [], below(NODES[2]!), [-20, 40]);
  text("name-pdb", "pdb", ["pdbSub"], above(RULE), [10, -30]);

  // A new version that does not start.
  make("new", NEW, "pod-alt");
  seal("stamp-stop", "stop", point(-2.6, 5.2));
  text("name-old", "old", ["oldSub"], above(PODS[0]!), [10, -50]);
  text("name-new", "new", ["newSub"], below(NEW), [30, 90]);

  // Break it yourself.
  screen("you-2", HERE);
  make("back", seen(-4.8, 1.8, POD, LOW));
  call("hits", point(-1.6, -3.2), point(-4, 0));
  text("name-test", "test", ["testSub"], [HERE.x + HERE.w, HERE.y + 0.4, 0.2], [30, -50]);
  text("name-back", "back", ["backSub"], below(NODES[0]!), [-10, 40]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: FailureState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: FailureState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, id === "pod-slow" || id === "pod-new" ? "starting" : "ready");
  }
}

export const scene: SceneScript<FailureState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<FailureState>({ view }) };
