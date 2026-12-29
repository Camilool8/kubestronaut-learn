import { app, caption, chip, chipSize, door, floor, layer, link, lit, pod, podStatus, POD_SIZE, resource, solid, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 7.7 scene: a call from the Pod web through the kernel of its node. First past a pile of rules, then with a small program that
 * looks in a map. The agent that loads the program, one number for Pods with the same labels, and the list of calls that Hubble keeps.
 */
export interface EbpfState {
  picture: "path" | "ebpf" | "agent" | "lookup" | "identity" | "hubble";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  path: { picture: "path" },
  ebpf: { picture: "ebpf" },
  agent: { picture: "agent" },
  lookup: { picture: "lookup" },
  identity: { picture: "identity" },
  hubble: { picture: "hubble" },
  recap: { picture: "lookup" },
} satisfies Record<string, EbpfState>;

type Picture = EbpfState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  path: ["kernel", "name-kernel", "pod-web", "name-web", "asks", "sheet-0", "sheet-1", "sheet-2", "name-rules", "leaves", "pod-api", "name-api"],
  ebpf: ["kernel", "name-kernel", "pod-web", "name-web", "asks", "program", "name-program", "leaves", "pod-api", "name-api"],
  agent: ["kernel", "name-kernel", "loaded", "name-loaded", "agent", "name-agent", "loads", "api", "reads"],
  lookup: ["kernel", "pod-web", "name-web", "asks", "program", "name-program-plain", "map", "name-map", "looks", "leaves", "pod-api", "name-api"],
  identity: ["pod-w1", "pod-w2", "name-w1", "name-w2", "tag-1", "to-tag-1", "to-tag-2", "name-tag", "to-policy", "policy", "name-policy"],
  hubble: ["pod-h-web", "name-h-web", "pod-h-api", "name-h-api", "pod-h-db", "name-h-db", "h-api", "h-db", "stamp-db", "list", "name-list"],
};
const LIGHTS: Record<Picture, string> = { path: "sheet-2", ebpf: "program", agent: "agent", lookup: "map", identity: "tag-1", hubble: "list" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

/** The kernel of one node: a slab under its Pods. */
const KERNEL = seen(-3.4, 0.8, { w: 4.9, d: 4.9, h: 0.3 });
const TOP = KERNEL.h;
const WEB = seen(-6.4, 0.8, POD_SIZE, TOP);
const API = seen(5.6, 0.8, POD_SIZE);
const PAPER = note(1.9);
const GAP = 0.28;
const RULES = [0, 1, 2].map((i) => seen(-1.4, 0.8, { w: PAPER.w, d: PAPER.d, h: 0.1 }, TOP + i * GAP));
const PROGRAM = seen(-1.6, 0.8, { w: 1.2, d: 1.2, h: 0.6 }, TOP);
const MAP = seen(-3.4, 3.7, { w: PAPER.w * 0.75, d: PAPER.d * 0.75, h: 0.1 }, TOP);
const LOADED = seen(-5.6, 0.8, { w: 1.2, d: 1.2, h: 0.6 }, TOP);
const AGENT = seen(-1, 0.8, { w: 1.3, d: 1.3, h: 0.75 }, TOP);
const SERVER = seen(5.8, 0.8, { w: 2, d: 1.9, h: 1.2 });
/** Two Pods with one number, and the policy that has it. */
const TWINS = [seen(-5.6, -3, POD_SIZE), seen(-5.6, 3, POD_SIZE)];
const TAG = seen(-0.6, 0, chipSize("tag"));
const POLICY = seen(5, 0, { w: PAPER.w, d: PAPER.d, h: 0.1 });
const H_WEB = seen(-5.4, -1, POD_SIZE);
const H_API = seen(4.6, -3.4, POD_SIZE);
const H_DB = seen(4.6, 2.2, POD_SIZE);
const LIST = seen(1.2, 6.6, { w: PAPER.w, d: PAPER.d, h: 0.1 });

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["web", "api", "kernel", "rules", "one", "program", "runs", "map", "mapSub", "agent", "server", "label", "number", "policy", "policySub", "db", "hubble", "flow1", "flow2", "dropped"] as const;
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
  const paper = (id: string, b: Box, k = 1.9) => {
    const shape = note(k);
    actors.set(id, solid(root, { kind: "chip", cls: "chip", at: b, h: b.h, shape, marks: shape.marks }));
  };
  actors.set("kernel", layer(root, { at: KERNEL, size: KERNEL, gear: { x: 3.8, y: 3.8, size: 0.75 } }));
  text("name-kernel", "kernel", [], below(KERNEL), [-20, 40]);

  // The way of a call.
  call("asks", point(-5.2, 0.8, TOP), point(-3.5, 0.8, TOP));
  call("leaves", point(0.6, 0.8, TOP), point(4.3, 0.8, TOP));
  RULES.forEach((b, i) => paper(`sheet-${i}`, b));
  text("name-rules", "rules", ["one"], above(RULES[2]!), [10, -70]);

  // The agent watches the API server and loads the programs.
  call("reads", point(3.6, 0.8, TOP), point(0.8, 0.8, TOP));
  call("loads", point(-2.6, 0.8, TOP), point(-4.1, 0.8, TOP));
  actors.set("agent", app(root, { at: AGENT, size: AGENT }));
  text("name-agent", "agent", [], above(AGENT), [6, -80]);
  const api = resource(root, { kind: "control-plane", at: SERVER, size: SERVER, icon: { id: "api", at: { x: 1, y: 0.95 }, size: 1 }, sticker: { title: label("server"), anchor: above(SERVER), offset: [0, -56] } });
  door(api, { at: SERVER, d: SERVER.d, x: SERVER.w * 0.33, w: SERVER.w * 0.32, h: SERVER.h * 0.66 });
  actors.set("api", api);

  // The program, and the map it looks in.
  call("looks", point(-2, 2, TOP), point(-2.7, 2.8, TOP));
  actors.set("program", app(root, { at: PROGRAM, size: PROGRAM }));
  actors.set("loaded", app(root, { at: LOADED, size: LOADED }));
  text("name-loaded", "program", [], above(LOADED), [-10, -90]);
  text("name-program", "program", ["runs"], above(PROGRAM), [20, -70]);
  text("name-program-plain", "program", [], above(PROGRAM), [6, -70]);
  paper("map", MAP, 1.9 * 0.75);
  text("name-map", "map", ["mapSub"], [MAP.x + MAP.w - 0.2, MAP.y + MAP.d - 0.2, MAP.z + MAP.h], [30, 60]);

  const make = (id: string, b: Box) => actors.set(`pod-${id}`, pod(root, { kind: "pod", at: b, size: b, id }));
  make("web", WEB);
  text("name-web", "web", [], above(WEB), [-6, -70]);
  make("api", API);
  text("name-api", "api", [], above(API), [0, -60]);

  // One number for Pods with the same labels.
  call("to-tag-1", point(-4.4, -2.6), point(-1.8, -0.5));
  call("to-tag-2", point(-4.4, 2.6), point(-1.8, 0.5));
  call("to-policy", point(0.8, 0), point(3.2, 0));
  TWINS.forEach((b, i) => {
    make(`w${i + 1}`, b);
    text(`name-w${i + 1}`, "web", ["label"], i ? below(b) : above(b), [-10, i ? 56 : -110]);
  });
  actors.set("tag-1", chip(root, { look: "tag", at: TAG }));
  text("name-tag", "number", [], [TAG.x + 0.2, TAG.y + 0.2, TAG.h], [10, -60]);
  paper("policy", POLICY);
  text("name-policy", "policy", ["policySub"], [POLICY.x + POLICY.w - 0.3, POLICY.y + POLICY.d - 0.3, POLICY.h], [0, 60]);

  // The list of calls.
  call("h-api", point(-4.1, -1.4), point(3.1, -3.2));
  call("h-db", point(-4.1, -0.6), point(0.6, 0.8));
  make("h-web", H_WEB);
  make("h-api", H_API);
  make("h-db", H_DB);
  text("name-h-web", "web", [], above(H_WEB), [-6, -60]);
  text("name-h-api", "api", [], above(H_API), [10, -56]);
  text("name-h-db", "db", [], below(H_DB), [10, 56]);
  actors.set("stamp-db", stamp(root, { at: point(0.2, 2.6, 0.2), text: label("dropped") }));
  paper("list", LIST);
  text("name-list", "hubble", ["flow1", "flow2"], [LIST.x + 0.2, LIST.y + LIST.d - 0.2, LIST.h], [-60, 130]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: EbpfState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: EbpfState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<EbpfState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<EbpfState>({ view }) };
