import { app, caption, door, floor, glyph, link, lit, pod, POD_SIZE, podStatus, resource, solid, stamp, type PodStatus } from "../../../engine/builders";
import { rightOf, seen, type Box, type Offset } from "../../../engine/layout";
import { disc, slotsGlyph } from "../../../engine/outlines";
import { place, setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 2.4 scene: the API server in the middle, as in lesson 2.1, with etcd behind it. One Pod is written down there, gets
 * a node and goes to run on it, and every arrow ends at the API server. A dashed line is an open watch.
 */
export interface WatchState {
  picture: "door" | "watch" | "created" | "placed" | "running" | "broken" | "whole";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  front: { picture: "door" },
  watch: { picture: "watch" },
  create: { picture: "created" },
  schedule: { picture: "placed" },
  start: { picture: "running" },
  resume: { picture: "broken" },
  recap: { picture: "whole" },
} satisfies Record<string, WatchState>;

type Picture = WatchState["picture"];
const WRITES: Record<Picture, number> = { door: 0, watch: 0, created: 1, placed: 2, running: 3, broken: 3, whole: 3 };
/** The fact: how many parts have written to the Pod so far (you, the scheduler, the kubelet). */
export const facts = (s: WatchState) => [{ id: "writes", value: WRITES[s.picture] }];

/* ---------------------------------------------------------------- layout (grid tiles) */

const API = seen(-1.2, -0.2, { w: 2.1, d: 1.9, h: 1.5 });
const ETCD = seen(-6.2, -3, { w: 1.6, d: 1.6, h: 1 });
const KUBECTL = seen(-6.6, 2, { w: 1.5, d: 1.5, h: 0.8 });
const SCHED = seen(6.6, -3.2, { w: 1.6, d: 1.6, h: 0.6 });
const NODE = seen(7, 2.4, { w: 3.5, d: 3.5, h: 0.3 });
const KUBELET: Box = { x: NODE.x + 0.35, y: NODE.y + 1.8, z: NODE.h, w: 1.3, d: 1.3, h: 0.75 };
/** Where the Pod runs, and where its record stands before that: on the API server, like lesson 2.2's Deployment. */
const RUNS: Box = { x: NODE.x + 1.9, y: NODE.y + 0.55, z: NODE.h, ...POD_SIZE };
const RECORD = { x: API.x + (API.w - POD_SIZE.w) / 2 - RUNS.x, y: API.y + (API.d - POD_SIZE.d) / 2 - RUNS.y, z: API.h - RUNS.z };

/** A point on the floor as it looks: `across` and `down` from the centre. */
const point = (across: number, down: number): Pt3 => {
  const { x, y } = seen(across, down, { w: 0, d: 0, h: 0 });
  return [x, y, 0];
};

const LABEL_KEYS = ["api", "etcd", "kubectl", "scheduler", "kubelet", "node", "pod", "noNode", "onNode", "running", "version", "watch", "broken"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });

  actors.set("etcd", solid(root, {
    kind: "control-plane", cls: "etcd", at: ETCD, h: ETCD.h, shape: { ring: disc(ETCD.w), w: ETCD.w, d: ETCD.d }, bands: [0.34, 0.68], icon: "etcd", iconFrac: 0.6,
    sticker: { title: label("etcd"), offset: [-30, -50] },
  }));
  const sched = resource(root, { kind: "control-plane", at: SCHED, size: SCHED, sticker: { title: label("scheduler"), offset: [-14, -56], anchor: [SCHED.x + 0.12, SCHED.y + 0.12, SCHED.h] } });
  glyph(sched, slotsGlyph(SCHED.w * 0.6), { x: SCHED.x + SCHED.w * 0.2, y: SCHED.y + SCHED.d * 0.2, z: SCHED.h });
  actors.set("scheduler", sched);

  actors.set("stores", link(root, point(-3, -1), point(-4.7, -2), { style: "call", cls: "link" }));
  actors.set("asks", link(root, point(-5, 1.3), point(-3.1, 0.5), { style: "call", cls: "link" }));
  actors.set("watch-scheduler", link(root, point(0.6, -1), point(5.1, -2.7), { style: "selector", cls: "link" }));
  actors.set("watch-kubelet", link(root, point(0.7, 0.5), point(4.9, 1.7), { style: "selector", cls: "link" }));
  actors.set("writes-scheduler", link(root, point(5.1, -2.7), point(0.75, -1.05), { style: "call", cls: "link" }));
  actors.set("writes-kubelet", link(root, point(4.9, 1.7), point(0.85, 0.55), { style: "call", cls: "link" }));

  const api = resource(root, { kind: "control-plane", at: API, size: API, icon: "api", sticker: { title: label("api"), offset: [2, 84], anchor: [API.x + API.w * 0.7, API.y + API.d, 0.2] } });
  door(api, { at: API, d: API.d, x: API.w * 0.33, w: API.w * 0.36, h: API.h * 0.66 });
  actors.set("api", api);
  actors.set("kubectl", app(root, { at: KUBECTL, size: KUBECTL, sticker: { title: label("kubectl"), offset: [-26, 60], anchor: [KUBECTL.x + 0.4, KUBECTL.y + KUBECTL.d, 0.4] } }));
  actors.set("node", resource(root, { kind: "node", at: NODE, size: NODE, icon: { id: "node", at: { x: 2.4, y: 2.4 }, size: 0.8 }, sticker: { title: label("node"), offset: [30, 50], anchor: [NODE.x + NODE.w, NODE.y + 1.4, NODE.h] } }));
  actors.set("kubelet", resource(root, { kind: "node", at: KUBELET, size: KUBELET, icon: "kubelet", sticker: { title: label("kubelet"), offset: [-6, 84], anchor: [KUBELET.x + 0.6, KUBELET.y + KUBELET.d, KUBELET.z + 0.2] } }));
  actors.set("pod", pod(root, { kind: "pod", at: RUNS, id: "0" }));

  const there: Pt3 = [RUNS.x + RECORD.x + 0.12, RUNS.y + RECORD.y + 0.12, API.h + POD_SIZE.h];
  const names: [string, LabelKey, Pt3, Offset][] = [
    ["says-none", "noNode", there, [-10, -56]],
    ["says-node", "onNode", there, [-10, -56]],
    ["says-running", "running", rightOf(RUNS), [40, -50]],
    ["says-version", "version", rightOf(RUNS), [40, -50]],
  ];
  for (const [id, sub, anchor, offset] of names) actors.set(id, caption(root, { title: label("pod"), sub: [label(sub)], anchor, offset }));
  actors.set("name-watch", caption(root, { title: label("watch"), anchor: point(2.4, -1.7), offset: [-20, -60] }));
  actors.set("broken", stamp(root, { at: point(2.2, 1.35), text: label("broken") }));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const PARTS = ["api", "scheduler", "node", "kubelet"];
