import { door, fillList, flow, floor, glyph, link, listSticker, lit, padLines, pod, POD_SIZE, podStatus, resource } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { loopGlyph } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneEffects, type SceneScript } from "../../../engine/scene";
import { pictures, type Row } from "../../../engine/storyboard";
import type { Phase } from "../../../engine/timeline";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 2.2 scene: one picture per step. The Deployment `web` is a card on the API server (its spec and its status), a
 * controller stands beside it and calls it, and Pods come and go on one node. The last picture is the controller
 * manager: many controllers on one plate, calling one API server.
 */
export interface LoopState {
  /** `broken` is passed through on the way to `drift`: the Pods are gone and nothing has answered yet. */
  picture: "intent" | "loop" | "act" | "broken" | "drift" | "change" | "everywhere" | "recap";
  /** `spec.replicas`, on the card. */
  desired: number;
  /** The Pods ready, `status`, on the card. */
  observed: number;
}

const at = (picture: LoopState["picture"], desired: number, observed: number): LoopState => ({ picture, desired, observed });

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  intent: at("intent", 3, 0),
  loop: at("loop", 3, 0),
  act: at("act", 3, 3),
  drift: at("drift", 3, 3),
  "change-desired": at("change", 5, 5),
  everywhere: at("everywhere", 5, 5),
  recap: at("recap", 5, 5),
} satisfies Record<string, LoopState>;

/** The facts strip: what the spec asks for, what the status reports, and the gap the controller closes. */
export const facts = (s: LoopState) => [
  { id: "desired", value: s.desired },
  { id: "observed", value: s.observed },
  { id: "diff", value: s.desired - s.observed },
];

/** Line 6 of the manifest once the spec asks for five. */
export const codeLines = (s: LoopState): Record<number, string> => (s.desired === 5 ? { 6: "  replicas: 5" } : {});

/* ---------------------------------------------------------------- layout (grid tiles) */

const API = seen(-4.2, -2.6, { w: 2.9, d: 2.7, h: 1.1 });
/** The Deployment object stands on the API server's top. */
const CARD = seen(-4.2, -2.6, { w: 1.7, d: 1.7, h: 0.3 }, API.h);
const CTRL = seen(4.2, -2.6, { w: 1.9, d: 1.9, h: 0.7 });

const NODE = seen(0, 4, { w: 5.4, d: 5.4, h: 0.3 });
/** The five places on the node, like the five on a die: the diagonal first, then the other two. */
const ARM = 1.8;
const PLACES: readonly [number, number][] = [[ARM, 0], [0, 0], [-ARM, 0], [0, ARM], [0, -ARM]];
/** Back to front, so a Pod in front is drawn over the one behind it. */
const DRAW_ORDER = [2, 4, 1, 0, 3] as const;
const podAt = (i: number): Box => {
  const [ax, ay] = PLACES[i]!;
  return { x: NODE.x + NODE.w / 2 + ax - POD_SIZE.w / 2, y: NODE.y + NODE.d / 2 + ay - POD_SIZE.d / 2, z: NODE.h, ...POD_SIZE };
};
/** The made-up tags of the first Pod of each generation. */
const TAGS = { a: "k4q2", b: "r6hd" } as const;
/** The generation that stands in a place: the first three places hold `a` and then `b`; the last two only `b`. */
const PODS = [
  ...[0, 1, 2].map((i) => ({ id: `a${i}`, place: i })),
  ...[0, 1, 2, 3, 4].map((i) => ({ id: `b${i}`, place: i })),
];

/** The controller manager: a plate three controllers stand on, and the API server they all call. */
const MGR = seen(2.9, 1.2, { w: 5.8, d: 5.8, h: 0.3 });
const SMALL = { w: 1.4, d: 1.4, h: 0.55 };
const SMALL_AT = [seen(0, 1.2, SMALL, MGR.h), seen(2.9, 1.2, SMALL, MGR.h), seen(5.8, 1.2, SMALL, MGR.h)] as const;
const API2 = seen(-5.8, -2.6, { w: 2.6, d: 2.4, h: 1 });

