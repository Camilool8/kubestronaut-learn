import { app, caption, chip, chipSize, container, floor, link, lit, pod, podStatus, POD_SIZE, resource, rim, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 7.5 scene: the call from api to db. It is plain text, then both sides show a certificate, then proxies do that work: beside each
 * app, in its Pod, or one for a whole node. Last, the network plugin encrypts the way between two nodes.
 */
export interface MeshState {
  picture: "plain" | "mtls" | "mesh" | "sidecar" | "ambient" | "without";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  plain: { picture: "plain" },
  mtls: { picture: "mtls" },
  mesh: { picture: "mesh" },
  sidecar: { picture: "sidecar" },
  ambient: { picture: "ambient" },
  without: { picture: "without" },
  recap: { picture: "mesh" },
} satisfies Record<string, MeshState>;

type Picture = MeshState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  plain: ["pod-api", "pod-db", "name-api", "name-db", "api-db", "stamp-plain"],
  mtls: ["pod-api", "pod-db", "name-api", "name-db", "api-db", "card-api", "card-db", "name-card", "stamp-closed"],
  mesh: ["pod-far-api", "pod-far-db", "name-far-api", "name-far-db", "proxy-1", "proxy-2", "name-proxy-1", "api-proxy", "proxies", "proxy-db", "control", "name-control", "to-proxy-1", "to-proxy-2"],
  sidecar: ["pod-open-1", "pod-open-2", "app-1", "app-2", "side-1", "side-2", "name-open-1", "name-open-2", "name-app-1", "name-side-1", "name-side-2", "open-1-2"],
  ambient: ["node-1", "node-2", "pod-n1", "pod-n2", "pod-n3", "pod-n4", "name-n1", "name-n4", "nodeproxy-1", "nodeproxy-2", "name-np-1", "name-np-2", "between"],
  without: ["node-1", "node-2", "pod-n1", "pod-n4", "name-n1", "name-n4", "plugin-1", "plugin-2", "name-pl-1", "name-pl-2", "between", "stamp-between"],
};
const LIGHTS: Record<Picture, string> = { plain: "pod-db", mtls: "card-api", mesh: "proxy-1", sidecar: "side-1", ambient: "nodeproxy-1", without: "plugin-1" };

/** The fact: the proxies in the picture. */
const COUNT: Record<Picture, number> = { plain: 0, mtls: 0, mesh: 2, sidecar: 2, ambient: 2, without: 0 };
export const facts = (s: MeshState) => [{ id: "proxies", value: COUNT[s.picture] }];

/* ---------------------------------------------------------------- layout (grid tiles) */