const HOLDS: Record<Picture, readonly string[]> = {
  door: ["kubectl", "asks", "api", "stores", "etcd"],
  watch: [...PARTS, "watch-scheduler", "watch-kubelet", "name-watch"],
  created: [...PARTS, "kubectl", "asks", "watch-scheduler", "watch-kubelet", "pod", "says-none"],
  placed: [...PARTS, "writes-scheduler", "watch-kubelet", "pod", "says-node"],
  running: [...PARTS, "watch-scheduler", "writes-kubelet", "pod", "says-running"],
  broken: [...PARTS, "watch-scheduler", "pod", "says-version", "broken"],
  whole: [...PARTS, "etcd", "stores", "watch-scheduler", "watch-kubelet", "pod"],
};
const LIGHTS: Record<Picture, readonly string[]> = { door: ["api"], watch: ["api"], created: ["scheduler"], placed: ["kubelet"], running: ["pod"], broken: ["kubelet"], whole: ["api"] };
const ACTORS = [...new Set(Object.values(HOLDS).flat())];
const STATUS: Record<Picture, PodStatus> = { door: "absent", watch: "absent", created: "pending", placed: "pending", running: "ready", broken: "ready", whole: "ready" };
/** The Pod stands on the API server until its node runs it. */
const recorded = (p: Picture) => ["door", "watch", "created", "placed"].includes(p);

function view(s: WatchState): Record<string, ActorView> {
  const p = s.picture;
  return Object.fromEntries(
    ACTORS.map((id) => [id, { o: HOLDS[p].includes(id) ? 1 : 0, lit: LIGHTS[p].includes(id), ...(id === "pod" ? { at: recorded(p) ? RECORD : { x: 0, y: 0, z: 0 } } : {}) }]),
  );
}

function render(actors: Map<string, SVGGElement>, s: WatchState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    if (a.at) place(el, a.at);
    lit(el, !!a.lit);
    if (id === "pod") podStatus(el, STATUS[s.picture]);
  }
}

export const scene: SceneScript<WatchState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<WatchState>({ view }) };
