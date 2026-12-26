import { app, caption, floor, link, lit, pod, podStatus, region, solid, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 7.4 scene: three Pods, web, api and db. All can call all, until a policy puts a line around db. Then a second policy,
 * a policy for the whole namespace, one for the way out, and the network plugin that does the work.
 */
export interface PolicyState {
  picture: "open" | "closed" | "more" | "all" | "out" | "plugin";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  open: { picture: "open" },
  closed: { picture: "closed" },
  more: { picture: "more" },
  all: { picture: "all" },
  out: { picture: "out" },
  plugin: { picture: "plugin" },
  recap: { picture: "closed" },
} satisfies Record<string, PolicyState>;

type Picture = PolicyState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  open: ["pod-web", "pod-api", "pod-db", "name-web", "name-api", "name-db", "web-db", "api-db"],
  closed: ["pod-web", "pod-api", "pod-db", "name-web", "name-api", "name-db", "ring", "web-stops", "api-db", "sheet", "name-sheet-far", "stamp-web"],
  more: ["pod-api", "pod-db", "name-api-out", "name-db", "ring", "api-db", "sheet", "name-sheet", "pod-monitor", "name-monitor", "monitor-db", "sheet-2", "name-sheet2"],
  all: ["space", "pod-web", "pod-api", "pod-db", "name-web", "name-api", "name-db", "sheet-all", "name-all", "stamp-all"],
  out: ["pod-api", "name-api-out", "ring-api", "dns-stops", "pod-dns", "name-dns", "sheet-out", "name-out", "stamp-out"],
  plugin: ["sheet-in", "name-in", "in-plugin", "plugin", "name-plugin", "plugin-db", "pod-db", "ring", "name-db"],
};
const LIGHTS: Record<Picture, string> = { open: "pod-db", closed: "ring", more: "sheet-2", all: "space", out: "ring-api", plugin: "plugin" };

/** The fact: the Pods that can call db. */
const COUNT: Record<Picture, number> = { open: 2, closed: 1, more: 2, all: 0, out: 0, plugin: 0 };
export const facts = (s: PolicyState) => [{ id: "callers", value: COUNT[s.picture] }];

/* ---------------------------------------------------------------- layout (grid tiles) */

const PAPER = note(1.6);
const sheet = (across: number, down: number): Box => seen(across, down, { w: PAPER.w, d: PAPER.d, h: 0.1 });
const POD = { w: 1.05, d: 1.25, h: 1 };
const WEB = seen(-5.4, -3, POD);
const API = seen(-5.4, 3, POD);
const DB = seen(3.4, 0, POD);
const RING = seen(3.4, 0.2, { w: 2.2, d: 2.2, h: 0 });
const RING_API = seen(-5.4, 3.2, { w: 3.6, d: 3.6, h: 0 });
const DNS = seen(3.4, 0, POD);
const MONITOR = seen(8.4, 0, POD);
const SPACE = seen(-1, 0.2, { w: 9, d: 9, h: 0 });
const FROM_API = sheet(3.4, 6);
const FROM_MONITOR = sheet(8.4, 6);
const ALL = sheet(-1, 5);
const OUT = sheet(3.4, 6);
const IN = sheet(-6, 0);
const PLUGIN = seen(-1.6, 0, { w: 1.2, d: 1.2, h: 0.7 });

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["web", "api", "db", "dns", "monitor", "policy", "policySub", "second", "secondSub", "deny", "denySub", "out", "outSub", "plugin", "shut", "noAnswer", "noName"] as const;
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

  // The lines of the policies lie on the floor, under the Pods.
  actors.set("space", region(root, { at: { ...SPACE, z: 0 }, size: SPACE, fill: true, icon: { id: "ns", size: 0.9 } }));
  const ring = (id: string, b: Box) => actors.set(id, region(root, { at: { ...b, z: 0 }, size: b }));
  ring("ring", RING);
  ring("ring-api", RING_API);
  call("web-db", point(-4, -2.6), point(1.9, -0.6));
  call("api-db", point(-4, 2.6), point(1.9, 0.7));
  call("web-stops", point(-4, -2.6), point(0.6, -1.1));
  call("monitor-db", point(7, 0), point(4.8, 0));
  call("dns-stops", point(-4.2, 2.6), point(-2.7, 2.2));

  const make = (id: string, b: Box, kind: "pod" | "pod-alt" = "pod") => actors.set(`pod-${id}`, pod(root, { kind, at: b, size: b, id }));
  make("web", WEB);
  make("db", DB);
  make("monitor", MONITOR);
  make("api", API);
  make("dns", DNS, "pod-alt");
  text("name-web", "web", [], above(WEB), [-10, -56]);
  text("name-api", "api", [], below(API), [-10, 56]);
  text("name-api-out", "api", [], above(API), [-10, -56]);
  text("name-db", "db", [], above(DB), [10, -66]);
  text("name-monitor", "monitor", [], above(MONITOR), [10, -56]);
  text("name-dns", "dns", [], above(DNS), [10, -56]);

  // The policies: a sheet for each.
  const side = (b: Box): Pt3 => [b.x + 0.2, b.y + b.d - 0.2, b.h];
  const foot = (b: Box): Pt3 => [b.x + b.w - 0.3, b.y + b.d - 0.3, b.h];
  paper("sheet", FROM_API);
  text("name-sheet", "policy", ["policySub"], foot(FROM_API), [-20, 50]);
  text("name-sheet-far", "policy", ["policySub"], foot(FROM_API), [10, 50]);
  paper("sheet-2", FROM_MONITOR);
  text("name-sheet2", "second", ["secondSub"], foot(FROM_MONITOR), [10, 50]);
  paper("sheet-all", ALL);
  text("name-all", "deny", ["denySub"], foot(ALL), [-30, 80]);
  paper("sheet-out", OUT);
  text("name-out", "out", ["outSub"], foot(OUT), [-20, 50]);
  actors.set("stamp-web", stamp(root, { at: point(-1.6, -4, 0.2), text: label("noAnswer") }));
  actors.set("stamp-all", stamp(root, { at: point(-1, -4.4, 0.2), text: label("shut") }));
  actors.set("stamp-out", stamp(root, { at: point(-1.4, -2.4, 0.2), text: label("noName") }));

  // The network plugin reads the policy and closes the way.
  call("in-plugin", point(-4.4, 0), point(-3.1, 0));
  call("plugin-db", point(-0.2, 0), point(1, 0));
  paper("sheet-in", IN);
  text("name-in", "policy", ["policySub"], side(IN), [-10, 60]);
  actors.set("plugin", app(root, { at: PLUGIN, size: PLUGIN }));
  text("name-plugin", "plugin", [], above(PLUGIN), [0, -66]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: PolicyState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: PolicyState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<PolicyState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<PolicyState>({ view }) };
