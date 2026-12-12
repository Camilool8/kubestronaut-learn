import { chip, chipSize, fillList, floor, link, listSticker, padLines, pod, podStatus, region, resource, lit } from "../../../engine/builders";
import { DIM_OPACITY } from "../../../engine/motion";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { storyboard, type Beat } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 3.2 scene: six Pods in two Namespaces. A name is unique inside its Namespace, a label is shared, a selector
 * picks Pods by label, and an annotation is a note nothing selects on. Nothing moves; things appear and dim.
 */
type Sticker = "uid" | "name" | "tags";
type Query = "none" | "app" | "tier";

export interface NamesLessonState {
  /** The two Namespace plates `dev` and `prod`. */
  ns: boolean;
  /** The four system Namespaces at the back (dimmed). */
  sys: boolean;
  /** The node plate in front of both Namespaces. */
  node: boolean;
  /** How many Pods stand on screen: `dev-web` alone, or all six. */
  pods: 1 | 6;
  /** What the Pod stickers list under the name: the made-up UID, its Namespace, or the two labels. */
  stk: Sticker;
  /** The selector chip and its links: none, `app=web` across both Namespaces, or the Service's `tier=frontend`. */
  beam: Query;
  /** Which Pods the selector picks; the others dim. */
  focus: Query;
  /** The Service in `dev`. */
  svc: boolean;
  /** The annotation note on `dev-web`. */
  note: boolean;
}

const start: NamesLessonState = { ns: false, sys: false, node: false, pods: 1, stk: "uid", beam: "none", focus: "none", svc: false, note: false };
const namespaces: NamesLessonState = { ...start, ns: true, pods: 6, stk: "name" };
const initial: NamesLessonState = { ...namespaces, sys: true };
const clusterScoped: NamesLessonState = { ...initial, node: true };
const labels: NamesLessonState = { ...clusterScoped, stk: "tags" };
const selector: NamesLessonState = { ...labels, beam: "app", focus: "app" };
const usedBy: NamesLessonState = { ...selector, beam: "tier", focus: "tier", svc: true };
const annotations: NamesLessonState = { ...usedBy, beam: "none", focus: "none", note: true };

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  name: start,
  namespaces,
  initial,
  "cluster-scoped": clusterScoped,
  labels,
  selector,
  "used-by": usedBy,
  annotations,
  recap: { ...annotations },
} satisfies Record<string, NamesLessonState>;

/** Pods the current selector picks. */
export const matched = (s: NamesLessonState) => (s.focus === "app" ? 2 : s.focus === "tier" ? 1 : 0);

/* ---------------------------------------------------------------- layout (grid tiles) */

const DEV = { x: 0, y: 2, w: 5.6, d: 5.2 };
const PROD = { x: 8.6, y: 2, w: 5.6, d: 5.2 };
const SYS_W = 3.2;
const SYS_D = 1.6;
const NODE = { x: 0, y: 8.1, z: 0, w: 14.2, d: 1.3, h: 0.3 };
const SVC = { x: 1.5, y: 2.5, z: 0, w: 2.2, d: 1, h: 0.5 };
const TAG = chipSize("tag");
/** The selector chip in the strip between the two Namespaces. */
const QUERY_APP = { x: 6.3, y: 5.4, z: 0 };
/** The Service's selector chip stands on the Service. */
const QUERY_TIER = { x: 2.55, y: 2.7, z: SVC.h };

type PodId = "dev-web" | "dev-api" | "dev-cache" | "prod-web" | "prod-api" | "prod-cache";
interface PodSpec {
  id: PodId;
  name: "podWeb" | "podApi" | "podCache";
  app: string;
  tier: string;
  at: { x: number; y: number; z: number };
}
/** Pods stand on one screen-level row in each plate (along x + 1, y - 1), so their stickers sit side by side. */
const ROW = [[0.46, 4.0], [2.36, 2.1], [4.26, 0.2]] as const;
const spot = (plot: typeof DEV, i: number) => ({ x: plot.x + ROW[i]![0], y: plot.y + ROW[i]![1], z: 0 });
const PODS: readonly PodSpec[] = [
  { id: "dev-cache", name: "podCache", app: "cache", tier: "cache", at: spot(DEV, 0) },
  { id: "dev-api", name: "podApi", app: "api", tier: "backend", at: spot(DEV, 1) },
  { id: "dev-web", name: "podWeb", app: "web", tier: "frontend", at: spot(DEV, 2) },
  { id: "prod-web", name: "podWeb", app: "web", tier: "frontend", at: spot(PROD, 0) },
  { id: "prod-api", name: "podApi", app: "api", tier: "backend", at: spot(PROD, 1) },
  { id: "prod-cache", name: "podCache", app: "cache", tier: "cache", at: spot(PROD, 2) },
];
const POD_BOX = { w: 0.88, d: 0.88 * 1.2, h: 0.86 };
const topOf = (p: { at: { x: number; y: number } }): Pt3 => [p.at.x + POD_BOX.w / 2, p.at.y + POD_BOX.d / 2, POD_BOX.h];
const podSpec = (id: PodId) => PODS.find((p) => p.id === id)!;
const DEV_WEB = podSpec("dev-web");
const PROD_WEB = podSpec("prod-web");
const SYS_KEYS = ["nsDefault", "nsSystem", "nsPublic", "nsLease"] as const;
const LABEL_KEYS = ["dev", "prod", ...SYS_KEYS, "tagApp", "tagTier", "query", "note", "podWeb", "podApi", "podCache", "uid"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];
const LINES = 2;

