import { container, fillList, floor, link, listSticker, lit, padLines, pod, podStatus, POD_OPACITY, region, resource, rim, type PodStatus } from "../../../engine/builders";
import { backOf, frontOf, leftOf, rightOf, seen, type Box } from "../../../engine/layout";
import { DIM_OPACITY } from "../../../engine/motion";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { svgEl } from "../../../engine/shapes";
import { pictures, sameState, type Row } from "../../../engine/storyboard";
import type { Phase } from "../../../engine/timeline";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 4.2 scene: one Pod, `web`, seen from the inside, as in 4.1. Its tray has three places, one per kind of
 * container in time: before the app, alongside it, and the app itself. Each step fills one more place or changes what
 * one container is doing; the two volumes and their mounts appear with the container that uses them.
 */
export interface MultiContainerState {
  /** `running` and `failing` are drawn at full opacity, `finished` is dimmed (it ran to completion and left). */
  fetch: "absent" | "running" | "finished" | "failing";
  /** The `pages` volume, and the mount that joins it to whoever uses it. */
  pages: boolean;
  /** The `logs` volume, mounted by `logger` and `nginx`. */
  logs: boolean;
  logger: boolean;
  nginx: boolean;
  debug: boolean;
  pod: Extract<PodStatus, "pending" | "starting" | "ready" | "terminating">;
  /** The Pod sticker's one line. */
  line: "none" | "init" | "running";
  /** What the step is about. */
  about: "none" | "fetch" | "logger" | "nginx" | "debug";
}

const start: MultiContainerState = { fetch: "absent", pages: false, logs: false, logger: false, nginx: false, debug: false, pod: "pending", line: "none", about: "none" };
const init: MultiContainerState = { ...start, fetch: "finished", pages: true, pod: "starting", line: "init" };
const initFails: MultiContainerState = { ...start, fetch: "failing", pod: "starting", about: "fetch" };
const sidecar: MultiContainerState = { ...start, fetch: "finished", logs: true, logger: true, pod: "starting", about: "logger" };
const app: MultiContainerState = { ...start, fetch: "finished", pages: true, logs: true, logger: true, nginx: true, pod: "ready", line: "running", about: "nginx" };
const shutdown: MultiContainerState = { ...start, fetch: "finished", logger: true, pod: "terminating", about: "logger" };
const ephemeral: MultiContainerState = { ...start, fetch: "finished", logger: true, nginx: true, debug: true, pod: "ready", line: "running", about: "debug" };

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  "one-envelope": start,
  init,
  "init-fails": initFails,
  sidecar,
  app,
  shutdown,
  ephemeral,
  recap: { ...ephemeral, about: "none" },
} satisfies Record<string, MultiContainerState>;

/** The facts strip: containers running (the sidecar counts, the init container that finished does not) and init containers finished. */
export const facts = (s: MultiContainerState) => [
  { id: "running", value: (s.logger ? 1 : 0) + (s.nginx ? 1 : 0) + (s.debug ? 1 : 0) },
  { id: "done", value: s.fetch === "finished" ? 1 : 0 },
];

/* ---------------------------------------------------------------- layout (grid tiles) */

/** The Pod, as in 4.1: a low tray its containers stand in. */
const TRAY = seen(0, 0.6, { w: 7.4, d: 7.4, h: 0.45 });
const TOP = TRAY.z + TRAY.h;
const CONTAINER = { w: 1.35, d: 1.35, h: 1.15 };
/** An empty place: a dashed outline, flat. */
const PLACE = { w: 1.35, d: 1.35, h: 0.1 };
const ACROSS = { before: -4, along: 0, app: 4 } as const;
const stand = (across: number): Box => seen(across, 0, CONTAINER, TOP);
const FETCH = stand(ACROSS.before);
const LOGGER = stand(ACROSS.along);
const NGINX = stand(ACROSS.app);
const VOLUME = { w: 1.5, d: 1.5, h: 0.4 };
const PAGES = seen(-2, 3.2, VOLUME, TOP);
const LOGS = seen(2, 3.2, VOLUME, TOP);
/** The visitor stands in front, inside a dashed line on the tray. */
const DEBUG = seen(0, 4.4, CONTAINER, TOP);
const ZONE = seen(0, 4.4, { w: 2.2, d: 2.2, h: 0 }, TOP);

