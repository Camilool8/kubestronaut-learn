import { container, fillList, flow, floor, link, listSticker, lit, padLines, pod, podStatus, POD_OPACITY, resource, rim, type PodStatus } from "../../../engine/builders";
import { CENTRE, leftOf, rightOf, seen } from "../../../engine/layout";
import { DIM_OPACITY } from "../../../engine/motion";
import { setOpacity, type ActorView, type SceneEffects, type SceneScript } from "../../../engine/scene";
import { svgEl } from "../../../engine/shapes";
import { pictures, type Row } from "../../../engine/storyboard";
import type { Phase } from "../../../engine/timeline";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 4.3 scene: one Pod, `web`, between the kubelet that asks and the Service that sends requests. The Pod's own
 * label is where each probe's last answer is read; a failing readiness probe withdraws the Service's link, a failing
 * liveness probe makes `nginx` dim and come back, and a delete turns the Pod into one that is leaving.
 */
export interface ProbesState {
  /** The kubelet's probe is on its way to the Pod: its link is drawn. */
  probe: boolean;
  /** The Service sends requests to the Pod: its link is drawn. */
  link: boolean;
  /** The Service is on stage. */
  svc: boolean;
  /** `down` between the container's exit and its restart; `out` once it has left the Pod. */
  nginx: "up" | "down" | "out";
  /** The lines of the Pod's label. */
  lines: "blind" | "started" | "ready" | "not-ready" | "failing" | "leaving" | "grace";
  status: PodStatus;
  restarts: number;
  /** What the step is about. */
  about: "none" | "kubelet" | "svc" | "pod" | "nginx";
}

const blind: ProbesState = { probe: false, link: false, svc: true, nginx: "up", lines: "blind", status: "starting", restarts: 0, about: "none" };
const startup: ProbesState = { ...blind, probe: true, lines: "started", about: "kubelet" };
const ready: ProbesState = { ...startup, link: true, lines: "ready", status: "ready", about: "svc" };
const notReady: ProbesState = { ...ready, link: false, lines: "not-ready", status: "starting", about: "pod" };
const liveness: ProbesState = { ...ready, restarts: 1, about: "nginx" };
const leaving: ProbesState = { ...liveness, probe: false, link: false, lines: "leaving", status: "terminating", about: "pod" };
const grace: ProbesState = { ...leaving, svc: false, nginx: "out", lines: "grace", about: "none" };

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  blind,
  startup,
  ready,
  "not-ready": notReady,
  liveness,
  leaving,
  grace,
  recap: { ...ready, restarts: 1, about: "none" },
} satisfies Record<string, ProbesState>;

/** The facts strip: Pods the Service sends requests to and the container's restarts. */
export const facts = (s: ProbesState) => [
  { id: "inService", value: s.link ? 1 : 0 },
  { id: "restarts", value: s.restarts },
];

/* ---------------------------------------------------------------- layout (grid tiles) */

const C = CENTRE;
/** A point on the floor (or at `z`), `across` tiles to the right of the centre and `down` below it, as seen. */
const floorAt = (across: number, down: number, z = 0): Pt3 => [C + (down + across) / 2, C + (down - across) / 2, z];

const KUBELET = seen(-7.9, 0.4, { w: 1.7, d: 1.7, h: 0.85 });
const POD = seen(0, 0.4, { w: 4.4, d: 4.4, h: 0.45 });
const SVC = seen(8.1, 0.4, { w: 2.4, d: 1.8, h: 0.5 });
const TOP = POD.z + POD.h;
const CONTAINER = { w: 1.4, d: 1.4, h: 1.2 };
const NGINX = seen(0, 0.4, CONTAINER, TOP);

/** The probe runs along the floor from the kubelet to the tray's edge; the Service's link from the Service to the other edge. */
const PROBE: [Pt3, Pt3] = [floorAt(-6.05, 0.4), floorAt(-4.5, 0.4)];
const REQUESTS: [Pt3, Pt3] = [floorAt(5.95, 0.4), floorAt(4.5, 0.4)];

const LABEL_KEYS = [
  "kubelet", "pod", "svc", "nginx", "startedOff", "startedOn", "readyOff", "readyOn", "readyNo", "aliveOff", "aliveOn", "aliveNo", "hook", "term", "grace",
] as const;
type LabelKey = (typeof LABEL_KEYS)[number];
/** The Pod's label has a line for each probe, so three at most. */
const LINES = 3;

/** The Pod label's lines: each probe's last answer; on a delete, the order of what happens, then the time it has. */
function podLines(s: ProbesState, L: (k: LabelKey) => string): string[] {
  switch (s.lines) {
    case "blind":
      return [L("startedOff"), L("readyOff"), L("aliveOff")];
    case "started":
      return [L("startedOn"), L("readyOff"), L("aliveOff")];
    case "ready":
      return [L("startedOn"), L("readyOn"), L("aliveOn")];
    case "not-ready":
      return [L("startedOn"), L("readyNo"), L("aliveOn")];
    case "failing":
      return [L("startedOn"), L("readyNo"), L("aliveNo")];
    case "leaving":
      return [L("hook"), L("term")];
    case "grace":
      return [L("grace")];
  }
}

