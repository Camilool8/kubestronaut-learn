import { app, caption, card, door, floor, glyph, link, lit, pod, podStatus, resource, server, solid, POD_SIZE } from "../../../engine/builders";
import { leftOf, rightOf, seen, type Box, type Offset } from "../../../engine/layout";
import { disc, slotsGlyph } from "../../../engine/outlines";
import { place, setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 0.5 scene: three servers and an app that waits for a place, and Borg, which picks one. Then one server from
 * close up, for the address its apps share; then the parts around one store, as lesson 2.1 draws them.
 */
export interface BorgState {
  picture: "waiting" | "borg" | "ports" | "omega" | "kubernetes" | "pods";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  "many-machines": { picture: "waiting" },
  borg: { picture: "borg" },
  "borg-pain": { picture: "ports" },
  omega: { picture: "omega" },
  inherited: { picture: "kubernetes" },
  "own-address": { picture: "pods" },
  recap: { picture: "kubernetes" },
} satisfies Record<string, BorgState>;

const SYSTEMS: Record<BorgState["picture"], number> = { waiting: 0, borg: 1, ports: 1, omega: 2, kubernetes: 3, pods: 3 };
/** The fact: how many systems Google has built by then. */
export const facts = (s: BorgState) => [{ id: "systems", value: SYSTEMS[s.picture] }];

/* ---------------------------------------------------------------- layout (grid tiles) */

const APP = { w: 1, d: 1, h: 0.62 };
const ROW = [-5.6, 0, 5.6] as const;
const PLATE = 0.36;
const SERVERS = ROW.map((r) => seen(r, 3, { w: 2.7, d: 2.7, h: PLATE })) as [Box, Box, Box];
const APPS = ROW.map((r) => seen(r, 2.8, APP, PLATE)) as [Box, Box, Box];
/** Where the third app waits, from its place on the middle server. */
const WAITING = { x: -2.4, y: -2.4, z: -PLATE };
const BORG = seen(0, -4.6, { w: 2, d: 2, h: 0.9 });

/** One server from close up, its two apps at the back and the network in front. */
const BIG = seen(0, 0.6, { w: 4.8, d: 4.8, h: 0.42 });
const SIDES = [-2, 2] as const;
const PAIR = SIDES.map((a) => seen(a, -0.5, APP, BIG.h)) as [Box, Box];
const CARD = { w: 1, d: 1, h: 0.1 };
const SHARED = seen(0, 1.9, CARD, BIG.h);
const PODS = SIDES.map((a) => seen(a, -0.9, POD_SIZE, BIG.h)) as [Box, Box];
const OWN = SIDES.map((a) => seen(a * 0.75, 1.6, CARD, BIG.h)) as [Box, Box];

const PART = { w: 1.7, d: 1.7, h: 0.6 };
const LEFT = seen(-5.2, 0.5, PART);
const RIGHT = seen(5.2, 0.5, PART);
const STORE = seen(0, 0.5, { w: 1.8, d: 1.8, h: 1 });
const API = seen(0, 0.4, { w: 2.1, d: 1.9, h: 1.4 });
/** The store steps aside, to the right, when the API server takes its place. */
const ASIDE = { x: 2.6, y: -2.6, z: 0 };
/** A point on the floor as it looks: `across` and `down` from the centre. */
const point = (across: number, down: number): Pt3 => {
  const { x, y } = seen(across, down, { w: 0, d: 0, h: 0 });
  return [x, y, 0];
};

const LABEL_KEYS = ["server", "waiting", "borg", "portA", "portB", "address", "scheduler", "store", "api", "pod", "own"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });

  // Borg first: its arrows run in front of it.
  const borg = resource(root, { kind: "control-plane", cls: "borg", at: BORG, size: BORG, sticker: { title: label("borg"), offset: [44, -40], anchor: rightOf(BORG) } });
  glyph(borg, slotsGlyph(1.2), { x: BORG.x + 0.4, y: BORG.y + 0.4, z: BORG.h });
  actors.set("borg", borg);
  ([[-1.6, -2.9, -4.7, 0.3], [0, -2.1, 0, -0.1], [1.6, -2.9, 4.7, 0.3]] as const).forEach(([a, b, c, d], i) => actors.set(`order-${i}`, link(root, point(a, b), point(c, d), { style: "call", cls: "link" })));

  SERVERS.forEach((b, i) =>
    actors.set(`server-${i}`, server(root, { at: b, size: b, ...(i === 0 ? { sticker: { title: label("server"), offset: [-30, 60] as Offset, anchor: [b.x + 0.5, b.y + b.d, PLATE] as Pt3 } } : {}) })),
  );
  APPS.forEach((b, i) => actors.set(`app-${i}`, app(root, { at: b, size: APP })));
  const wait = { ...APPS[1], x: APPS[1].x + WAITING.x, y: APPS[1].y + WAITING.y, z: 0 };
  actors.set("waiting", caption(root, { title: label("waiting"), offset: [44, -44], anchor: rightOf(wait) }));

  actors.set("big", server(root, { at: BIG, size: BIG, sticker: { title: label("server"), offset: [50, 50], anchor: [BIG.x + BIG.w, BIG.y + 3.4, BIG.h] } }));
  PAIR.forEach((b, i) =>
    actors.set(`pair-${i}`, app(root, { at: b, size: APP, sticker: { title: label(i ? "portB" : "portA"), offset: i ? [50, -60] : [-50, -60], anchor: i ? rightOf(b) : leftOf(b) } })),
  );
  actors.set("shared", card(root, { sign: "network", at: SHARED, sticker: { title: label("address"), offset: [-90, 70], anchor: [SHARED.x + 0.05, SHARED.y + 0.95, BIG.h + 0.1] } }));
  PODS.forEach((b, i) => {
    const g = pod(root, { kind: "pod", at: b, id: String(i), ...(i ? {} : { sticker: { title: label("pod"), offset: [-60, -40] as Offset, anchor: leftOf(b) } }) });
    podStatus(g, "ready");
    actors.set(`pod-${i}`, g);
  });
  OWN.forEach((b, i) =>
    actors.set(`own-${i}`, card(root, { sign: "network", at: b, ...(i ? { sticker: { title: label("own"), offset: [70, -50] as Offset, anchor: rightOf(b) } } : {}) })),
  );

  // The parts round one store.
  for (const [id, b, side] of [["sched-left", LEFT, -1], ["sched-right", RIGHT, 1]] as const) {
    const g = resource(root, { kind: "control-plane", at: b, size: b, sticker: { title: label("scheduler"), offset: [24 * side, 60], anchor: side < 0 ? leftOf(b) : rightOf(b) } });
    glyph(g, slotsGlyph(b.w * 0.6), { x: b.x + b.w * 0.2, y: b.y + b.d * 0.2, z: b.h });
    actors.set(id, g);
  }
  const api = resource(root, { kind: "control-plane", at: API, size: API, icon: "api", sticker: { title: label("api"), offset: [-40, -44], anchor: leftOf(API) } });
  door(api, { at: API, d: API.d, x: API.w * 0.33, w: API.w * 0.36, h: API.h * 0.66 });
  actors.set("api", api);
  actors.set("store", solid(root, { kind: "control-plane", cls: "store", at: STORE, h: STORE.h, shape: { ring: disc(STORE.w), w: STORE.w, d: STORE.d }, bands: [0.34, 0.68], sticker: { title: label("store"), offset: [40, -50] } }));
  actors.set("call-left", link(root, point(-3.2, 0.7), point(-2.3, 0.7), { style: "call", cls: "link" }));
  actors.set("call-right", link(root, point(3.2, 0.7), point(2.3, 0.7), { style: "call", cls: "link" }));
  actors.set("call-store", link(root, point(2.3, 0.7), point(3.2, 0.7), { style: "call", cls: "link" }));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const FLEET = ["server-0", "server-1", "server-2", "app-0", "app-1", "app-2"];
