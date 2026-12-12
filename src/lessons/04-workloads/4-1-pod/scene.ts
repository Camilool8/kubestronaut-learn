import { fillList, floor, link, listSticker, padLines, pod, podStatus, resource, type PodStatus } from "../../../engine/builders";
import { DIM_OPACITY, TERMINATING_OPACITY } from "../../../engine/motion";
import { place, setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { storyboard, type Row } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 4.1 scene: one Pod, `web`, seen from the inside. The Pod is a slab its containers stand on. It is accepted
 * (Pending, beside the node), bound to the node and Running, gains an `emptyDir` volume and a second container, has
 * one container restart in place, and is deleted for good.
 */
export interface PodLessonState {
  /** The node plate is on screen. */
  node: boolean;
  /** `new`: drawn, not yet accepted (no status). `gone`: deleted. */
  pod: "new" | "pending" | "starting" | "ready" | "terminating" | "gone";
  /** The Pod is bound to the node and stands on it. */
  placed: boolean;
  /** The sticker lists the conditions. */
  conditions: boolean;
  /** The `emptyDir` volume `pages` exists. */
  vol: boolean;
  /** The container `writer` exists. */
  writer: boolean;
  /** How many containers mount the volume on screen: `nginx` first, then `writer`. */
  mounts: 0 | 1 | 2;
  /** The `nginx` process: `down` between its exit and its restart. */
  nginx: "up" | "down";
  restarts: number;
}

const start: PodLessonState = { node: false, pod: "new", placed: false, conditions: false, vol: false, writer: false, mounts: 0, nginx: "up", restarts: 0 };
const pending: PodLessonState = { ...start, node: true, pod: "pending" };
const running: PodLessonState = { ...pending, pod: "ready", placed: true };
const conditions: PodLessonState = { ...running, conditions: true };
const volume: PodLessonState = { ...conditions, vol: true, mounts: 1 };
const second: PodLessonState = { ...volume, writer: true, mounts: 2 };
const restart: PodLessonState = { ...second, restarts: 1 };
const gone: PodLessonState = { ...restart, pod: "gone" };

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  "one-container": start,
  pending,
  running,
  conditions,
  volume,
  "second-container": second,
  restart,
  gone,
  recap: { ...gone },
} satisfies Record<string, PodLessonState>;

/** Containers running: none before the Pod runs or after it is deleted; a container that exited does not count. */
export const countContainers = (s: PodLessonState) =>
  s.pod === "ready" || s.pod === "terminating" ? (s.nginx === "up" ? 1 : 0) + (s.writer ? 1 : 0) : 0;

/* ---------------------------------------------------------------- layout (grid tiles) */

const NODE = { x: 5.4, y: 0.6, z: 0, w: 6.2, d: 5, h: 0.3 };
/** The Pod where `build` draws it: beside the node. */
const POD = { x: 0.2, y: 1.4, z: 0, w: 4, d: 3.4, h: 0.5 };
/** Where the Pod rests once it is bound: on the node plate (an offset from where it is drawn). */
const ON_NODE = { x: 6.3, y: 0, z: NODE.h };
const TOP = POD.z + POD.h;
const NGINX = { x: POD.x + 0.4, y: POD.y + 0.4, z: TOP, w: 1.2, d: 1.2, h: 1 };
const WRITER = { x: POD.x + 2.4, y: POD.y + 0.4, z: TOP, w: 1.2, d: 1.2, h: 1 };
const VOL = { x: POD.x + 0.6, y: POD.y + 2.35, z: TOP, w: 2.4, d: 0.8, h: 0.3 };
/** A mount lies on the Pod's top, from the volume's back edge to the foot of the container. */
const mount = (c: typeof NGINX): [Pt3, Pt3] => {
  const x = Math.min(c.x + c.w / 2, VOL.x + VOL.w - 0.3);
  return [[x, VOL.y, TOP], [x, c.y + c.d, TOP]];
};

/** The Pod and everything that stands on it: they move, fade and leave together. */
const INSIDE = ["c-nginx", "c-writer", "vol", "mount-nginx", "mount-writer"] as const;
const LABEL_KEYS = ["pod", "phasePending", "phaseRunning", "ip", "conditions", "cond1", "cond2", "cond3", "cond4", "cond5", "cNginx", "cWriter", "vol", "node", "nodeBand"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];
const CONDITIONS: readonly LabelKey[] = ["conditions", "cond1", "cond2", "cond3", "cond4", "cond5"];
const LINES = 2 + CONDITIONS.length;

/** The Pod sticker's lines: its phase, its address once it runs, then the conditions. */
function podLines(s: PodLessonState, L: (k: LabelKey) => string): string[] {
  if (s.pod === "new") return [];
  if (s.pod === "pending") return [L("phasePending")];
  return [L("phaseRunning"), L("ip"), ...(s.conditions ? CONDITIONS.map(L) : [])];
}

/* ---------------------------------------------------------------- build, view, render */

