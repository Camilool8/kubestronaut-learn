import { app, caption, floor, link, lit, pod, podStatus, region, resource, solid, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { svgEl, type IconId } from "../../../engine/shapes";
import { note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 11.2 scene: tasks wait in a queue, a lane on the floor, and the Pods of the Deployment worker stand next to it. KEDA counts the tasks, starts the
 * first Pod, and an HPA does the rest, up to three here. With an empty queue, no Pod is left.
 */
export interface QueueState {
  picture: "idle" | "count" | "keda" | "wake" | "many" | "sleep" | "rest";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  idle: { picture: "idle" },
  count: { picture: "count" },
  keda: { picture: "keda" },
  wake: { picture: "wake" },
  many: { picture: "many" },
  sleep: { picture: "sleep" },
  recap: { picture: "rest" },
} satisfies Record<string, QueueState>;

type Picture = QueueState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  idle: ["queue", "worker", "pod-1", "name-empty", "name-work-1", "name-waits"],
  count: ["queue", "tasks-few", "worker", "no-pod", "name-3", "name-work-0", "stamp-none"],
  keda: ["queue", "tasks-few", "keda", "sheet", "reads", "watches", "worker", "name-3", "name-keda", "name-so", "name-work"],
  wake: ["queue", "tasks-few", "keda", "watches", "wakes", "worker", "pod-1", "name-3", "name-keda", "name-work-1", "name-starts"],
  many: ["queue", "tasks-all", "keda", "hpa", "tells", "sets", "worker", "pod-1", "pod-2", "pod-3", "name-25", "name-keda", "name-hpa", "name-work-5"],
  sleep: ["queue", "keda", "watches", "wakes", "worker", "no-pod", "name-empty", "name-keda", "name-work-0", "stamp-minute"],
  rest: ["queue", "keda", "watches", "wakes", "worker", "no-pod", "name-empty", "name-keda", "name-work-0"],
};
const LIGHTS: Record<Picture, string> = { idle: "pod-1", count: "queue", keda: "sheet", wake: "keda", many: "hpa", sleep: "no-pod", rest: "keda" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const PAPER = note(0.85);
const BLOCK = { w: 1.6, d: 1.6, h: 0.6 };
const [KEDA, MIDDLE, WORKER] = [-5, 0, 5].map((x) => seen(x, -3.1, BLOCK)) as [Box, Box, Box];
const SHEET = seen(0, -3.1, { w: PAPER.w * 1.8, d: PAPER.d * 1.8, h: 0.12 });
/** The queue is a lane, and the Pods stand in a line beside it. The front place is the one that is served first. */
const QUEUE = seen(-3.6, 3.1, { w: 5.6, d: 1.5, h: 0 });
const task = (i: number): Box => ({ x: QUEUE.x + 0.25 + i * 1.05, y: QUEUE.y + 0.25, z: 0, w: PAPER.w, d: PAPER.d, h: 0.1 });
const LINE = seen(3.8, 2.9, { w: 3.2, d: 1.05, h: 0 });
const worker = (i: number): Box => ({ x: LINE.x + i * 1.15, y: LINE.y, z: 0, w: 0.9, d: 1, h: 0.9 });
/** The first Pod stands in the middle, and the others come at both sides. */
const SPOTS = [1, 0, 2].map(worker);

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["queue", "empty", "t3", "t5", "d1", "work", "w0", "w1", "w3", "waits", "keda", "so", "hpa", "starts", "minute", "none"] as const;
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
  const block = (id: string, b: Box, icon: IconId, kind: "controller" | "network" = "controller") => actors.set(id, resource(root, { kind, at: b, size: b, icon }));
  actors.set("queue", region(root, { at: QUEUE, size: QUEUE }));
  const tasks = (id: string, places: number[]) => {
    const g = svgEl(root, "g", { class: "tasks" });
    for (const b of places.map(task)) solid(g, { kind: "chip", cls: "chip", at: b, h: b.h, shape: PAPER, marks: PAPER.marks });
    actors.set(id, g);
  };
  tasks("tasks-few", [2, 3, 4]);
  tasks("tasks-all", [0, 1, 2, 3, 4]);
  const under = (id: string, sub: LabelKey) => text(id, "queue", [sub], below(QUEUE), [-30, 40]);
  under("name-empty", "empty");
  under("name-3", "t3");
  under("name-25", "t5");

  // The Deployment and its Pods.
  block("worker", WORKER, "deploy");
  text("name-work-0", "w0", [], above(WORKER), [20, -50]);
  text("name-work", "work", [], above(WORKER), [20, -50]);
  text("name-work-1", "w1", [], above(WORKER), [20, -50]);
  text("name-work-5", "w3", [], above(WORKER), [20, -50]);
  gone("no-pod", SPOTS[0]!);
  SPOTS.forEach((b, i) => make(String(i + 1), b));
  text("name-waits", "d1", ["waits"], below(SPOTS[0]!), [40, 60]);
  text("name-starts", "d1", ["starts"], below(SPOTS[0]!), [40, 60]);
  seal("stamp-none", "none", point(0.2, -0.8));
  seal("stamp-minute", "minute", point(0.2, -0.8));

  // KEDA counts the tasks. It wakes the first Pod itself, and an HPA does the rest.
  actors.set("keda", app(root, { at: KEDA, size: KEDA }));
  text("name-keda", "keda", [], above(KEDA), [-20, -50]);
  const big = note(0.85 * 1.8);
  actors.set("sheet", solid(root, { kind: "chip", cls: "chip", at: SHEET, h: SHEET.h, shape: big, marks: big.marks }));
  text("name-so", "so", [], below(SHEET), [30, 60]);
  call("reads", point(-1.5, -3.1), point(-3.2, -3.1));
  call("watches", point(-5, -1.3), point(-5, -0.2));
  call("wakes", point(-3.2, -3.1), point(3.1, -3.1));
  block("hpa", MIDDLE, "hpa");
  text("name-hpa", "hpa", [], above(MIDDLE), [0, -50]);
  call("tells", point(-3.2, -3.1), point(-1.8, -3.1));
  call("sets", point(1.8, -3.1), point(3.2, -3.1));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: QueueState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: QueueState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<QueueState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<QueueState>({ view }) };
