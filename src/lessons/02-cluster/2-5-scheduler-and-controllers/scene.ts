import { caption, door, floor, glyph, link, lit, pod, POD_SIZE, podStatus, resource, solid, stamp, type PodStatus } from "../../../engine/builders";
import { leftOf, rightOf, seen, type Box, type Offset } from "../../../engine/layout";
import { DIM_OPACITY } from "../../../engine/motion";
import { cloud, loopGlyph, note, slotsGlyph } from "../../../engine/outlines";
import { place, setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 2.5 scene: the scheduler and a Pod above three nodes, which are filtered and scored; then the two controller
 * managers of lesson 2.1, one at a time; then two copies of the scheduler and the Lease between them.
 */
export interface ChoiceState {
  picture: "filter" | "score" | "pending" | "manager" | "cloud" | "copies";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  filter: { picture: "filter" },
  score: { picture: "score" },
  pending: { picture: "pending" },
  controllers: { picture: "manager" },
  cloud: { picture: "cloud" },
  "one-active": { picture: "copies" },
  recap: { picture: "score" },
} satisfies Record<string, ChoiceState>;

type Picture = ChoiceState["picture"];
/** The facts: how many of the three nodes have room for each of the two Pods. They are the same all through the lesson. */
export const facts = (_: ChoiceState) => [
  { id: "web", value: 2 },
  { id: "big", value: 0 },
];

/* ---------------------------------------------------------------- layout (grid tiles) */

const SCHED = seen(-2.6, -3.6, { w: 1.7, d: 1.7, h: 0.65 });
const NODES = ([-5.9, 0, 5.9] as const).map((r) => seen(r, 1.8, { w: 2.8, d: 2.8, h: 0.3 })) as [Box, Box, Box];
/** The Pod's place on node 3, and where it waits before that, beside the scheduler. */
const HOME: Box = { x: NODES[2].x + 0.6, y: NODES[2].y + 0.6, z: 0.3, ...POD_SIZE };
const WAITS = seen(2.4, -3.6, POD_SIZE);
const AWAY = { x: WAITS.x - HOME.x, y: WAITS.y - HOME.y, z: -HOME.z };

const API = seen(-5, 0, { w: 2.1, d: 1.9, h: 1.5 });
const MANAGER = seen(1, 0, { w: 1.9, d: 1.9, h: 0.7 });
const SKY = seen(6.6, 0, { w: 3.2, d: 3.2, h: 0.35 });
const COPIES = [seen(-4, 0, SCHED), seen(4, 0, SCHED)] as const;
const SHEET = note(1.2);
const LEASE = seen(0, 0, { w: SHEET.w, d: SHEET.d, h: 0.1 });

/** A point on the floor as it looks: `across` and `down` from the centre. */
const point = (across: number, down: number): Pt3 => {
  const { x, y } = seen(across, down, { w: 0, d: 0, h: 0 });
  return [x, y, 0];
};

const LABEL_KEYS = [
  "scheduler", "node1", "node2", "node3", "free1", "free2", "free3", "score2", "score3", "pod", "needs", "big", "bigNeeds", "pending",
  "api", "cm", "loops", "ccm", "cloud", "active", "waits", "lease", "holder",
] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });

  const scheduler = (id: string, b: Box) => {
    const g = resource(root, { kind: "control-plane", at: b, size: b });
    glyph(g, slotsGlyph(b.w * 0.6), { x: b.x + b.w * 0.2, y: b.y + b.d * 0.2, z: b.z + b.h });
    actors.set(id, g);
  };
  scheduler("scheduler", SCHED);
  actors.set("name-scheduler", caption(root, { title: label("scheduler"), anchor: leftOf(SCHED), offset: [-40, -46] }));

  const front = (b: Box): Pt3 => [b.x + b.w * 0.8, b.y + b.d, 0.3];
  const under: Offset = [-10, 110];
  NODES.forEach((b, i) => {
    actors.set(`node-${i}`, resource(root, { kind: "node", at: b, size: b, icon: { id: "node", at: { x: 1.95, y: 1.95 }, size: 0.7 } }));
    const name = label((["node1", "node2", "node3"] as const)[i]!);
    actors.set(`free-${i}`, caption(root, { title: name, sub: [label((["free1", "free2", "free3"] as const)[i]!)], anchor: front(b), offset: under }));
    if (i) actors.set(`score-${i}`, caption(root, { title: name, sub: [label(i === 1 ? "score2" : "score3")], anchor: front(b), offset: under }));
  });
  actors.set("web", pod(root, { kind: "pod", at: HOME, id: "web" }));
  actors.set("big", pod(root, { kind: "pod", at: WAITS, id: "big", sticker: { title: label("big"), sub: [label("bigNeeds")], offset: [40, -40], anchor: rightOf(WAITS) } }));
  actors.set("web-waits", caption(root, { title: label("pod"), sub: [label("needs")], anchor: rightOf(WAITS), offset: [40, -40] }));
  actors.set("web-runs", caption(root, { title: label("pod"), anchor: rightOf(HOME), offset: [30, -60] }));
  actors.set("pending", stamp(root, { at: point(2.4, -1.6), text: label("pending") }));

  // The two controller managers call the API server; the cloud one calls the provider too, and is dashed because it is optional.
  actors.set("calls", link(root, point(-0.9, 0), point(-2.8, 0), { style: "call", cls: "link" }));
  actors.set("calls-cloud", link(root, point(2.9, 0), point(4.5, 0), { style: "call", cls: "link" }));
  const api = resource(root, { kind: "control-plane", at: API, size: API, icon: "api", sticker: { title: label("api"), offset: [-30, -56], anchor: leftOf(API) } });
  door(api, { at: API, d: API.d, x: API.w * 0.33, w: API.w * 0.36, h: API.h * 0.66 });
  actors.set("api", api);
  const top: Pt3 = [MANAGER.x + 0.12, MANAGER.y + 0.12, MANAGER.h];
  for (const [id, kind, title] of [["cm", "control-plane", "cm"], ["ccm", "ghost", "ccm"]] as const) {
    const g = resource(root, { kind, at: MANAGER, size: MANAGER, sticker: { title: label(title), ...(id === "cm" ? { sub: [label("loops")] } : {}), offset: [0, -70], anchor: top } });
    glyph(g, loopGlyph(MANAGER.w * 0.74), { x: MANAGER.x + MANAGER.w * 0.13, y: MANAGER.y + MANAGER.d * 0.13, z: MANAGER.h });
    actors.set(id, g);
  }
  actors.set("cloud", solid(root, { kind: "node", cls: "provider", at: SKY, h: SKY.h, shape: cloud(SKY.w), sticker: { title: label("cloud"), offset: [10, 76], anchor: [SKY.x + SKY.w * 0.7, SKY.y + SKY.d * 0.8, SKY.h] } }));

  scheduler("copy-0", COPIES[0]);
  scheduler("copy-1", COPIES[1]);
  // Names of their own: the copy that waits is dimmed, and its name must stay easy to read.
  actors.set("name-copy-0", caption(root, { title: label("scheduler"), sub: [label("active")], anchor: leftOf(COPIES[0]), offset: [-40, -46] }));
  actors.set("name-copy-1", caption(root, { title: label("scheduler"), sub: [label("waits")], anchor: rightOf(COPIES[1]), offset: [40, -46] }));
  actors.set("lease", solid(root, { kind: "chip", cls: "chip", at: LEASE, h: 0.1, shape: SHEET, marks: SHEET.marks, sticker: { title: label("lease"), sub: [label("holder")], offset: [-10, 80], anchor: [LEASE.x + LEASE.w * 0.7, LEASE.y + LEASE.d * 0.9, 0.1] } }));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ROW = ["scheduler", "name-scheduler", "node-0", "node-1", "node-2"];