const POD = { w: 1.05, d: 1.25, h: 1 };
const API = seen(-5, 0, POD);
const DB = seen(5, 0, POD);
const CARD = chipSize("identity");
const CARDS = [seen(-5, 4, CARD), seen(5, 4, CARD)];
/** With the mesh, four things stand in one line. */
const PROXY = { w: 1.2, d: 1.2, h: 0.7 };
const PROXIES = [seen(-2, 0, PROXY), seen(2, 0, PROXY)];
const CONTROL = seen(0, -6, { w: 1.5, d: 1.5, h: 0.8 });
const FAR_API = seen(-6.2, 0, POD);
const FAR_DB = seen(6.2, 0, POD);
/** A Pod seen from the inside: a tray, with the app and its sidecar in it. */
const TRAY = { w: 3.2, d: 3.2, h: 0.35 };
const TRAYS = [seen(-4.1, 0, TRAY), seen(4.1, 0, TRAY)];
const INSIDE = { w: 1.05, d: 1.05, h: 0.9 };
const APPS = [seen(-5.4, 0, INSIDE, TRAY.h), seen(5.4, 0, INSIDE, TRAY.h)];
const SIDES = [seen(-2.7, 0, INSIDE, TRAY.h), seen(2.7, 0, INSIDE, TRAY.h)];
const PLATE = { w: 3.6, d: 3.6, h: 0.3 };
const NODES = [seen(-4.2, 0.6, PLATE), seen(4.2, 0.6, PLATE)];
const STANDS = [[-6, 0], [-4.2, 1.6], [4.2, 1.6], [6, 0]].map(([a, b]) => seen(a!, b!, POD_SIZE, PLATE.h));
const PLUG = { w: 1.05, d: 1.05, h: 0.6 };
const PLUGS = [seen(-2.9, -0.9, PLUG, PLATE.h), seen(2.9, -0.9, PLUG, PLATE.h)];

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["api", "db", "readable", "closed", "cert", "proxy", "mesh", "meshSub", "app", "node", "plugin"] as const;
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
  call("api-db", point(-3.6, 0), point(3.6, 0));
  call("api-proxy", point(-4.9, 0), point(-3.3, 0));
  call("proxies", point(-0.8, 0), point(0.8, 0));
  call("proxy-db", point(3.2, 0), point(4.8, 0));
  call("to-proxy-1", point(-0.7, -4.2), point(-1.6, -2.6));
  call("to-proxy-2", point(0.7, -4.2), point(1.6, -2.6));
  actors.set("control", app(root, { at: CONTROL, size: CONTROL }));
  text("name-control", "mesh", ["meshSub"], above(CONTROL), [10, -50]);

  const make = (id: string, b: Box) => actors.set(`pod-${id}`, pod(root, { kind: "pod", at: b, size: b, id }));
  make("api", API);
  make("db", DB);
  text("name-api", "api", [], above(API), [-10, -56]);
  text("name-db", "db", [], above(DB), [10, -56]);
  CARDS.forEach((b, i) => actors.set(i ? "card-db" : "card-api", chip(root, { look: "identity", at: b })));
  actors.set("stamp-plain", stamp(root, { at: point(0, -2.6, 0.2), text: label("readable") }));
  actors.set("stamp-closed", stamp(root, { at: point(0, -2.6, 0.2), text: label("closed") }));
  text("name-card", "cert", [], [CARDS[0]!.x + 0.2, CARDS[0]!.y + CARDS[0]!.d, 0], [-10, 50]);

  // The mesh: a proxy beside each app.
  make("far-api", FAR_API);
  make("far-db", FAR_DB);
  text("name-far-api", "api", [], below(FAR_API), [-10, 56]);
  text("name-far-db", "db", [], below(FAR_DB), [10, 56]);
  PROXIES.forEach((b, i) => {
    actors.set(`proxy-${i + 1}`, app(root, { at: b, size: b }));
  });
  text("name-proxy-1", "proxy", [], below(PROXIES[0]!), [-10, 70]);

  // In its Pod: a sidecar.
  call("open-1-2", point(-0.7, 0, TRAY.h), point(0.7, 0, TRAY.h));
  TRAYS.forEach((b, i) => {
    const tray = pod(root, { kind: "pod", at: b, size: b, id: `open-${i + 1}`, icon: { at: { x: b.w - 0.75, y: b.d - 0.75 }, size: 0.55 } });
    rim(tray, b);
    actors.set(`pod-open-${i + 1}`, tray);
    text(`name-open-${i + 1}`, i ? "db" : "api", [], below(b), [i ? 20 : -20, 50]);
  });
  for (const [i, b] of APPS.entries()) actors.set(`app-${i + 1}`, container(root, { at: b, size: b }));
  for (const [i, b] of SIDES.entries()) {
    actors.set(`side-${i + 1}`, container(root, { at: b, size: b }));
    text(`name-side-${i + 1}`, "proxy", [], above(b), [i ? 10 : -10, -56]);
  }
  text("name-app-1", "app", [], above(APPS[0]!), [-20, -56]);

  // One for each node.
  NODES.forEach((b, i) => actors.set(`node-${i + 1}`, resource(root, { kind: "node", at: b, size: b, icon: { id: "node", at: { x: 2.8, y: 2.8 }, size: 0.65 } })));
  call("between", point(-1.8, -0.9, PLATE.h), point(1.8, -0.9, PLATE.h));
  PLUGS.forEach((b, i) => {
    actors.set(`nodeproxy-${i + 1}`, app(root, { at: b, size: b }));
    actors.set(`plugin-${i + 1}`, app(root, { at: b, size: b }));
    text(`name-np-${i + 1}`, "proxy", i ? [] : ["node"], above(b), [i ? 20 : -20, -70]);
    text(`name-pl-${i + 1}`, "plugin", [], above(b), [i ? 20 : -20, -70]);
  });
  STANDS.forEach((b, i) => make(`n${i + 1}`, b));
  text("name-n1", "api", [], below(STANDS[0]!), [-10, 90]);
  text("name-n4", "db", [], below(STANDS[3]!), [10, 90]);
  actors.set("stamp-between", stamp(root, { at: point(0, -4.6, 0.2), text: label("closed") }));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: MeshState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: MeshState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<MeshState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<MeshState>({ view }) };