/** A call runs along the floor from one block's edge to the other's, along the line between their centres. */
function reach(a: Box, b: Box, gap = 0.2): [Pt3, Pt3] {
  const [ca, cb] = [[a.x + a.w / 2, a.y + a.d / 2], [b.x + b.w / 2, b.y + b.d / 2]] as const;
  const n = Math.hypot(cb[0] - ca[0], cb[1] - ca[1]);
  const [ux, uy] = [(cb[0] - ca[0]) / n, (cb[1] - ca[1]) / n];
  /** How far a box reaches from its centre along the line. */
  const edge = (w: number, d: number) => Math.min(w / 2 / Math.max(Math.abs(ux), 1e-6), d / 2 / Math.max(Math.abs(uy), 1e-6));
  const [s, e] = [edge(a.w, a.d) + gap, n - edge(b.w, b.d) - gap];
  return [[ca[0] + ux * s, ca[1] + uy * s, 0], [ca[0] + ux * e, ca[1] + uy * e, 0]];
}
const CALL = reach(CTRL, API);
/** One call for the three controllers: from the plate's edge, level with none of them, to the API server along x. */
const CALL2: [Pt3, Pt3] = [[MGR.x - 0.15, MGR.y + MGR.d - 0.55, 0], [API2.x + API2.w + 0.2, MGR.y + MGR.d - 0.55, 0]];

const LABEL_KEYS = ["api", "deploy", "spec", "status", "controller", "loop", "node", "podName", "cm", "cDeploy", "cJob", "cNode"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

/** The labels `build` was given: `view` reports the card sticker's lines from them. */
let text: Record<string, string> = {};
const label = (k: LabelKey) => text[k] ?? "";
const fill = (k: LabelKey, v: string, param: string) => label(k).replace(`{${param}}`, v);

/** The card's two lines. */
const cardLines = (s: LoopState) => padLines([fill("spec", String(s.desired), "n"), fill("status", String(s.observed), "n")], 2);

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  text = labels;
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });

  // The calls first, so blocks stand over their ends.
  actors.set("call", link(root, ...CALL, { style: "call", cls: "link link--call" }));
  actors.set("call2", link(root, ...CALL2, { style: "call", cls: "link link--call" }));

  /** The API server, wherever it stands: the block with the door. */
  const api = (b: Box, offset: Offset, icon?: "api") => {
    const g = resource(root, { kind: "control-plane", at: b, size: b, ...(icon ? { icon } : {}), sticker: { title: label("api"), offset } });
    door(g, { at: b, d: b.d, x: b.w * 0.33, w: b.w * 0.36, h: b.h * 0.66 });
    return g;
  };
  /** A controller: a block with the control loop on its top. */
  const controller = (b: Box, title: LabelKey, offset: Offset, sub?: string[], anchor?: Pt3) => {
    const g = resource(root, { kind: "control-plane", at: b, size: b, sticker: { title: label(title), ...(sub ? { sub } : {}), ...(anchor ? { anchor } : {}), offset } });
    glyph(g, loopGlyph(b.w * 0.74), { x: b.x + b.w * 0.13, y: b.y + b.d * 0.13, z: b.z + b.h });
    return g;
  };

  // The node plate first: it never overlaps another block, so only the stickers (which belong to the blocks drawn later) can meet it.
  actors.set("node", resource(root, { kind: "node", at: NODE, size: NODE, icon: { id: "node", at: { x: 4.4, y: 4.4 }, size: 0.8 }, sticker: { title: label("node"), offset: [34, 26] } }));

  actors.set("api", api(API, [-40, 36]));
  const card = resource(root, { kind: "controller", cls: "controller card", at: CARD, size: CARD, icon: "deploy" });
  listSticker(card, { anchor: [CARD.x, CARD.y + CARD.d, CARD.z + CARD.h], offset: [-34, -64], title: label("deploy"), lines: 2, widest: fill("spec", "5", "n") });
  actors.set("card", card);
  actors.set("ctrl", controller(CTRL, "controller", [40, -24], [label("loop")]));

  for (const i of DRAW_ORDER) {
    for (const { id, place } of PODS.filter((p) => p.place === i)) {
      const gen = id.startsWith("a") ? "a" : "b";
      const first = place === 0 ? { sticker: { title: fill("podName", TAGS[gen], "id"), offset: [70, -34] as Offset } } : {};
      const g = pod(root, { kind: "pod", at: podAt(place), id, ...first });
      podStatus(g, "ready");
      actors.set(id, g);
    }
  }

  actors.set("api2", api(API2, [-40, 24], "api"));
  // The controller manager wears the control loop, as in lesson 2.1; the control-plane icon is the whole control plane's.
  const mgr = resource(root, { kind: "control-plane", at: MGR, size: MGR, sticker: { title: label("cm"), offset: [40, 30] } });
  glyph(mgr, loopGlyph(1), { x: MGR.x + 4.6, y: MGR.y + 4.6, z: MGR.z + MGR.h });
  actors.set("mgr", mgr);
  // Left to right: Job, Node, Deployment. Job's name hangs below its block and the others stand above theirs: on a phone
  // three names above would cover the API server or cross each other's leaders.
  ([["m-job", "cJob", [-12, 56]], ["m-node", "cNode", [-8, -66]], ["m-deploy", "cDeploy", [12, -44]]] as const).forEach(([id, title, offset], i) => {
    const b = SMALL_AT[i]!;
    const [x, y] = offset[1] > 0 ? [b.x + b.w - 0.06, b.y + b.d - 0.06] : [b.x + 0.06, b.y + 0.06];
    actors.set(id, controller(b, title, [...offset], undefined, [x, y, b.z + b.h]));
  });
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const BASE = ["api", "card", "node"];
const WITH_CTRL = [...BASE, "ctrl", "call"];
const GEN_B = ["b0", "b1", "b2", "b3", "b4"];
const MANAGER = ["mgr", "m-deploy", "m-job", "m-node", "call2", "api2"];
/** What each picture holds. */
const HOLDS: Record<LoopState["picture"], readonly string[]> = {
  intent: BASE,
  loop: WITH_CTRL,
  act: [...WITH_CTRL, "a0", "a1", "a2"],
  broken: WITH_CTRL,
  drift: [...WITH_CTRL, "b0", "b1", "b2"],
  change: [...WITH_CTRL, ...GEN_B],
  everywhere: MANAGER,
  recap: [...WITH_CTRL, ...GEN_B],
};
/** What a picture lights: the one thing, or the group, its step is about. */
const LIGHTS: Partial<Record<LoopState["picture"], readonly string[]>> = {
  intent: ["card"],
  loop: ["ctrl"],
  drift: ["b0", "b1", "b2"],
  change: ["b3", "b4"],
  everywhere: ["m-deploy", "m-job", "m-node"],
};
const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: LoopState): Record<string, ActorView> {
  return Object.fromEntries(
    ACTORS.map((id): [string, ActorView] => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture]?.includes(id) ?? false, ...(id === "card" ? { sub: cardLines(s) } : {}) }]),
  );
}