/** The labels `build` was given: `view` reports the Pod sticker's lines from them. */
let text: Record<string, string> = {};
const label = (k: LabelKey) => text[k] ?? "";

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  text = labels;
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });

  const nodeSticker = { title: label("node"), sub: [label("nodeBand")], offset: [40, -52] as [number, number], anchor: [NODE.x + NODE.w, NODE.y + 0.5, NODE.h] as Pt3 };
  actors.set("node", resource(root, { kind: "node", at: NODE, size: NODE, icon: { id: "node", at: { x: 0.25, y: 0.25 }, size: 0.8 }, sticker: nodeSticker }));

  const p = pod(root, { kind: "pod", cls: "pod pod--web", at: POD, size: POD, icon: { at: { x: 3.15, y: 2.55 }, size: 0.7 } });
  listSticker(p, { anchor: [POD.x, POD.y + POD.d - 0.3, TOP], offset: [-44, 30], title: label("pod"), lines: LINES, widest: label("cond2"), cls: "sticker--pod" });
  actors.set("pod", p);

  actors.set("mount-nginx", link(root, ...mount(NGINX), { style: "mount", cls: "link link--nginx" }));
  actors.set("mount-writer", link(root, ...mount(WRITER), { style: "mount", cls: "link link--writer" }));
  actors.set("c-nginx", resource(root, { kind: "container", cls: "container container--nginx", at: NGINX, size: NGINX, sticker: { title: label("cNginx"), offset: [-18, -48] } }));
  actors.set("c-writer", resource(root, { kind: "container", cls: "container container--writer", at: WRITER, size: WRITER, sticker: { title: label("cWriter"), offset: [26, -48] } }));
  const volSticker = { title: label("vol"), offset: [10, 84] as [number, number], anchor: [VOL.x + VOL.w - 0.3, VOL.y + VOL.d, VOL.z + VOL.h] as Pt3 };
  actors.set("vol", resource(root, { kind: "storage", cls: "volume", at: VOL, size: VOL, icon: "vol", sticker: volSticker }));
  return actors;
}

function view(s: PodLessonState): Record<string, ActorView> {
  const at = s.placed ? ON_NODE : { x: 0, y: 0, z: 0 };
  /** The Pod's own opacity: what stands on it is never more visible than the Pod. */
  const body = s.pod === "gone" ? 0 : s.pod === "terminating" ? TERMINATING_OPACITY : 1;
  const inside = (on: boolean, o = 1): ActorView => ({ o: on ? Math.min(o, body) : 0, at });
  return {
    node: { o: s.node ? 1 : 0 },
    pod: { o: body, at, sub: padLines(podLines(s, label), LINES) },
    "mount-nginx": inside(s.mounts >= 1),
    "mount-writer": inside(s.mounts >= 2),
    "c-nginx": inside(true, s.nginx === "down" ? DIM_OPACITY : 1),
    "c-writer": inside(s.writer),
    vol: inside(s.vol),
  };
}

const STATUS: Record<PodLessonState["pod"], PodStatus> = { new: "absent", pending: "pending", starting: "starting", ready: "ready", terminating: "terminating", gone: "terminating" };

function render(actors: Map<string, SVGGElement>, s: PodLessonState): void {
  const v = view(s);
  for (const [id, a] of Object.entries(v)) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    if (a.at) place(el, a.at);
  }
  const p = actors.get("pod");
  if (!p) return;
  podStatus(p, STATUS[s.pod]);
  const list = p.querySelector(".sticker--pod");
  if (list) fillList(list, v.pod?.sub ?? []);
}

/* ---------------------------------------------------------------- moves */

const all = (action: "terminate" | "remove", set: Partial<PodLessonState>): Row<PodLessonState> => [
  { actor: "pod", action, set },
  ...INSIDE.map((actor) => ({ actor, action })),
];
const ride = { action: "move" as const, to: ON_NODE, arc: 0.5 };

const { plan, reduce } = storyboard<PodLessonState>({
  states: STATES,
  view,
  moves: {
    // The node appears, and the Pod is accepted: Pending.
    "one-container>pending": [[{ actor: "node", action: "show", set: { node: true } }, { actor: "pod", action: "pulse", set: { pod: "pending" } }]],
    // Bound once: the Pod travels onto the node with what stands on it, then its light turns green.
    "pending>running": [
      [{ actor: "pod", ...ride, set: { placed: true, pod: "starting" } }, ...INSIDE.map((actor) => ({ actor, ...ride }))],
      { actor: "pod", action: "ready", set: { pod: "ready" } },
    ],
    "running>conditions": [{ actor: "pod", action: "pulse", set: { conditions: true } }],
    "conditions>volume": [
      { actor: "vol", action: "enter", set: { vol: true } },
      { actor: "mount-nginx", action: "show", set: { mounts: 1 } },
    ],
    "volume>second-container": [
      { actor: "c-writer", action: "enter", set: { writer: true } },
      { actor: "mount-writer", action: "show", set: { mounts: 2 } },
    ],
    // The nginx process exits and the kubelet restarts it in the same Pod: nothing else changes.
    "second-container>restart": [
      { actor: "c-nginx", action: "shake" },
      { actor: "c-nginx", action: "dim", set: { nginx: "down" } },
      { actor: "c-nginx", action: "undim", set: { nginx: "up", restarts: 1 } },
    ],
    "restart>gone": [all("terminate", { pod: "terminating" }), all("remove", { pod: "gone" })],
    "gone>recap": [{ actor: "node", action: "pulse" }],
  },
});

/** The facts strip: containers running (two at most in this Pod) and container restarts. */
export const facts = (s: PodLessonState) => [
  { id: "containers", value: countContainers(s), max: 2 },
  { id: "restarts", value: s.restarts },
];

export const scene: SceneScript<PodLessonState> = { labelKeys: LABEL_KEYS, build, render, view, plan, reduce };
