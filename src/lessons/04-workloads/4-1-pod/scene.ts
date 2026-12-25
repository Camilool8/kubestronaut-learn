import { container, fillList, floor, link, listSticker, lit, padLines, pod, podStatus, resource, rim, type PodStatus } from "../../../engine/builders";
import { leftOf, rightOf, seen, frontOf, type Box } from "../../../engine/layout";
import { DIM_OPACITY } from "../../../engine/motion";
import { place, setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 4.1 scene: one Pod, `web`, seen from the inside. The Pod is a tray its containers stand in. It waits above the
 * node while it is Pending, settles onto it once and runs there; it gains an `emptyDir` volume and a second container,
 * has one container restart in place, and is deleted for good.
 */
export interface PodLessonState {
  node: boolean;
  /** `new`: drawn, not yet accepted (no status). `gone`: deleted. */
  pod: "new" | "pending" | "ready" | "gone";
  /** The sticker lists the conditions. */
  conditions: boolean;
  volume: boolean;
  writer: boolean;
  /** The `nginx` process: `down` between its exit and its restart. */
  nginx: "up" | "down";
  restarts: number;
  /** What the step is about. */
  about: "none" | "pod" | "volume" | "writer" | "nginx";
}

const start: PodLessonState = { node: false, pod: "new", conditions: false, volume: false, writer: false, nginx: "up", restarts: 0, about: "none" };
const pending: PodLessonState = { ...start, node: true, pod: "pending" };
const running: PodLessonState = { ...pending, pod: "ready" };
const conditions: PodLessonState = { ...running, conditions: true, about: "pod" };
const volume: PodLessonState = { ...running, volume: true, about: "volume" };
const second: PodLessonState = { ...volume, writer: true, about: "writer" };
const restart: PodLessonState = { ...second, restarts: 1, about: "nginx" };
const gone: PodLessonState = { ...restart, pod: "gone", about: "none" };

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
  recap: { ...restart, about: "none" },
} satisfies Record<string, PodLessonState>;

/** Containers running: none before the Pod runs or after it is deleted; a container that exited does not count. */
const countContainers = (s: PodLessonState) => (s.pod === "ready" ? (s.nginx === "up" ? 1 : 0) + (s.writer ? 1 : 0) : 0);

/** The facts strip: containers running and container restarts. The count belongs to the Pod and goes with it. */
export const facts = (s: PodLessonState) => [
  { id: "containers", value: countContainers(s) },
  { id: "restarts", value: s.pod === "gone" ? 0 : s.restarts },
];

/* ---------------------------------------------------------------- layout (grid tiles) */

const NODE = seen(0, 1.2, { w: 6.4, d: 6.4, h: 0.3 });
/** The Pod where it runs: on the node. */
const POD = seen(0, 1.2, { w: 4.6, d: 4.6, h: 0.45 }, NODE.h);
/** How far above the node it waits until it is bound. */
const WAITING = { x: 0, y: 0, z: 2.7 };
const TOP = POD.z + POD.h;
const CONTAINER = { w: 1.35, d: 1.35, h: 1.15 };
const NGINX = seen(-1.8, 0.3, CONTAINER, TOP);
const WRITER = seen(1.8, 0.3, CONTAINER, TOP);
const VOLUME = seen(0, 3.1, { w: 1.5, d: 1.5, h: 0.4 }, TOP);
/** A mount lies on the Pod's top, from the volume to the foot of the container. */
const mount = (c: Box, side: "left" | "right"): [Pt3, Pt3] =>
  side === "left"
    ? [[VOLUME.x + 0.3, VOLUME.y + VOLUME.d / 2, TOP], [c.x + c.w - 0.1, c.y + c.d - 0.1, TOP]]
    : [[VOLUME.x + VOLUME.w / 2, VOLUME.y + 0.3, TOP], [c.x + c.w - 0.1, c.y + c.d - 0.1, TOP]];

const LABEL_KEYS = ["pod", "phasePending", "phaseRunning", "ip", "cond1", "cond2", "cond3", "cond4", "cond5", "cNginx", "cWriter", "vol", "node"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];
const CONDITIONS: readonly LabelKey[] = ["cond1", "cond2", "cond3", "cond4", "cond5"];
const LINES = CONDITIONS.length;