/* ---------------------------------------------------------------- build, view, render */

/** The labels `build` was given: `view` reports the Pod label's lines from them. */
let text: Record<string, string> = {};
const label = (k: LabelKey) => text[k] ?? "";

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  text = labels;
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });

  // Links first, so the blocks stand over their ends.
  actors.set("probe", link(root, ...PROBE, { style: "call", cls: "link link--probe" }));
  actors.set("svc-link", link(root, ...REQUESTS, { style: "selector", cls: "link link--requests" }));

  actors.set("kubelet", resource(root, { kind: "node", at: KUBELET, size: KUBELET, icon: "kubelet", sticker: { title: label("kubelet"), offset: [-30, 52], anchor: leftOf(KUBELET) } }));
  actors.set("svc", resource(root, { kind: "network", cls: "service", at: SVC, size: SVC, icon: "svc", sticker: { title: label("svc"), offset: [40, -48], anchor: rightOf(SVC) } }));

  const p = pod(root, { kind: "pod", cls: "pod pod--web", at: POD, size: POD, icon: { at: { x: POD.w - 0.92, y: POD.d - 0.92 }, size: 0.62 } });
  rim(p, POD);
  actors.set("pod", p);
  // The Pod's label is an actor of its own, so a terminating Pod fades without it: its words stay readable.
  const words = svgEl(root, "g", { class: "pod-label" });
  listSticker(words, { anchor: leftOf(POD), offset: [-56, -110], title: label("pod"), lines: LINES, widest: label("startedOff"), cls: "sticker--pod" });
  actors.set("pod-label", words);

  actors.set("nginx-gone", resource(root, { kind: "ghost", cls: "ghost", at: NGINX, size: NGINX }));
  actors.set("nginx", container(root, { at: NGINX, size: NGINX, cls: "container container--nginx", sticker: { title: label("nginx"), offset: [44, -44], anchor: rightOf(NGINX) } }));
  return actors;
}

function view(s: ProbesState): Record<string, ActorView> {
  const inTray = (o: number, about: ProbesState["about"]): ActorView => ({ o, lit: s.about === about });
  return {
    kubelet: inTray(1, "kubelet"),
    svc: inTray(s.svc ? 1 : 0, "svc"),
    probe: { o: s.probe ? 1 : 0 },
    "svc-link": { o: s.link ? 1 : 0 },
    pod: inTray(POD_OPACITY[s.status], "pod"),
    "pod-label": { o: 1, sub: padLines(podLines(s, label), LINES) },
    nginx: inTray(s.nginx === "out" ? 0 : s.nginx === "down" ? DIM_OPACITY : 1, "nginx"),
    "nginx-gone": { o: s.nginx === "out" ? 1 : 0 },
  };
}

function render(actors: Map<string, SVGGElement>, s: ProbesState): void {
  const v = view(s);
  for (const [id, a] of Object.entries(v)) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
  }
  const p = actors.get("pod");
  if (p) podStatus(p, s.status);
  const list = actors.get("pod-label")?.querySelector(".sticker--pod");
  if (list) fillList(list, v["pod-label"]?.sub ?? []);
}

/* ---------------------------------------------------------------- the one told move, and traffic */

/** A failing liveness probe: the label reads that it failed, `nginx` dims and comes back, and the Service's link returns in the same row. At most 1000 ms in all. */
const told = (from: ProbesState, to: ProbesState): readonly Row<ProbesState>[] | null =>
  from.restarts === 0 && to.restarts === 1 && from.lines === "not-ready" && to.lines === "ready" && to.about === "nginx"
    ? [
        { actor: "nginx", action: "dim", set: { nginx: "down", lines: "failing", about: "nginx" } },
        [
          { actor: "nginx", action: "undim", set: { nginx: "up", restarts: 1, lines: "ready", status: "ready" } },
          { actor: "svc-link", action: "show", ms: 420, set: { link: true } },
        ],
      ]
    : null;

const { plan, ...rest } = pictures<ProbesState>({ view, told });

const traffic = new WeakMap<SVGGElement, ReturnType<typeof flow>[]>();
/** Each route a step sends three requests along; they stop on their own, or when the step ends. */
const routes = (s: ProbesState): Pt3[][] => (s.about === "kubelet" ? [PROBE] : s.about === "svc" ? [REQUESTS] : []);

function effects(fx: SceneEffects, phase: Phase | null, s: ProbesState): void {
  if (phase && routes(s).length) return;
  for (const c of traffic.get(fx.root) ?? []) c.stop();
  traffic.delete(fx.root);
  if (fx.reduced()) return;
  const before = fx.root.querySelector('[data-actor="kubelet"]');
  const started = routes(s).map((route) => flow(fx.loop, fx.root, { route, every: 700, speed: 1.4, count: 3, reduced: fx.reduced, before }));
  if (started.length) traffic.set(fx.root, started);
}

export const scene: SceneScript<ProbesState> = { labelKeys: LABEL_KEYS, build, render, view, effects, plan, ...rest };
