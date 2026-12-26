import { app, caption, floor, link, lit, machine, pod, podStatus, region, resource, rim, solid, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import type { IconId } from "../../../engine/shapes";
import { cloud, note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 18.5 scene: a dashed ground is a cluster. First two of them in two regions, then many small ones far away,
 * and at the end a virtual machine that lives in a Pod.
 */
export interface PlacesState {
  picture: "region" | "same" | "name" | "edge" | "offline" | "vm";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  region: { picture: "region" },
  same: { picture: "same" },
  name: { picture: "name" },
  edge: { picture: "edge" },
  offline: { picture: "offline" },
  vm: { picture: "vm" },
  recap: { picture: "edge" },
} satisfies Record<string, PlacesState>;

type Picture = PlacesState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  region: ["c-a", "c-b", "no-1", "no-2", "pod-3", "pod-4", "name-a", "name-b"],
  same: ["git", "c-a", "c-b", "g-1", "g-2", "pod-1", "pod-2", "pod-3", "pod-4", "name-git", "name-ca", "name-cb"],
  name: ["c-a", "c-b", "pod-s", "asks", "svc", "pod-o", "sheet", "name-shop", "name-orders", "name-exp"],
  edge: ["center", "sites", "pulls", "name-center", "name-sites"],
  offline: ["center-2", "cable", "stamp-cut", "site", "pod-7", "pod-8", "name-site", "name-center2"],
  vm: ["node", "pod-9", "pod-vm", "vm", "in-vm", "name-pod", "name-vm"],
};
const LIGHTS: Record<Picture, string> = { region: "c-b", same: "git", name: "svc", edge: "", offline: "site", vm: "vm" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const AIR = cloud(3.2);
const PAPER = note(1.7);
const POD = { w: 1.1, d: 1.25, h: 1.05 };
const A = seen(-3.8, 0.6, { w: 4, d: 4, h: 0 });
const B = seen(3.8, 0.6, { w: 4, d: 4, h: 0 });
const GIT = seen(0, -3.4, { w: PAPER.w, d: PAPER.d, h: 0.1 });
const SVC = seen(3, 0.6, { w: 1.5, d: 1.5, h: 0.6 });
const SMALL = note(1);
const SHEET = seen(3.2, 3.2, { w: SMALL.w, d: SMALL.d, h: 0.1 });
const CENTER = seen(-4.6, 0, { w: AIR.w, d: AIR.d, h: 0.3 });
const SITE = { w: 1.4, d: 1.4, h: 0.3 };
const SITES = [seen(1.6, -2, SITE), seen(5, -2, SITE), seen(3.3, 0, SITE), seen(1.6, 2, SITE), seen(5, 2, SITE)];
const TINY = { w: 0.75, d: 0.85, h: 0.7 };
const STORE = seen(3.8, 0, { w: 3, d: 3, h: 0.3 });
const NODE = seen(0, 0.4, { w: 6.4, d: 6.4, h: 0.3 });
const TRAY = seen(1.9, 0.4, { w: 3.4, d: 3.4, h: 0.3 }, 0.3);
const VM = seen(1.9, 0.2, { w: 2, d: 2, h: 0.35 }, 0.6);

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["a", "aSub", "b", "bSub", "git", "gitSub", "ca", "cb", "shop", "shopSub", "orders", "ordersSub", "exp", "center", "centerSub", "sites", "sitesSub", "site", "siteSub", "cut", "pod", "podSub", "vm", "vmSub"] as const;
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
  const paper = (id: string, b: Box) => actors.set(id, solid(root, { kind: "chip", cls: "chip", at: b, h: b.h, shape: PAPER, marks: PAPER.marks }));
  const seal = (id: string, text: LabelKey, at: Pt3) => actors.set(id, stamp(root, { at, text: label(text) }));
  const block = (id: string, b: Box, icon: IconId, kind: "controller" | "network" | "config" = "controller") => actors.set(id, resource(root, { kind, at: b, size: b, icon }));
  const tool = (id: string, b: Box) => actors.set(id, app(root, { at: b, size: b }));
  const plate = (id: string, b: Box) => actors.set(id, resource(root, { kind: "node", at: b, size: b }));
  /** A Pod seen from the inside: a tray that its containers stand in. */
  const tray = (id: string, b: Box) => {
    const g = pod(root, { kind: "pod", at: b, size: b, icon: { at: { x: b.w - 0.95, y: b.d - 0.95 }, size: 0.7 } });
    rim(g, b);
    actors.set(`pod-${id}`, g);
  };
  /** A whole cluster, or a namespace in it. */
  const place = (id: string, b: Box) => actors.set(id, region(root, { at: b, size: b, line: "dashed", fill: true }));
  // Two clusters in two regions.
  place("c-a", A);
  place("c-b", B);
  const [a1, a2, b1, b2] = [[-4.7, 0.2], [-2.9, 0.2], [2.9, 0.2], [4.7, 0.2]].map(([x, y]) => seen(x!, y!, POD)) as [Box, Box, Box, Box];
  gone("no-1", a1);
  gone("no-2", a2);
  [a1, a2, b1, b2].forEach((b, i) => make(String(i + 1), b));
  const [topA, topB]: Pt3[] = [[A.x + 0.1, A.y + 0.1, 0], [B.x + 0.1, B.y + 0.1, 0]];
  text("name-a", "a", ["aSub"], topA!, [-10, -50]);
  text("name-b", "b", ["bSub"], topB!, [10, -50]);
  text("name-ca", "ca", [], below(A), [-20, 40]);
  text("name-cb", "cb", [], below(B), [0, 50]);
  paper("git", GIT);
  call("g-1", point(-3.2, -2.8), point(-1.6, -3.3));
  call("g-2", point(3.2, -2.8), point(1.6, -3.3));
  text("name-git", "git", ["gitSub"], above(GIT), [20, -30]);

  // A Service that another cluster may use.
  make("s", seen(-3.8, 0.2, POD));
  block("svc", SVC, "svc", "network");
  make("o", seen(5, 0.4, POD));
  actors.set("sheet", solid(root, { kind: "chip", cls: "chip", at: SHEET, h: SHEET.h, shape: SMALL, marks: SMALL.marks }));
  call("asks", point(-2.4, 0.5), point(1.3, 0.5));
  text("name-shop", "shop", ["shopSub"], above(seen(-3.8, 0.2, POD)), [-10, -60]);
  text("name-orders", "orders", ["ordersSub"], above(SVC), [10, -80]);
  text("name-exp", "exp", [], below(SHEET), [-20, 40]);

  // Many small clusters, far away.
  const air = (id: string) => actors.set(id, solid(root, { kind: "chip", cls: "cloud", at: CENTER, h: CENTER.h, shape: AIR, marks: [] }));
  air("center");
  air("center-2");
  const first = resource(root, { kind: "node", at: SITES[0]!, size: SITES[0]! });
  SITES.slice(1).forEach((b) => resource(first, { kind: "node", at: b, size: b }));
  [[1.6, -2], [5, -2], [3.3, 0], [1.6, 2], [5, 2]].forEach(([x, y]) => pod(first, { kind: "pod", at: seen(x!, y!, TINY, 0.3), size: TINY }));
  actors.set("sites", first);
  call("pulls", point(0.2, 0), point(-2.2, 0));
  text("name-center", "center", ["centerSub"], point(-4.4, -1.2, 0.3), [-10, -70]);
  text("name-center2", "center", [], point(-4.4, -1.2, 0.3), [-10, -70]);
  text("name-sites", "sites", ["sitesSub"], below(SITES[4]!), [-40, 50]);

  // One of them, without a network.
  plate("site", STORE);
  make("7", seen(3, 0, POD, 0.3));
  make("8", seen(4.6, 0, POD, 0.3));
  actors.set("cable", link(root, point(1.2, 0), point(-2.2, 0), { style: "selector", cls: "link" }));
  seal("stamp-cut", "cut", point(-0.4, 0));
  text("name-site", "site", ["siteSub"], below(STORE), [-10, 40]);

  // A Pod with a virtual machine in it.
  plate("node", NODE);
  make("9", seen(-2.4, 0.4, POD, 0.3));
  tray("vm", TRAY);
  actors.set("vm", machine(root, { at: VM, size: VM }));
  tool("in-vm", seen(1.9, 0, { w: 1.1, d: 1.1, h: 0.7 }, 0.95));
  text("name-pod", "pod", ["podSub"], above(seen(-2.4, 0.4, POD, 0.3)), [-10, -60]);
  text("name-vm", "vm", ["vmSub"], above(seen(1.9, 0, { w: 1.1, d: 1.1, h: 0.7 }, 0.95)), [10, -50]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: PlacesState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: PlacesState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<PlacesState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<PlacesState>({ view }) };