/** The Pod sticker's lines: its phase and, once it runs, its address; on the step about them, its conditions. */
function podLines(s: PodLessonState, L: (k: LabelKey) => string): string[] {
  if (s.pod === "new") return [];
  if (s.pod === "pending") return [L("phasePending")];
  return s.conditions ? CONDITIONS.map(L) : [L("phaseRunning"), L("ip")];
}

/* ---------------------------------------------------------------- build, view, render */

/** The labels `build` was given: `view` reports the Pod sticker's lines from them. */
let text: Record<string, string> = {};
const label = (k: LabelKey) => text[k] ?? "";

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  text = labels;
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });

  actors.set("node", resource(root, { kind: "node", at: NODE, size: NODE, icon: { id: "node", at: { x: 5.6, y: 5.6 }, size: 0.7 }, sticker: { title: label("node"), offset: [34, 40], anchor: [NODE.x + NODE.w, NODE.y + 1.6, NODE.h] } }));

  const p = pod(root, { kind: "pod", cls: "pod pod--web", at: POD, size: POD, icon: { at: { x: 0.3, y: 0.3 }, size: 0.62 } });
  rim(p, POD);
  listSticker(p, { anchor: leftOf(POD), offset: [-60, -46], title: label("pod"), lines: LINES, widest: label("cond2"), cls: "sticker--pod" });
  actors.set("pod", p);

  actors.set("mount-nginx", link(root, ...mount(NGINX, "left"), { style: "mount", cls: "link link--nginx" }));
  actors.set("mount-writer", link(root, ...mount(WRITER, "right"), { style: "mount", cls: "link link--writer" }));
  actors.set("nginx", container(root, { at: NGINX, size: NGINX, cls: "container container--nginx", sticker: { title: label("cNginx"), offset: [-40, -56], anchor: [NGINX.x + 0.02, NGINX.y + 0.02, TOP + NGINX.h] } }));
  actors.set("writer", container(root, { at: WRITER, size: WRITER, cls: "container container--writer", sticker: { title: label("cWriter"), offset: [44, -44], anchor: rightOf(WRITER) } }));
  actors.set("volume", resource(root, { kind: "storage", cls: "volume", at: VOLUME, size: VOLUME, icon: "vol", sticker: { title: label("vol"), offset: [-120, 76], anchor: frontOf(VOLUME) } }));
  return actors;
}

function view(s: PodLessonState): Record<string, ActorView> {
  const at = s.pod === "new" || s.pod === "pending" ? WAITING : { x: 0, y: 0, z: 0 };
  /** What stands in the Pod goes where it goes, and is gone when it is. */
  const inside = (on: boolean, about: PodLessonState["about"], o = 1): ActorView => ({ o: on && s.pod !== "gone" ? o : 0, at, lit: s.about === about });
  return {
    node: { o: s.node ? 1 : 0 },
    pod: { ...inside(true, "pod"), sub: padLines(podLines(s, label), LINES) },
    "mount-nginx": inside(s.volume, "volume"),
    "mount-writer": inside(s.writer, "writer"),
    nginx: inside(true, "nginx", s.nginx === "down" ? DIM_OPACITY : 1),
    writer: inside(s.writer, "writer"),
    volume: inside(s.volume, "volume"),
  };
}

const STATUS: Record<PodLessonState["pod"], PodStatus> = { new: "absent", pending: "pending", ready: "ready", gone: "ready" };

function render(actors: Map<string, SVGGElement>, s: PodLessonState): void {
  const v = view(s);
  for (const [id, a] of Object.entries(v)) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    if (a.at) place(el, a.at);
    lit(el, !!a.lit);
  }
  const p = actors.get("pod");
  if (!p) return;
  podStatus(p, STATUS[s.pod]);
  const list = p.querySelector(".sticker--pod");
  if (list) fillList(list, v.pod?.sub ?? []);
}

const { plan, ...rest } = pictures<PodLessonState>({
  view,
  // The nginx process exits and the kubelet starts it again, in the same Pod: the one move that takes two beats.
  told: (from, to) =>
    from.restarts === 0 && to.restarts === 1 && from.pod === "ready" && from.writer && to.about === "nginx"
      ? [
          { actor: "nginx", action: "dim", set: { nginx: "down", about: "nginx" } },
          { actor: "nginx", action: "undim", set: { nginx: "up", restarts: 1 } },
        ]
      : null,
});

export const scene: SceneScript<PodLessonState> = { labelKeys: LABEL_KEYS, build, render, view, plan, ...rest };
