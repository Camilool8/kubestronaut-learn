import { app, caption, floor, glyph, link, lit, pod, podStatus, region, resource, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { loopGlyph } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 14.4 scene: the control plane plate and two node plates of 2.1, all on 1.36. First the control plane goes to 1.37, and then
 * node-1: its Pods go to node-2, it gets the new version, and it is open again.
 */
export interface UpgradeState {
  picture: "order" | "one" | "plane" | "skew" | "drain" | "node" | "done";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  order: { picture: "order" },
  one: { picture: "one" },
  plane: { picture: "plane" },
  skew: { picture: "skew" },
  drain: { picture: "drain" },
  node: { picture: "node" },
  recap: { picture: "done" },
} satisfies Record<string, UpgradeState>;

type Picture = UpgradeState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  order: ["cp", "brain", "n1", "n2", "pod-a", "pod-b", "pod-c", "name-cp-first", "name-n1-later", "name-n2-later"],
  one: ["cp", "brain", "target", "skips", "stamp-one", "name-cp-old", "name-goal"],
  plane: ["cp", "brain", "n1", "n2", "pod-a", "pod-b", "pod-c", "kubeadm", "runs", "name-plan", "name-cp-new"],
  skew: ["cp", "brain", "n1", "n2", "pod-a", "pod-b", "pod-c", "name-cp-new", "name-ok"],
  drain: ["cp", "brain", "n1", "n2", "closed", "pod-c", "pod-a2", "pod-b2", "name-cp-new", "name-drain", "name-moved"],
  node: ["cp", "brain", "n1", "n2", "pod-c", "pod-a2", "pod-b2", "name-cp-new", "name-up"],
  done: ["cp", "brain", "n1", "n2", "pod-c", "pod-a2", "pod-b2", "name-cp-new", "name-n1-new", "name-n2-new"],
};
const LIGHTS: Record<Picture, string> = { order: "cp", one: "target", plane: "kubeadm", skew: "n1", drain: "closed", node: "n1", done: "cp" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const PLATE = 0.3;
const SIZE = { w: 3, d: 3, h: PLATE };
const CP = seen(-6.1, 0, SIZE);
const [N1, N2] = [seen(0, 0, SIZE), seen(6.1, 0, SIZE)];
const BRAIN = seen(-6.1, 0, { w: 1.5, d: 1.5, h: 0.7 }, PLATE);
const TARGET = seen(3.6, 0, SIZE);
const TOOL = seen(-6.1, 6.8, { w: 1.5, d: 1.5, h: 0.7 });
const POD = { w: 0.95, d: 1.1, h: 0.95 };
/** The places for Pods on a node: left, right, front and back. */
const on = (across: number, down: number): Box => seen(across, down, POD, PLATE);

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["cp", "n1", "n2", "old", "new", "first", "later", "goal", "goalSub", "one", "plan", "planSub", "ok", "okSub", "drain", "drainSub", "moved", "movedSub", "up", "upSub"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });
  const call = (id: string, from: Pt3, to: Pt3) => actors.set(id, link(root, from, to, { style: "call", cls: "link" }));
  const text = (id: string, title: LabelKey, sub: LabelKey[], anchor: Pt3, offset: Offset) => actors.set(id, caption(root, { title: label(title), ...(sub.length ? { sub: sub.map(label) } : {}), anchor, offset }));
  const above = (b: Box): Pt3 => [b.x + 0.1, b.y + 0.1, b.z + b.h];
  const make = (id: string, b: Box) => actors.set(`pod-${id}`, pod(root, { kind: "pod", at: b, size: b, id }));
  const gone = (id: string, b: Box) => actors.set(id, resource(root, { kind: "ghost", at: b, size: b }));
  const seal = (id: string, text: LabelKey, at: Pt3) => actors.set(id, stamp(root, { at, text: label(text) }));
  const plate = (id: string, b: Box, kind: "node" | "control-plane" = "node") => actors.set(id, resource(root, { kind, at: b, size: b }));
  plate("cp", CP, "control-plane");
  const brain = resource(root, { kind: "control-plane", at: BRAIN, size: BRAIN });
  glyph(brain, loopGlyph(1.1), { x: BRAIN.x + 0.2, y: BRAIN.y + 0.2, z: PLATE + BRAIN.h });
  actors.set("brain", brain);
  plate("n1", N1);
  plate("n2", N2);
  const foot = (b: Box): Pt3 => [b.x + b.w - 0.1, b.y + b.d - 0.1, 0];
  text("name-cp-first", "cp", ["first"], above(BRAIN), [-10, -50]);
  text("name-cp-old", "cp", ["old"], above(BRAIN), [-10, -50]);
  text("name-cp-new", "cp", ["new"], above(BRAIN), [-10, -50]);
  text("name-n1-later", "n1", ["later"], foot(N1), [10, 50]);
  text("name-n2-later", "n2", ["later"], foot(N2), [10, 50]);
  text("name-n1-new", "n1", ["new"], foot(N1), [10, 50]);
  text("name-n2-new", "n2", ["new"], foot(N2), [10, 50]);
  text("name-ok", "ok", ["okSub"], foot(N1), [10, 50]);

  // Two minor versions at once.
  gone("target", { ...TARGET, h: 0.8 });
  call("skips", point(-2.8, 0.2), point(0.2, 0.2));
  seal("stamp-one", "one", point(-1.3, 2.8));
  text("name-goal", "goal", ["goalSub"], above({ ...TARGET, h: 0.8 }), [20, -50]);

  // The new kubeadm works on the control plane.
  actors.set("kubeadm", app(root, { at: TOOL, size: TOOL }));
  call("runs", point(-6.1, 4.8), point(-6.1, 3.2));
  text("name-plan", "plan", ["planSub"], [TOOL.x + TOOL.w, TOOL.y + 0.3, TOOL.h], [50, 0]);

  // The Pods, before and after node-1 is emptied.
  make("a", on(-1.4, 0));
  make("b", on(1.4, 0));
  make("c", on(4.7, 0));
  make("a2", on(7.5, 0));
  make("b2", on(6.1, 1.3));
  actors.set("closed", region(root, { at: { ...N1, z: PLATE }, size: N1, line: "dashed" }));
  text("name-drain", "drain", ["drainSub"], foot(N1), [-20, 50]);
  text("name-moved", "moved", ["movedSub"], foot(N2), [10, 50]);
  text("name-up", "up", ["upSub"], foot(N1), [10, 50]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: UpgradeState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: UpgradeState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<UpgradeState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<UpgradeState>({ view }) };
