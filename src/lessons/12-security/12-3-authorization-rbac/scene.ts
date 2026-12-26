import { caption, floor, link, lit, pod, podStatus, region, resource, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import type { IconId } from "../../../engine/shapes";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 12.3 scene: the namespace dev as a plot on the floor, as in 3.2, with a ServiceAccount, a Role and a RoleBinding that joins them.
 * Then the namespace prod beside it, and a ClusterRole that is in no namespace.
 */
export interface RbacState {
  picture: "denied" | "role" | "binding" | "other" | "cluster" | "reuse";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  denied: { picture: "denied" },
  role: { picture: "role" },
  binding: { picture: "binding" },
  other: { picture: "other" },
  cluster: { picture: "cluster" },
  reuse: { picture: "reuse" },
  recap: { picture: "binding" },
} satisfies Record<string, RbacState>;

type Picture = RbacState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  denied: ["dev", "sa", "pod-1", "pod-2", "asks", "name-dev", "name-sa", "name-pods", "stamp-denied"],
  role: ["dev", "sa", "pod-1", "pod-2", "asks", "role", "name-dev", "name-sa", "name-role", "stamp-denied"],
  binding: ["dev", "sa", "pod-1", "pod-2", "asks", "role", "rb", "joins-sa", "joins-role", "name-sa", "name-role", "name-rb", "stamp-allowed"],
  other: ["dev-small", "prod", "ci", "pod-prod", "asks-prod", "name-dev-small", "name-prod", "name-ci", "stamp-denied-prod"],
  cluster: ["dev-small", "prod", "ci", "pod-prod", "c-role", "name-dev-small", "name-prod", "name-ci", "name-cr"],
  reuse: ["dev-small", "prod", "ci", "pod-prod", "c-role", "rb-prod", "joins-ci", "joins-cr", "asks-prod", "name-ci", "name-cr", "name-rb2", "name-prod"],
};
const LIGHTS: Record<Picture, string> = { denied: "sa", role: "role", binding: "rb", other: "prod", cluster: "c-role", reuse: "rb-prod" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

/** A square on the floor or on `z`, `size` tiles a side. */
const square = (across: number, down: number, size: number, z = 0): Box => seen(across, down, { w: size, d: size, h: 0 }, z);
const POD = { w: 0.95, d: 1.1, h: 0.95 };
const TILE = { w: 1.6, d: 1.6, h: 0.5 };
/** One namespace, large: who asks at the left, what they may do at the right, and what joins them in front. */
const DEV = square(0, 0.4, 7);
const SA = seen(-4.2, 0.4, TILE);
const ROLE = seen(4.2, 0.4, TILE);
const RB = seen(0, 3, TILE);
const PODS = [-0.8, 0.8].map((x) => seen(x, -1.2, POD));
/** Two namespaces, and what is in no namespace behind them. */
const DEV_SMALL = square(-4.4, 1.6, 4.2);
const PROD = square(4.4, 1.6, 4.2);
const CI = seen(-4.4, 1.6, TILE);
const POD_PROD = seen(2.7, 1.4, POD);
const RB_PROD = seen(5.6, 1.6, TILE);
const C_ROLE = seen(0, -4.4, TILE);

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["dev", "prod", "ns", "ci", "ciShort", "pods", "ask", "denied", "allowed", "role", "roleSub", "rb", "rbSub", "cr", "crSub", "rb2"] as const;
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
  const seal = (id: string, text: LabelKey, at: Pt3) => actors.set(id, stamp(root, { at, text: label(text) }));
  const block = (id: string, b: Box, icon: IconId, kind: "controller" | "network" | "config" = "controller") => actors.set(id, resource(root, { kind, at: b, size: b, icon }));
  const plot = (id: string, b: Box) => actors.set(id, region(root, { at: b, size: b, fill: true }));
  const joins = (id: string, from: Pt3, to: Pt3) => actors.set(id, link(root, from, to, { style: "selector", cls: "link link--match" }));
  plot("dev", DEV);
  text("name-dev", "dev", ["ns"], below(DEV), [40, 30]);
  PODS.forEach((b, i) => make(String(i + 1), b));
  text("name-pods", "pods", [], above(PODS[1]!), [30, -50]);
  block("sa", SA, "sa", "config");
  text("name-sa", "ci", ["ask"], above(SA), [-20, -60]);
  call("asks", point(-2.8, -0.2), point(-1.9, -0.7));
  seal("stamp-denied", "denied", point(-1.4, -5));
  seal("stamp-allowed", "allowed", point(-1.4, -5));

  // What is allowed, and who gets it.
  block("role", ROLE, "role", "config");
  text("name-role", "role", ["roleSub"], above(ROLE), [10, -60]);
  block("rb", RB, "rb", "config");
  text("name-rb", "rb", ["rbSub"], below(RB), [-60, 50]);
  joins("joins-sa", point(-3, 1.4), point(-1.3, 2.5));
  joins("joins-role", point(1.3, 2.5), point(3, 1.4));

  // A second namespace.
  plot("dev-small", DEV_SMALL);
  plot("prod", PROD);
  text("name-dev-small", "dev", ["ns"], below(DEV_SMALL), [-50, 40]);
  text("name-prod", "prod", ["ns"], below(PROD), [30, 40]);
  block("ci", CI, "sa", "config");
  text("name-ci", "ciShort", [], above(CI), [-10, -50]);
  make("prod", POD_PROD);
  call("asks-prod", point(-3, 1.2), point(1.6, 1.2));
  seal("stamp-denied-prod", "denied", point(0, -1.4));

  // A role in no namespace, given in one namespace.
  block("c-role", C_ROLE, "c-role", "config");
  text("name-cr", "cr", ["crSub"], above(C_ROLE), [60, -40]);
  block("rb-prod", RB_PROD, "rb", "config");
  text("name-rb2", "rb2", [], below(RB_PROD), [40, 60]);
  joins("joins-ci", point(-3.5, 2.6), point(4.7, 2.6));
  joins("joins-cr", point(1.1, -3.5), point(5, 0.4));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: RbacState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: RbacState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<RbacState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<RbacState>({ view }) };