/* ---------------------------------------------------------------- build, view, render */

/** The labels `build` was given: `view` reports the Pod stickers' lines from them. */
let text: Record<string, string> = {};
const label = (k: LabelKey, v?: string) => (text[k] ?? "").replace(/\{[vq]\}/, v ?? "");

/** The lines a Pod's sticker lists under its name. */
function podLines(p: PodSpec, stk: Sticker): string[] {
  if (stk === "uid") return p.id === "dev-web" ? [label("uid")] : [];
  if (stk === "tags") return [label("tagApp", p.app), label("tagTier", p.tier)];
  return [label(p.id.startsWith("dev") ? "dev" : "prod")];
}

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  text = labels;
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });

  // Regions first: everything else stands in or over them.
  const ns = (id: string, plot: typeof DEV, key: "dev" | "prod", anchor: Pt3, offset: [number, number]) =>
    actors.set(id, region(root, { at: { ...plot, z: 0 }, size: plot, fill: true, icon: "ns", sticker: { title: label(key), offset, anchor } }));
  ns("ns-dev", DEV, "dev", [DEV.x, DEV.y + DEV.d, 0], [-14, -16]);
  ns("ns-prod", PROD, "prod", [PROD.x + PROD.w, PROD.y + PROD.d, 0], [12, 10]);
  SYS_KEYS.forEach((k, i) => {
    const at = { x: 0.2 + i * 3.5, y: 0, z: 0 };
    actors.set(`sys-${i}`, region(root, { at, size: { w: SYS_W, d: SYS_D }, fill: true, thin: true, icon: "ns", sticker: { title: label(k), offset: [10, -2], anchor: [at.x + 0.9, at.y + 0.9, 0] } }));
  });

  // Links before the blocks they join.
  const chipTop = (c: { x: number; y: number; z: number }): Pt3 => [c.x + TAG.w / 2, c.y + TAG.d / 2, c.z + TAG.h];
  actors.set("beam-dev", link(root, chipTop(QUERY_APP), topOf(DEV_WEB), { style: "selector", cls: "link link--beam" }));
  actors.set("beam-prod", link(root, chipTop(QUERY_APP), topOf(PROD_WEB), { style: "selector", cls: "link link--beam" }));
  actors.set("link-svc", link(root, [SVC.x + SVC.w, SVC.y + SVC.d / 2, SVC.h], topOf(DEV_WEB), { style: "selector", cls: "link link--svc" }));

  actors.set("node", resource(root, { kind: "node", at: NODE, size: NODE, icon: { id: "node", at: { x: 0.3, y: 0.25 }, size: 0.8 } }));
  actors.set("svc", resource(root, { kind: "network", cls: "service", at: SVC, size: SVC, icon: { id: "svc", at: { x: 0.2, y: 0.2 }, size: 0.6 } }));

  for (const p of PODS) {
    const g = pod(root, { kind: "pod", cls: "pod", at: p.at, id: p.id });
    listSticker(g, { anchor: [p.at.x + POD_BOX.w / 2, p.at.y + POD_BOX.d / 2, POD_BOX.h], offset: [6, 74], title: label(p.name), lines: LINES, widest: [label("uid"), label(p.id.startsWith("dev") ? "dev" : "prod"), label("tagTier", p.tier)].reduce((a, b) => (b.length > a.length ? b : a)), cls: "sticker--pod" });
    actors.set(p.id, g);
  }

  const query = (id: string, at: { x: number; y: number; z: number }, q: string, offset: [number, number]) =>
    actors.set(id, chip(root, { look: "tag", at, sticker: { title: label("query", q), offset } }));
  query("q-app", QUERY_APP, "app=web", [-12, 26]);
  query("q-tier", QUERY_TIER, "tier=frontend", [-12, -46]);

  actors.set("note", resource(root, { kind: "config", cls: "note", at: { x: DEV_WEB.at.x + 0.19, y: DEV_WEB.at.y + 0.28, z: POD_BOX.h }, size: { w: 0.5, d: 0.5, h: 0.14 }, icon: "cm", sticker: { title: label("note"), offset: [16, -34] } }));
  return actors;
}

