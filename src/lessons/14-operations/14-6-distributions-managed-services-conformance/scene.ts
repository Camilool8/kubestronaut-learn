import { app, caption, floor, glyph, link, lit, pod, podStatus, resource, solid, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { cloud, loopGlyph, splitGlyph } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 14.6 scene: the three ways of 2.1 to run a control plane, side by side: built with kubeadm, k3s in one program, and managed in a cloud.
 * Then what you do not have in a managed cluster, the tests that all three pass, and where they still differ.
 */
export interface WaysState {
  picture: "parts" | "distro" | "managed" | "trade" | "tests" | "differ";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  parts: { picture: "parts" },
  distro: { picture: "distro" },
  managed: { picture: "managed" },
  trade: { picture: "trade" },
  tests: { picture: "tests" },
  differ: { picture: "differ" },
  recap: { picture: "managed" },
} satisfies Record<string, WaysState>;

type Picture = WaysState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  parts: ["plate-1", "runtime", "brain", "addons", "name-rt", "name-cp", "name-add"],
  distro: ["plate-1", "runtime", "brain", "addons", "plate-2", "single", "name-kube", "name-k3s"],
  managed: ["plate-1", "runtime", "brain", "addons", "plate-2", "single", "cloud", "hidden", "name-kube", "name-k3s", "name-man"],
  trade: ["cloud", "hidden", "plate-3", "pod-a", "pod-b", "calls", "name-theirs", "name-nodes"],
  tests: ["plate-1", "runtime", "brain", "addons", "plate-2", "single", "cloud", "hidden", "stamp-1", "stamp-2", "stamp-3"],
  differ: ["plate-1", "runtime", "brain", "addons", "plate-2", "single", "cloud", "hidden", "name-lb-none", "name-lb-own", "name-lb-real"],
};
const LIGHTS: Record<Picture, string> = { parts: "plate-1", distro: "single", managed: "cloud", trade: "cloud", tests: "single", differ: "addons" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const PLATE = 0.3;
const ROW = [-5.9, 0, 5.9] as const;
const SIZE = { w: 2.95, d: 2.95, h: PLATE };
const [P1, P2] = [seen(ROW[0], 0, SIZE), seen(ROW[1], 0, SIZE)];
const PART = { w: 1.1, d: 1.1, h: 0.5 };
const RUNTIME = seen(ROW[0], 1.5, PART, PLATE);
const BRAIN = seen(ROW[0] - 1.5, 0, PART, PLATE);
const ADDONS = seen(ROW[0] + 1.5, 0, PART, PLATE);
const SINGLE = seen(ROW[1], 0, { w: 1.8, d: 1.8, h: 0.9 }, PLATE);
const CLOUD = cloud(3.6);
const SKY = seen(ROW[2], 0, { w: CLOUD.w, d: CLOUD.d, h: 0.35 });
const HIDDEN = seen(ROW[2], 0, { w: 1.4, d: 1.4, h: 0.6 }, 0.35);
/** Your own nodes, in the managed way. */
const P3 = seen(-2.4, 0, SIZE);
const POD = { w: 1, d: 1.15, h: 1 };

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["kube", "kubeSub", "rt", "cp", "add", "k3s", "k3sSub", "man", "manSub", "theirs", "theirsSub", "nodes", "nodesSub", "ok", "lbNone", "lbNoneSub", "lbOwn", "lbOwnSub", "lbReal", "lbRealSub"] as const;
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
  const plate = (id: string, b: Box) => actors.set(id, resource(root, { kind: "node", at: b, size: b }));
  const foot = (b: Box): Pt3 => [b.x + b.w - 0.1, b.y + b.d - 0.1, 0];

  // Built by hand: three parts, one after the other.
  plate("plate-1", P1);
  const brain = resource(root, { kind: "control-plane", at: BRAIN, size: BRAIN });
  glyph(brain, loopGlyph(0.8), { x: BRAIN.x + 0.15, y: BRAIN.y + 0.15, z: PLATE + BRAIN.h });
  actors.set("brain", brain);
  const addons = resource(root, { kind: "network", at: ADDONS, size: ADDONS });
  glyph(addons, splitGlyph(0.7), { x: ADDONS.x + 0.2, y: ADDONS.y + 0.2, z: PLATE + ADDONS.h });
  actors.set("addons", addons);
  actors.set("runtime", app(root, { at: RUNTIME, size: RUNTIME }));
  text("name-rt", "rt", [], below(RUNTIME), [20, 50]);
  text("name-cp", "cp", [], above(BRAIN), [-30, -50]);
  text("name-add", "add", [], above(ADDONS), [30, -50]);
  text("name-kube", "kube", ["kubeSub"], foot(P1), [0, 50]);
  text("name-lb-none", "lbNone", ["lbNoneSub"], foot(P1), [0, 50]);

  // One program with all of it.
  plate("plate-2", P2);
  const single = resource(root, { kind: "control-plane", at: SINGLE, size: SINGLE });
  glyph(single, loopGlyph(1.3), { x: SINGLE.x + 0.25, y: SINGLE.y + 0.25, z: PLATE + SINGLE.h });
  actors.set("single", single);
  text("name-k3s", "k3s", ["k3sSub"], above(SINGLE), [10, -60]);
  text("name-lb-own", "lbOwn", ["lbOwnSub"], above(SINGLE), [10, -60]);

  // In the cloud, where you cannot look in.
  actors.set("cloud", solid(root, { kind: "chip", cls: "cloud", at: SKY, h: SKY.h, shape: CLOUD, marks: [] }));
  gone("hidden", HIDDEN);
  const under: Pt3 = [SKY.x + SKY.w * 0.8, SKY.y + SKY.d * 0.8, 0];
  text("name-man", "man", ["manSub"], under, [0, 60]);
  text("name-lb-real", "lbReal", ["lbRealSub"], under, [0, 60]);
  text("name-theirs", "theirs", ["theirsSub"], above(HIDDEN), [10, -60]);
  plate("plate-3", P3);
  make("a", seen(-3.8, 0, POD, PLATE));
  make("b", seen(-1, 0, POD, PLATE));
  call("calls", point(1, 0.2), point(2.6, 0.2));
  text("name-nodes", "nodes", ["nodesSub"], foot(P3), [-10, 50]);
  ROW.forEach((x, i) => seal(`stamp-${i + 1}`, "ok", point(x, 4.6)));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: WaysState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: WaysState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<WaysState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<WaysState>({ view }) };
