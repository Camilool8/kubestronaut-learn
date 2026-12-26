import { app, caption, card, floor, link, lit, pod, podStatus, region, resource, solid, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import type { IconId } from "../../../engine/shapes";
import { note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 19.1 scene: a shop that is kind to Kubernetes, then three pictures of AI work that is not, and one answer for each.
 */
export interface AiState {
  picture: "web" | "device" | "group" | "session" | "answers" | "kinds";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  web: { picture: "web" },
  device: { picture: "device" },
  group: { picture: "group" },
  session: { picture: "session" },
  answers: { picture: "answers" },
  kinds: { picture: "kinds" },
  recap: { picture: "answers" },
} satisfies Record<string, AiState>;

type Picture = AiState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  web: ["node", "ask-1", "ask-2", "ask-3", "pod-1", "pod-2", "pod-3", "q-1", "come", "name-shop", "name-qs"],
  device: ["node-1", "node-2", "gpu-1", "gpu-2", "pod-w", "to-1", "to-2", "stamp-which", "name-wants", "name-small", "name-big"],
  group: ["long-1", "long-2", "row-1", "row-2", "pod-8", "name-seven", "name-eight"],
  session: ["svc", "pod-a", "pod-b", "pod-c", "s-a", "s-b", "s-c", "wait", "name-svc", "name-line", "name-free"],
  answers: ["claim", "team", "pod-e", "pod-f", "pod-g", "pod-h", "picker", "name-dra", "name-grp", "name-rout"],
  kinds: ["team-2", "pod-i", "pod-j", "pod-k", "pod-l", "makes", "model", "uses", "pod-m", "name-train", "name-mod", "name-inf"],
};
const LIGHTS: Record<Picture, string> = { web: "", device: "pod-w", group: "pod-8", session: "svc", answers: "", kinds: "model" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const PAPER = note(1.6);
const at = (across: number, down: number, z = 0): Box => seen(across, down, { w: PAPER.w, d: PAPER.d, h: 0.1 }, z);
const LOW = 0.3;
const POD = { w: 1.1, d: 1.25, h: 1.05 };
const NODE = seen(1.4, 0.4, { w: 5.4, d: 5.4, h: LOW });
const ASKS = [-1.2, 1.4, 4].map((x) => seen(x, 0.4, { w: 1.4, d: 1.4, h: 0 }, LOW));
const NODES = [seen(-3.8, 2.2, { w: 3.2, d: 3.2, h: LOW }), seen(3.8, 2.2, { w: 3.2, d: 3.2, h: LOW })];
const CARDS = [seen(-3.8, 2.2, { w: 1, d: 1, h: 0.1 }, LOW), seen(3.8, 2.2, { w: 1, d: 1, h: 0.1 }, LOW)];
const WANTS = seen(0, -2.8, POD);
/** Two nodes with places in a row: four, and three. */
const MINI = { w: 0.85, d: 0.9, h: 0.8 };
const LONG = [seen(-3, -0.8, { w: 4.7, d: 1.35, h: 0.22 }), seen(3.4, -0.8, { w: 3.6, d: 1.35, h: 0.22 })];
const spot = (n: 0 | 1, i: number): Box => ({ x: LONG[n]!.x + 0.27 + i * 1.1, y: LONG[n]!.y + 0.22, z: 0.22, ...MINI });
const EIGHTH = seen(0.4, 3.4, MINI);
const SVC = seen(-4.6, 0, { w: 1.6, d: 1.6, h: 0.6 });
const LINES = ([[1.9, -1.9], [3.8, 0], [5.7, 1.9]] as const).map(([x, y]) => seen(x, y, POD));
const SLIP = note(0.9);
const TEAM = { w: 2.6, d: 2.6, h: 0 };
const four = (b: Box): Box[] => [0, 1, 2, 3].map((i) => ({ x: b.x + 0.3 + (i % 2) * 1.15, y: b.y + 0.25 + Math.floor(i / 2) * 1.15, z: 0, ...MINI }));
const PICKER = seen(4.8, 0, { w: 1.5, d: 1.5, h: 0.9 });

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["shop", "shopSub", "qs", "qsSub", "wants", "wantsSub", "small", "big", "which", "seven", "sevenSub", "eight", "eightSub", "svc", "svcSub", "line", "free", "dra", "draSub", "grp", "grpSub", "rout", "routSub", "train", "trainSub", "inf", "infSub", "mod"] as const;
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
  const paper = (id: string, b: Box) => actors.set(id, solid(root, { kind: "chip", cls: "chip", at: b, h: b.h, shape: PAPER, marks: PAPER.marks }));
  /** What a Pod asks for: the ground it stands on. */
  const request = (id: string, b: Box) => actors.set(id, region(root, { at: b, size: b, fill: true }));
  const seal = (id: string, text: LabelKey, at: Pt3) => actors.set(id, stamp(root, { at, text: label(text) }));
  const block = (id: string, b: Box, icon: IconId, kind: "controller" | "network" | "config" = "controller") => actors.set(id, resource(root, { kind, at: b, size: b, icon }));
  const tool = (id: string, b: Box) => actors.set(id, app(root, { at: b, size: b }));
  const plate = (id: string, b: Box) => actors.set(id, resource(root, { kind: "node", at: b, size: b }));
  /** A graphics card: a chip card, as in lesson 9.7. */
  const gpu = (id: string, b: Box) => actors.set(id, card(root, { sign: "cpu", at: b }));
  /** The files of a model: three sheets in a pile. */
  const pile = (id: string, b: Box, sheet: ReturnType<typeof note>) => {
    const first = solid(root, { kind: "chip", cls: "chip", at: b, h: 0.12, shape: sheet, marks: [] });
    [1, 2].forEach((i) => solid(first, { kind: "chip", cls: "chip", at: { x: b.x, y: b.y, z: b.z + i * 0.22 }, h: 0.12, shape: sheet, marks: i === 2 ? sheet.marks : [] }));
    actors.set(id, first);
  };
  // A shop: numbers, and questions that are all alike.
  plate("node", NODE);
  ASKS.forEach((b, i) => request(`ask-${i + 1}`, b));
  [-1.2, 1.4, 4].forEach((x, i) => make(String(i + 1), seen(x, 0.4, POD, LOW)));
  paper("q-1", at(-5.6, 0.4));
  call("come", point(-4.2, 0.4), point(-2.9, 0.4));
  text("name-shop", "shop", ["shopSub"], above(seen(1.4, 0.4, POD, LOW)), [10, -80]);
  text("name-qs", "qs", ["qsSub"], below(at(-5.6, 0.4)), [-10, 50]);

  // One number, and two cards that differ.
  NODES.forEach((b, i) => plate(`node-${i + 1}`, b));
  CARDS.forEach((b, i) => gpu(`gpu-${i + 1}`, b));
  make("w", WANTS);
  call("to-1", point(-1, -2), point(-3, 0.8));
  call("to-2", point(1, -2), point(3, 0.8));
  seal("stamp-which", "which", point(0, 1.4));
  text("name-wants", "wants", ["wantsSub"], above(WANTS), [10, -40]);
  text("name-small", "small", [], below(NODES[0]!), [-20, 40]);
  text("name-big", "big", [], below(NODES[1]!), [-10, 40]);

  // Seven of eight.
  LONG.forEach((b, i) => plate(`long-${i + 1}`, b));
  const row = (id: string, n: 0 | 1, count: number) => {
    const first = pod(root, { kind: "pod", at: spot(n, 0), size: spot(n, 0) });
    for (let i = 1; i < count; i++) pod(first, { kind: "pod", at: spot(n, i), size: spot(n, i) });
    actors.set(id, first);
  };
  row("row-1", 0, 4);
  row("row-2", 1, 3);
  make("8", EIGHTH);
  text("name-seven", "seven", ["sevenSub"], above(spot(0, 0)), [20, -60]);
  text("name-eight", "eight", ["eightSub"], below(EIGHTH), [-20, 40]);

  // Long questions, and a Service that does not look.
  block("svc", SVC, "svc", "network");
  LINES.forEach((b, i) => make("abc"[i]!, b));
  call("s-a", point(-3.1, -0.6), point(0.8, -1.5));
  call("s-b", point(-2.8, 0), point(2.6, 0.3));
  call("s-c", point(-3.1, 0.6), point(4.4, 2.3));
  const slip = (parent: SVGGElement, x: number) => solid(parent, { kind: "chip", cls: "chip", at: seen(x, -3.1, { w: SLIP.w, d: SLIP.d, h: 0.1 }), h: 0.1, shape: SLIP, marks: SLIP.marks });
  const first = slip(root, -2.1);
  [-0.8, 0.5].forEach((x) => slip(first, x));
  actors.set("wait", first);
  text("name-svc", "svc", ["svcSub"], below(SVC), [-10, 50]);
  text("name-line", "line", [], point(-0.8, -3.4, 0.1), [-20, -40]);
  text("name-free", "free", [], below(LINES[2]!), [-20, 34]);

  // The three answers.
  paper("claim", at(-4.8, 0));
  actors.set("team", region(root, { at: seen(0, 0, TEAM), size: TEAM }));
  four(seen(0, 0, TEAM)).forEach((b, i) => make("efgh"[i]!, b));
  tool("picker", PICKER);
  text("name-dra", "dra", ["draSub"], above(at(-4.8, 0)), [-10, -60]);
  text("name-grp", "grp", ["grpSub"], below(seen(0, 0, TEAM)), [-20, 50]);
  text("name-rout", "rout", ["routSub"], above(PICKER), [10, -60]);

  // Training makes a model, and inference uses it.
  actors.set("team-2", region(root, { at: seen(-4.4, 0, TEAM), size: TEAM }));
  four(seen(-4.4, 0, TEAM)).forEach((b, i) => make("ijkl"[i]!, b));
  pile("model", at(0.6, 0), PAPER);
  make("m", seen(5, 0, POD));
  call("makes", point(-1.8, 0), point(-0.8, 0));
  call("uses", point(2.2, 0), point(3.6, 0));
  text("name-train", "train", ["trainSub"], below(seen(-4.4, 0, TEAM)), [-30, 50]);
  text("name-mod", "mod", [], below(at(0.6, 0)), [-10, 70]);
  text("name-inf", "inf", ["infSub"], above(seen(5, 0, POD)), [10, -70]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: AiState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: AiState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, id === "pod-8" ? "starting" : "ready");
  }
}

export const scene: SceneScript<AiState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<AiState>({ view }) };
