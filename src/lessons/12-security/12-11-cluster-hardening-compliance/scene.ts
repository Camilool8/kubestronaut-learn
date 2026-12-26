import { caption, door, floor, laptop, link, lit, resource, solid, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { disc, note } from "../../../engine/outlines";
import type { IconId } from "../../../engine/shapes";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 12.11 scene: the three doors of the cluster itself, the API server, the kubelet and etcd, and a stranger who tries each one.
 * Then a Job checks them against a list, and four versions stand in a row, of which only the newest three get fixes.
 */
export interface DoorsState {
  picture: "doors" | "api" | "kubelet" | "etcd" | "bench" | "versions";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  doors: { picture: "doors" },
  api: { picture: "api" },
  kubelet: { picture: "kubelet" },
  etcd: { picture: "etcd" },
  bench: { picture: "bench" },
  versions: { picture: "versions" },
  recap: { picture: "doors" },
} satisfies Record<string, DoorsState>;

type Picture = DoorsState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  doors: ["api", "node", "kubelet", "etcd", "name-api", "name-kub", "name-etcd"],
  api: ["api", "node", "kubelet", "etcd", "laptop", "to-api", "stamp-api", "name-who", "name-api-anon"],
  kubelet: ["api", "node", "kubelet", "etcd", "laptop-low", "to-kubelet", "stamp-kubelet", "name-kub-port"],
  etcd: ["api", "node", "kubelet", "etcd", "to-etcd", "name-etcd-cert", "name-api-only"],
  bench: ["api", "node", "kubelet", "etcd", "job", "report", "checks", "name-job", "name-report"],
  versions: ["version-1", "version-2", "version-3", "version-4", "name-new", "name-old"],
};
const LIGHTS: Record<Picture, string> = { doors: "api", api: "api", kubelet: "kubelet", etcd: "etcd", bench: "job", versions: "version-4" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const PAPER = note(1.3);
const API = seen(0, -2.8, { w: 2, d: 2, h: 1.05 });
const ETCD = seen(5, -2.8, { w: 1.7, d: 1.7, h: 0.9 });
const NODE = seen(0, 4.6, { w: 3.4, d: 3.4, h: 0.25 });
const KUBELET = seen(0, 4.2, { w: 1.6, d: 1.6, h: 0.8 }, NODE.h);
const LAPTOP = { w: 1.9, d: 1.5, h: 0.14 };
const HIGH = seen(-5.4, -2.6, LAPTOP);
const DEEP = seen(-5.4, 4.4, LAPTOP);
const JOB = seen(5, 4.2, { w: 1.7, d: 1.7, h: 0.5 });
const REPORT = seen(-4.6, 2, { w: PAPER.w, d: PAPER.d, h: 0.1 });
/** Four versions, old to new. The oldest one stands apart. */
const VERSIONS = [0, 1, 2, 3].map((i) => seen(i ? -3.4 + i * 3.2 : -4.8, 1, { w: 1.7, d: 1.7, h: 0.4 + i * 0.25 }));

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["who", "whoSub", "api", "kub", "kubSub", "etcd", "three", "anon", "port", "cert", "forbidden", "unauth", "job", "jobSub", "report", "reportSub", "new", "newSub", "old", "oldSub"] as const;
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
  const paper = (id: string, b: Box) => actors.set(id, solid(root, { kind: "chip", cls: "chip", at: b, h: b.h, shape: PAPER, marks: PAPER.marks }));
  const seal = (id: string, text: LabelKey, at: Pt3) => actors.set(id, stamp(root, { at, text: label(text) }));
  const block = (id: string, b: Box, icon: IconId, kind: "controller" | "network" | "config" = "controller") => actors.set(id, resource(root, { kind, at: b, size: b, icon }));
  const api = resource(root, { kind: "control-plane", at: API, size: API, icon: "api" });
  door(api, { at: API, d: API.d, x: 0.4, w: 0.6, h: API.h * 0.6 });
  actors.set("api", api);
  text("name-api", "api", ["three"], above(API), [-30, -50]);
  text("name-api-anon", "api", ["anon"], above(API), [40, -50]);
  text("name-api-only", "api", [], above(API), [-30, -50]);
  actors.set("etcd", solid(root, { kind: "control-plane", cls: "etcd", at: ETCD, h: ETCD.h, shape: { ring: disc(ETCD.w), w: ETCD.w, d: ETCD.d }, bands: [ETCD.h * 0.34, ETCD.h * 0.68], icon: "etcd", iconFrac: 0.6 }));
  text("name-etcd", "etcd", [], above(ETCD), [20, -50]);
  text("name-etcd-cert", "etcd", ["cert"], above(ETCD), [20, -50]);
  actors.set("node", resource(root, { kind: "node", at: NODE, size: NODE }));
  const agent = resource(root, { kind: "node", at: KUBELET, size: KUBELET, icon: "kubelet" });
  door(agent, { at: KUBELET, d: KUBELET.d, x: 0.35, w: 0.5, h: KUBELET.h * 0.6 });
  actors.set("kubelet", agent);
  text("name-kub", "kub", ["kubSub"], below(NODE), [50, 10]);
  text("name-kub-port", "kub", ["port"], below(NODE), [50, 10]);

  // A stranger at each door.
  actors.set("laptop", laptop(root, { at: HIGH, size: HIGH }));
  actors.set("laptop-low", laptop(root, { at: DEEP, size: DEEP }));
  text("name-who", "who", ["whoSub"], below(HIGH), [-20, 50]);
  call("to-api", point(-3.8, -2.2), point(-1.7, -2.2));
  call("to-kubelet", point(-3.8, 4.8), point(-1.9, 4.8));
  seal("stamp-api", "forbidden", point(-2.7, -5));
  seal("stamp-kubelet", "unauth", point(-2.7, 2));
  call("to-etcd", point(1.7, -2.2), point(3.6, -2.2));

  // A Job that knows the list.
  block("job", JOB, "job");
  text("name-job", "job", ["jobSub"], below(JOB), [20, 40]);
  call("checks", point(3.4, 4.4), point(1.9, 4.4));
  paper("report", REPORT);
  text("name-report", "report", ["reportSub"], below(REPORT), [-20, 60]);

  // The versions, old to new.
  VERSIONS.forEach((b, i) => actors.set(`version-${i + 1}`, resource(root, { kind: "control-plane", at: b, size: b, icon: "control-plane" })));
  text("name-old", "old", ["oldSub"], above(VERSIONS[0]!), [-10, -60]);
  text("name-new", "new", ["newSub"], above(VERSIONS[2]!), [20, -60]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: DoorsState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: DoorsState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
  }
}

export const scene: SceneScript<DoorsState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<DoorsState>({ view }) };