function render(actors: Map<string, SVGGElement>, s: LoopState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (a.sub) {
      const list = el.querySelector(".sticker");
      if (list) fillList(list, a.sub);
    }
  }
}

/* ---------------------------------------------------------------- the two moves that are the lesson */

/**
 * The gap opens, and then the loop closes it: the Pods leave and the status reads 0 before new ones arrive; the spec
 * reads 5 while three are ready, before the other two arrive. Each is over within a second.
 */
function told(from: LoopState, to: LoopState): readonly Row<LoopState>[] | null {
  if (from.picture === "act" && to.picture === "drift") {
    return [
      ["a0", "a1", "a2"].map((actor, i) => ({ actor, action: "hide", ms: 260, ...(i === 0 ? { set: { picture: "broken", observed: 0 } } : {}) })),
      ["b0", "b1", "b2"].map((actor, i) => ({ actor, action: "show", ms: 380, delay: 200, ...(i === 0 ? { set: { picture: "drift", observed: 3 } } : {}) })),
    ];
  }
  if (from.picture === "drift" && to.picture === "change") {
    return [
      { actor: "card", action: "pulse", ms: 260, set: { desired: 5 } },
      ["b3", "b4"].map((actor, i) => ({ actor, action: "show", ms: 380, delay: 200, ...(i === 0 ? { set: { picture: "change", observed: 5 } } : {}) })),
    ];
  }
  return null;
}

/* ---------------------------------------------------------------- traffic */

const traffic = new WeakMap<SVGGElement, ReturnType<typeof flow>>();
/** On the loop step the controller sends the API server three requests; they stop on their own, or when the step ends. */
function effects(fx: SceneEffects, phase: Phase | null, s: LoopState): void {
  if (phase && s.picture === "loop") return;
  traffic.get(fx.root)?.stop();
  traffic.delete(fx.root);
  if (s.picture !== "loop" || fx.reduced()) return;
  const before = fx.root.querySelector('[data-actor="api"]');
  traffic.set(fx.root, flow(fx.loop, fx.root, { route: CALL, every: 1200, speed: 2.6, count: 3, reduced: fx.reduced, before }));
}

export const scene: SceneScript<LoopState> = { labelKeys: LABEL_KEYS, labelParams: { spec: ["n"], status: ["n"], podName: ["id"] }, build, render, view, effects, ...pictures<LoopState>({ view, told }) };