function view(s: NamesLessonState): Record<string, ActorView> {
  const on = (b: boolean, o = 1): ActorView => ({ o: b ? o : 0 });
  const v: Record<string, ActorView> = {
    "ns-dev": on(s.ns),
    "ns-prod": on(s.ns),
    node: on(s.node),
    svc: on(s.svc),
    "beam-dev": on(s.beam === "app"),
    "beam-prod": on(s.beam === "app"),
    "link-svc": on(s.beam === "tier"),
    "q-app": on(s.beam === "app"),
    "q-tier": on(s.beam === "tier"),
    note: on(s.note),
  };
  for (let i = 0; i < SYS_KEYS.length; i++) v[`sys-${i}`] = on(s.sys, DIM_OPACITY);
  for (const p of PODS) {
    const picked = s.focus === "none" || (s.focus === "app" ? p.app === "web" : p.id === "dev-web");
    // The Pods a selector matches are lit; the others dim.
    v[p.id] = { ...on(p.id === "dev-web" || s.pods === 6, picked ? 1 : DIM_OPACITY), lit: s.focus !== "none" && picked, sub: padLines(podLines(p, s.stk), LINES) };
  }
  return v;
}

function render(actors: Map<string, SVGGElement>, s: NamesLessonState): void {
  const v = view(s);
  for (const [id, a] of Object.entries(v)) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (a.sub) {
      podStatus(el, "ready");
      const list = el.querySelector(".sticker--pod");
      if (list) fillList(list, a.sub);
    }
  }
}

/* ---------------------------------------------------------------- moves */

type B = Beat<NamesLessonState>;
const OTHERS = PODS.filter((p) => p.id !== "dev-web").map((p) => p.id);
const each = (ids: readonly string[], action: B["action"], set: Partial<NamesLessonState>): B[] => ids.map((actor, i) => ({ actor, action, ...(i === 0 ? { set } : {}) }));
const ALL = PODS.map((p) => p.id);
const DIMMED_APP = ["dev-api", "dev-cache", "prod-api", "prod-cache"];

const { plan, reduce } = storyboard<NamesLessonState>({
  states: STATES,
  view,
  moves: {
    // Two Namespaces drop in around the Pods' places, then the other five Pods arrive.
    "name>namespaces": [
      [{ actor: "ns-dev", action: "show", set: { ns: true } }, { actor: "ns-prod", action: "show" }],
      [...each(OTHERS, "enter", { pods: 6 }), { actor: "dev-web", action: "pulse", set: { stk: "name" } }],
    ],
    // The four system Namespaces fade in at the back, dimmed.
    "namespaces>initial": [each(["sys-0", "sys-1", "sys-2", "sys-3"], "show", { sys: true })],
    // The node plate appears in front of both Namespaces.
    "initial>cluster-scoped": [{ actor: "node", action: "show", set: { node: true } }],
    // Every Pod's sticker gains its two labels.
    "cluster-scoped>labels": [each(ALL, "pulse", { stk: "tags" })],
    // The selector asks app=web across both Namespaces; the four other Pods dim.
    "labels>selector": [
      [{ actor: "q-app", action: "show", set: { beam: "app" } }, { actor: "beam-dev", action: "show" }, { actor: "beam-prod", action: "show" }],
      each(DIMMED_APP, "dim", { focus: "app" }),
    ],
    // A Service takes over: its own selector, tier=frontend, reaches only dev-web.
    "selector>used-by": [
      { actor: "svc", action: "enter", set: { svc: true } },
      [
        { actor: "q-app", action: "hide", set: { beam: "tier" } },
        { actor: "beam-dev", action: "hide" },
        { actor: "beam-prod", action: "hide" },
        { actor: "q-tier", action: "show" },
        { actor: "link-svc", action: "show" },
      ],
      { actor: "prod-web", action: "dim", set: { focus: "tier" } },
    ],
    // The selector goes, every Pod is back at full strength, and the note is pinned to dev-web.
    "used-by>annotations": [
      [
        { actor: "q-tier", action: "hide", set: { beam: "none" } },
        { actor: "link-svc", action: "hide" },
        ...each(["dev-api", "dev-cache", "prod-web", "prod-api", "prod-cache"], "undim", { focus: "none" }),
      ],
      { actor: "note", action: "enter", set: { note: true } },
      { actor: "dev-web", action: "pulse" },
    ],
    // The recap changes the code lines and the text only.
    "annotations>recap": [],
  },
});

/** The facts strip: Pods selected, of the six on the stage. */
export const facts = (s: NamesLessonState) => [{ id: "matched", value: matched(s), max: 6 }];

export const scene: SceneScript<NamesLessonState> = {
  labelKeys: LABEL_KEYS,
  labelParams: { tagApp: ["v"], tagTier: ["v"], query: ["q"] },
  build,
  render,
  view,
  plan,
  reduce,
};