const HOLDS: Record<BorgState["picture"], readonly string[]> = {
  waiting: [...FLEET, "waiting"],
  borg: [...FLEET, "borg", "order-0", "order-1", "order-2"],
  ports: ["big", "pair-0", "pair-1", "shared"],
  omega: ["store", "sched-left", "sched-right", "call-left", "call-right"],
  kubernetes: ["store", "sched-left", "api", "call-left", "call-store"],
  pods: ["big", "pod-0", "pod-1", "own-0", "own-1"],
};
const LIGHTS: Record<BorgState["picture"], readonly string[]> = {
  waiting: ["app-1"],
  borg: ["borg"],
  ports: ["shared"],
  omega: ["store"],
  kubernetes: ["api"],
  pods: ["own-0", "own-1"],
};
const ACTORS = [...new Set(Object.values(HOLDS).flat())];
const HOME = { x: 0, y: 0, z: 0 };

function view(s: BorgState): Record<string, ActorView> {
  const p = s.picture;
  const at = (id: string) => (id === "app-1" ? { at: p === "waiting" ? WAITING : HOME } : id === "store" ? { at: p === "kubernetes" ? ASIDE : HOME } : {});
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[p].includes(id) ? 1 : 0, lit: LIGHTS[p].includes(id), ...at(id) }]));
}

function render(actors: Map<string, SVGGElement>, s: BorgState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    if (a.at) place(el, a.at);
    lit(el, !!a.lit);
  }
}

export const scene: SceneScript<BorgState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<BorgState>({ view }) };
