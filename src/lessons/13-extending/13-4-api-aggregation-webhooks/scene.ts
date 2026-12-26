import { app, caption, door, floor, link, lit, region, resource, solid, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { disc, note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 13.4 scene: the API server in the middle, and the servers behind it that it asks: metrics-server, an admission webhook and a conversion webhook.
 * Each one helps with one thing, and when it is down, this thing fails.
 */
export interface HelpersState {
  picture: "live" | "aggregation" | "down" | "admission" | "conversion" | "all";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  live: { picture: "live" },
  aggregation: { picture: "aggregation" },
  down: { picture: "down" },
  admission: { picture: "admission" },
  conversion: { picture: "conversion" },
  choose: { picture: "all" },
  recap: { picture: "all" },
} satisfies Record<string, HelpersState>;

type Picture = HelpersState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  live: ["kubectl", "sends", "api", "etcd", "name-top", "name-etcd"],
  aggregation: ["kubectl", "sends", "api", "etcd", "passes", "metrics", "name-top", "name-passes", "name-metrics"],
  down: ["kubectl", "sends", "api", "etcd", "no-metrics", "stamp-failed", "ns", "name-top", "name-metrics-down", "name-ns"],
  admission: ["kubectl", "sends", "api", "etcd", "admission", "asks-admission", "name-waits", "name-admission"],
  conversion: ["kubectl", "sends", "api", "etcd", "stores", "conversion", "asks-conversion", "sheet-1", "sheet-2", "name-v1", "name-v2", "name-conversion"],
  all: ["kubectl", "sends", "api", "etcd", "stores", "metrics", "passes", "admission", "asks-admission", "conversion", "asks-conversion", "name-one", "name-two", "name-three"],
};
const LIGHTS: Record<Picture, string> = { live: "etcd", aggregation: "metrics", down: "no-metrics", admission: "admission", conversion: "conversion", all: "api" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const PAPER = note(1.15);
const HELP = { w: 1.6, d: 1.6, h: 0.7 };
const KUBECTL = seen(-5.6, 0.4, { w: 1.7, d: 1.7, h: 0.8 });
const API = seen(0, 0.4, { w: 2.3, d: 2.3, h: 1.1 });
const ETCD = seen(5.6, 0.4, { w: 1.7, d: 1.7, h: 0.9 });
/** The three helpers: two behind the API server, one in front of it. */
const METRICS = seen(3.6, -5, HELP);
const ADMISSION = seen(-3.6, -5, HELP);
const CONVERSION = seen(0, 7.2, HELP);
const STORED = seen(5.6, 0.4, { w: PAPER.w, d: PAPER.d, h: 0.1 }, ETCD.h);
const ANSWER = seen(-3.2, 4, { w: PAPER.w, d: PAPER.d, h: 0.1 });
const NS = seen(0, 6.4, { w: 2.8, d: 2.8, h: 0 });

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["kubectl", "top", "api", "passes", "etcd", "past", "ms", "msSub", "msDown", "down", "other", "otherSub", "ns", "nsSub", "hook", "hookSub", "waits", "conv", "convSub", "v1", "v2", "failed", "one", "two", "three"] as const;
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
  const gone = (id: string, b: Box) => actors.set(id, resource(root, { kind: "ghost", at: b, size: b }));
  const paper = (id: string, b: Box) => actors.set(id, solid(root, { kind: "chip", cls: "chip", at: b, h: b.h, shape: PAPER, marks: PAPER.marks }));
  const seal = (id: string, text: LabelKey, at: Pt3) => actors.set(id, stamp(root, { at, text: label(text) }));
  const api = resource(root, { kind: "control-plane", at: API, size: API, icon: "api" });
  door(api, { at: API, d: API.d, x: 0.4, w: 0.6, h: API.h * 0.6 });
  actors.set("api", api);
  actors.set("etcd", solid(root, { kind: "control-plane", cls: "etcd", at: ETCD, h: ETCD.h, shape: { ring: disc(ETCD.w), w: ETCD.w, d: ETCD.d }, bands: [ETCD.h * 0.34, ETCD.h * 0.68], icon: "etcd", iconFrac: 0.6 }));
  actors.set("kubectl", app(root, { at: KUBECTL, size: KUBECTL }));
  text("name-top", "kubectl", ["top"], above(KUBECTL), [-20, -50]);
  call("sends", point(-3.9, 0.6), point(-1.9, 0.6));
  call("stores", point(1.9, 0.6), point(4, 0.6));
  text("name-etcd", "etcd", ["past"], below(ETCD), [10, 50]);

  // First way: another server answers for a whole API group.
  const front: Pt3 = [API.x + API.w - 0.1, API.y + API.d - 0.1, 0];
  text("name-passes", "api", ["passes"], front, [-40, 60]);
  text("name-waits", "api", ["waits"], front, [40, 60]);
  actors.set("metrics", app(root, { at: METRICS, size: HELP }));
  call("passes", point(1.4, -1.8), point(2.6, -3.4));
  const up = above(METRICS);
  text("name-metrics", "ms", ["msSub"], up, [10, -40]);
  text("name-metrics-down", "msDown", ["down"], up, [10, -40]);
  text("name-one", "one", [], up, [10, -40]);
  gone("no-metrics", METRICS);
  seal("stamp-failed", "failed", point(-2.8, 3));
  actors.set("ns", region(root, { at: NS, size: NS }));
  text("name-ns", "ns", ["nsSub"], [NS.x + NS.w, NS.y + NS.d, 0], [50, 0]);

  // Second way: a server that is asked before a change is stored.
  actors.set("admission", app(root, { at: ADMISSION, size: HELP }));
  call("asks-admission", point(-1.4, -1.8), point(-2.6, -3.4));
  const left = above(ADMISSION);
  text("name-admission", "hook", ["hookSub"], left, [-10, -40]);
  text("name-two", "two", [], left, [-10, -40]);

  // Third way: a server that turns one version into another.
  actors.set("conversion", app(root, { at: CONVERSION, size: HELP }));
  call("asks-conversion", point(0, 3.3), point(0, 4.8));
  const foot = below(CONVERSION);
  text("name-conversion", "conv", ["convSub"], foot, [40, 20]);
  text("name-three", "three", [], foot, [40, 20]);
  paper("sheet-1", STORED);
  text("name-v1", "v1", [], above(STORED), [10, -60]);
  paper("sheet-2", ANSWER);
  text("name-v2", "v2", [], below(ANSWER), [-50, 40]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: HelpersState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: HelpersState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
  }
}

export const scene: SceneScript<HelpersState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<HelpersState>({ view }) };