const FREE = ["free-0", "free-1", "free-2"];
const HOLDS: Record<Picture, readonly string[]> = {
  filter: [...ROW, ...FREE, "web", "web-waits"],
  score: [...ROW, "free-0", "score-1", "score-2", "web", "web-runs"],
  pending: [...ROW, ...FREE, "big", "pending"],
  manager: ["api", "calls", "cm"],
  cloud: ["api", "calls", "ccm", "calls-cloud", "cloud"],
  copies: ["copy-0", "copy-1", "name-copy-0", "name-copy-1", "lease"],
};
const LIGHTS: Record<Picture, readonly string[]> = { filter: ["node-1", "node-2"], score: ["node-2"], pending: ["big"], manager: ["cm"], cloud: ["ccm"], copies: ["copy-0"] };
/** Nodes with no room, and the copy that waits. */
const DIMMED: Partial<Record<Picture, readonly string[]>> = { filter: ["node-0"], score: ["node-0"], pending: ["node-0", "node-1", "node-2"], copies: ["copy-1"] };
const ACTORS = [...new Set(Object.values(HOLDS).flat())];
const STATUS = (p: Picture, id: string): PodStatus => (!HOLDS[p].includes(id) ? "absent" : p === "score" ? "ready" : "pending");

function view(s: ChoiceState): Record<string, ActorView> {
  const p = s.picture;
  const o = (id: string) => (!HOLDS[p].includes(id) ? 0 : DIMMED[p]?.includes(id) ? DIM_OPACITY : 1);
  return Object.fromEntries(
    ACTORS.map((id) => [id, { o: o(id), lit: LIGHTS[p].includes(id), ...(id === "web" ? { at: p === "filter" ? AWAY : { x: 0, y: 0, z: 0 } } : {}) }]),
  );
}

function render(actors: Map<string, SVGGElement>, s: ChoiceState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    if (a.at) place(el, a.at);
    lit(el, !!a.lit);
    if (id === "web" || id === "big") podStatus(el, STATUS(s.picture, id));
  }
}

export const scene: SceneScript<ChoiceState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<ChoiceState>({ view }) };