/** A mount lies on the tray's top, from the middle of the volume to the middle of the container; both blocks stand over its ends. */
const mount = (v: Box, c: Box): [Pt3, Pt3] => [[v.x + v.w / 2, v.y + v.d / 2, TOP], [c.x + c.w / 2, c.y + c.d / 2, TOP]];

const LABEL_KEYS = ["pod", "slotBefore", "slotAlongside", "slotApp", "fetch", "logger", "nginx", "debugger", "pages", "logs", "statusInit", "statusRunning", "finished", "failed"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/** The labels `build` was given: `view` reports the sticker words from them. */
let text: Record<string, string> = {};
const label = (k: LabelKey) => text[k] ?? "";

const podLine = (s: MultiContainerState) => (s.line === "init" ? label("statusInit") : s.line === "running" ? label("statusRunning") : "");
const fetchLine = (s: MultiContainerState) => (s.fetch === "finished" ? label("finished") : s.fetch === "failing" ? label("failed") : "");

/* ---------------------------------------------------------------- build, view, render */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  text = labels;
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });

  const tray = pod(root, { kind: "pod", cls: "pod pod--web", at: TRAY, size: TRAY, icon: { at: { x: TRAY.w - 0.92, y: TRAY.d - 0.92 }, size: 0.62 } });
  rim(tray, TRAY);
  // The Pod's words and fetch's are actors of their own: a Pod that is leaving and a container that has finished step
  // back, and what their labels say stays readable.
  const words = (id: string) => {
    const g = svgEl(root, "g", { class: id });
    actors.set(id, g);
    return g;
  };
  listSticker(words("pod-label"), { anchor: leftOf(TRAY), offset: [-50, 44], title: label("pod"), lines: 1, widest: label("statusInit"), cls: "sticker--pod" });
  actors.set("pod", tray);

  // The three places, flat, each with its word; a container that takes the place takes the word away.
  const place = (id: string, across: number, title: LabelKey) => {
    const b = seen(across, 0, PLACE, TOP);
    actors.set(id, resource(root, { kind: "ghost", cls: "place", at: b, size: b, sticker: { title: label(title), offset: [0, -34], anchor: backOf(b) } }));
  };
  place("ghost-before", ACROSS.before, "slotBefore");
  place("ghost-along", ACROSS.along, "slotAlongside");
  place("ghost-app", ACROSS.app, "slotApp");

  // Mounts first: blocks stand over their ends.
  actors.set("m-fetch-pages", link(root, ...mount(PAGES, FETCH), { style: "mount", cls: "link link--fetch" }));
  actors.set("m-logger-logs", link(root, ...mount(LOGS, LOGGER), { style: "mount", cls: "link link--logger" }));
  actors.set("m-nginx-pages", link(root, ...mount(PAGES, NGINX), { style: "mount", cls: "link link--nginx-pages" }));
  actors.set("m-nginx-logs", link(root, ...mount(LOGS, NGINX), { style: "mount", cls: "link link--nginx-logs" }));

  const fetch = container(root, { at: FETCH, size: FETCH, cls: "container container--fetch" });
  listSticker(words("fetch-label"), { anchor: backOf({ ...FETCH, h: CONTAINER.h }), offset: [-30, -48], title: label("fetch"), lines: 1, widest: label("failed"), cls: "sticker--fetch" });
  actors.set("fetch", fetch);
  const named = (id: string, b: Box, title: LabelKey) =>
    actors.set(id, container(root, { at: b, size: b, cls: `container container--${id}`, sticker: { title: label(title), offset: [30, -48], anchor: backOf({ ...b, h: CONTAINER.h }) } }));
  named("logger", LOGGER, "logger");
  named("nginx", NGINX, "nginx");

  actors.set("pages", resource(root, { kind: "storage", cls: "volume volume--pages", at: PAGES, size: PAGES, icon: "vol", sticker: { title: label("pages"), offset: [-70, 44], anchor: frontOf(PAGES) } }));
  actors.set("logs", resource(root, { kind: "storage", cls: "volume volume--logs", at: LOGS, size: LOGS, icon: "vol", sticker: { title: label("logs"), offset: [70, 44], anchor: frontOf(LOGS) } }));

  // The visitor: a dashed line on the tray, and the container inside it.
  actors.set("debug-zone", region(root, { at: ZONE, size: ZONE, line: "dashed", radius: 0.5, cls: "zone" }));
  actors.set("debug", container(root, { at: DEBUG, size: DEBUG, cls: "container container--debug", sticker: { title: label("debugger"), offset: [46, 34], anchor: rightOf({ ...DEBUG, h: CONTAINER.h }) } }));
  return actors;
}

function view(s: MultiContainerState): Record<string, ActorView> {
  const on = (shown: boolean, about?: MultiContainerState["about"], o = 1): ActorView => ({ o: shown ? o : 0, lit: about !== undefined && s.about === about });
  return {
    pod: { o: POD_OPACITY[s.pod] },
    "pod-label": { o: 1, sub: padLines([podLine(s)], 1) },
    "ghost-before": on(s.fetch === "absent"),
    "ghost-along": on(!s.logger),
    "ghost-app": on(!s.nginx),
    fetch: on(s.fetch !== "absent", "fetch", s.fetch === "finished" ? DIM_OPACITY : 1),
    "fetch-label": { ...on(s.fetch !== "absent"), sub: padLines([fetchLine(s)], 1) },
    logger: on(s.logger, "logger"),
    nginx: on(s.nginx, "nginx"),
    pages: on(s.pages),
    logs: on(s.logs),
    "m-fetch-pages": on(s.pages && !s.nginx && s.fetch !== "absent"),
    "m-logger-logs": on(s.logs && s.logger),
    "m-nginx-pages": on(s.pages && s.nginx),
    "m-nginx-logs": on(s.logs && s.nginx),
    "debug-zone": on(s.debug),
    debug: on(s.debug, "debug"),
  };
}

function render(actors: Map<string, SVGGElement>, s: MultiContainerState): void {
  const v = view(s);
  for (const [id, a] of Object.entries(v)) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
  }
  for (const [id, cls] of [["pod-label", ".sticker--pod"], ["fetch-label", ".sticker--fetch"]] as const) {
    const list = actors.get(id)?.querySelector(cls);
    if (list) fillList(list, v[id]?.sub ?? []);
  }
  const tray = actors.get("pod");
  if (tray) podStatus(tray, s.pod);
}

/* ---------------------------------------------------------------- the two moves that are the lesson */

const ordinary = pictures<MultiContainerState>({ view });

/** One beat of a plain move, as a row's beat: it starts `delay` ms into the row. */
const beatOf = (p: Phase): Row<MultiContainerState> => ({ actor: p.actor, action: p.action, ms: p.duration, delay: p.at, ...(p.set ? { set: p.set as Partial<MultiContainerState> } : {}), ...(p.to ? { to: p.to } : {}) });

/**
 * `fetch` is the one container whose own life is told. It arrives at full opacity and then dims, because it ran and
 * left (the rest of the picture changes in that first beat); and it comes back to full opacity and shakes, because it
 * failed and is tried again. Each is over within a second.
 */
function told(from: MultiContainerState, to: MultiContainerState): readonly Row<MultiContainerState>[] | null {
  if (sameState(from, STATES["one-envelope"]) && sameState(to, STATES.init)) {
    const working: MultiContainerState = { ...to, fetch: "running", line: "none" }; // Init:1/2 only once it has finished
    return [[...ordinary.plan(from, working).map(beatOf).flat(), { actor: "fetch", action: "dim", ms: 400, delay: 600, set: to }]];
  }
  if (sameState(from, STATES.init) && sameState(to, STATES["init-fails"])) {
    return [[...ordinary.plan(from, to).map(beatOf).flat(), { actor: "fetch", action: "shake", delay: 240 }]];
  }
  return null;
}

const { plan, ...rest } = pictures<MultiContainerState>({ view, told });

export const scene: SceneScript<MultiContainerState> = { labelKeys: LABEL_KEYS, build, render, view, plan, ...rest };
