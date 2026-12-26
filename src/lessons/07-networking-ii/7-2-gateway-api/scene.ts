import { caption, chip, chipSize, floor, glyph, laptop, link, lit, pod, podStatus, resource, solid } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { loopGlyph, note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 7.2 scene: the one Ingress of 7.1 is now two sheets, the Gateway of the platform team and the HTTPRoute of the app
 * team. A controller makes the way in from the first, and the second sends the calls on: to one Service, then to two.
 */
export interface GatewayState {
  picture: "split" | "install" | "gateway" | "route" | "weights";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  split: { picture: "split" },
  install: { picture: "install" },
  gateway: { picture: "gateway" },
  route: { picture: "route" },
  weights: { picture: "weights" },
  recap: { picture: "route" },
} satisfies Record<string, GatewayState>;

type Picture = GatewayState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  split: ["person-1", "person-2", "name-person1", "name-person2", "writes-1", "writes-2", "sheet-gw-1", "sheet-route-1", "name-gw-1", "name-route-1", "joins-1"],
  install: ["sheet-class", "name-class", "class-ctrl", "ctrl", "name-ctrl"],
  gateway: ["laptop", "name-laptop", "enters", "pod-door", "name-door-ip", "ctrl", "name-ctrl", "makes", "sheet-gw-2", "name-gw-2", "asks"],
  route: ["laptop", "name-laptop", "enters", "pod-door", "name-door", "to-web", "svc-web", "name-web", "sheet-gw-3", "name-gw-3", "sheet-route-3", "name-route-3", "joins-3"],
  weights: ["laptop", "name-laptop", "enters", "pod-door", "name-door", "to-v1", "to-v2", "svc-v1", "svc-v2", "name-v1", "name-v2", "sheet-gw-3", "name-route-w"],
};
const LIGHTS: Record<Picture, string> = { split: "sheet-route-1", install: "ctrl", gateway: "sheet-gw-2", route: "sheet-route-3", weights: "sheet-gw-3" };

/** The fact: the routes that belong to the Gateway. */
const COUNT: Record<Picture, number> = { split: 0, install: 0, gateway: 0, route: 1, weights: 1 };
export const facts = (s: GatewayState) => [{ id: "routes", value: COUNT[s.picture] }];

/** The shares of the two Services, lines 23 and 24 of the manifest. */
export const codeLines = (s: GatewayState): Record<number, string> =>
  s.picture === "weights" ? { 23: "    - { name: web, port: 80, weight: 90 }", 24: "    - { name: web-v2, port: 80, weight: 10 }" } : {};

/* ---------------------------------------------------------------- layout (grid tiles) */

const PAPER = note(1.8);
const sheet = (across: number, down: number): Box => seen(across, down, { w: PAPER.w, d: PAPER.d, h: 0.1 });
const CARD = chipSize("identity");
const PEOPLE = [-3, 3].map((down) => seen(-4.6, down, CARD));
const PAIR = [-3, 3].map((down) => sheet(2.6, down));
const CLASS = sheet(-1, -1);
const LAPTOP = seen(-7.6, -1, { w: 2, d: 1.6, h: 0.16 });
const DOOR = seen(-1, -1, { w: 1.2, d: 1.4, h: 1.15 });
const CTRL = seen(5.6, -1, { w: 1.8, d: 1.8, h: 0.6 });
const WEB = seen(5.6, -1, { w: 1.7, d: 1.45, h: 0.5 });
const TWO = [-3.6, 2].map((down) => seen(5.8, down, { w: 1.7, d: 1.45, h: 0.5 }));
const GW_FOR_CTRL = sheet(5.6, 5);
const GW = sheet(-1, 5);
const ROUTE = sheet(5.6, 5);

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["laptop", "platform", "apps", "gw", "gwSub", "route", "routeSub", "cls", "clsSub", "ctrl", "door", "doorIp", "web", "v1", "v1Share", "v2", "v2Share", "shares"] as const;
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
  const paper = (id: string, b: Box) => actors.set(id, solid(root, { kind: "chip", cls: "chip", at: b, h: b.h, shape: PAPER, marks: PAPER.marks }));

  const corner = (b: Box): Pt3 => [b.x + 0.2, b.y + b.d - 0.2, b.h];
  const edge = (b: Box): Pt3 => [b.x + b.w - 0.2, b.y + b.d - 0.4, b.h];

  // Two people, two sheets: the way in, and what is behind it.
  PEOPLE.forEach((b, i) => {
    const down = i ? 3 : -3;
    call(`writes-${i + 1}`, point(-3, down), point(0.7, down));
    actors.set(`person-${i + 1}`, chip(root, { look: "identity", at: b }));
    text(`name-person${i + 1}`, i ? "apps" : "platform", [], i ? below(b) : above(b), [-20, i ? 56 : -56]);
  });
  call("joins-1", point(2.6, 1.3), point(2.6, -1.3));
  paper("sheet-gw-1", PAIR[0]!);
  paper("sheet-route-1", PAIR[1]!);
  text("name-gw-1", "gw", ["gwSub"], [PAIR[0]!.x + PAIR[0]!.w - 0.3, PAIR[0]!.y + 0.3, 0.1], [50, -40]);
  text("name-route-1", "route", ["routeSub"], edge(PAIR[1]!), [50, 40]);

  // The controller that somebody installs, and the class that names it.
  call("class-ctrl", point(0.8, -1), point(3.6, -1));
  paper("sheet-class", CLASS);
  text("name-class", "cls", ["clsSub"], corner(CLASS), [-20, 60]);
  const ctrl = resource(root, { kind: "controller", at: CTRL, size: CTRL });
  glyph(ctrl, loopGlyph(1.1), { x: CTRL.x + 0.35, y: CTRL.y + 0.35, z: CTRL.h });
  actors.set("ctrl", ctrl);
  text("name-ctrl", "ctrl", [], above(CTRL), [4, -70]);

  // The way in, made from the Gateway.
  call("asks", point(5.6, 3.3), point(5.6, 1.2));
  call("makes", point(3.6, -1), point(0.8, -1));
  call("enters", point(-5.4, -1), point(-2.7, -1));
  actors.set("laptop", laptop(root, { at: LAPTOP, size: LAPTOP }));
  text("name-laptop", "laptop", [], [LAPTOP.x + 0.6, LAPTOP.y + LAPTOP.d, 0], [-20, 40]);
  actors.set("pod-door", pod(root, { kind: "pod-alt", at: DOOR, size: DOOR, id: "door" }));
  text("name-door", "door", [], above(DOOR), [-4, -76]);
  text("name-door-ip", "door", ["doorIp"], above(DOOR), [-4, -76]);
  paper("sheet-gw-2", GW_FOR_CTRL);
  text("name-gw-2", "gw", ["gwSub"], corner(GW_FOR_CTRL), [-60, 20]);

  // The route joins the Gateway, and the calls go on.
  call("to-web", point(0.8, -1), point(3.7, -1));
  call("to-v1", point(0.8, -1.4), point(3.9, -3.2));
  call("to-v2", point(0.8, -0.4), point(3.9, 1.4));
  actors.set("svc-web", resource(root, { kind: "network", at: WEB, size: WEB, icon: "svc" }));
  text("name-web", "web", [], above(WEB), [0, -66]);
  TWO.forEach((b, i) => actors.set(`svc-v${i + 1}`, resource(root, { kind: "network", at: b, size: b, icon: "svc" })));
  text("name-v1", "v1", ["v1Share"], above(TWO[0]!), [0, -56]);
  text("name-v2", "v2", ["v2Share"], below(TWO[1]!), [0, 56]);
  call("joins-3", point(3.8, 5), point(0.8, 5));
  paper("sheet-gw-3", GW);
  paper("sheet-route-3", ROUTE);
  text("name-gw-3", "gw", [], corner(GW), [-60, 20]);
  text("name-route-3", "route", ["routeSub"], corner(ROUTE), [-10, 50]);
  text("name-route-w", "route", ["shares"], corner(GW), [-60, 20]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: GatewayState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: GatewayState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<GatewayState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<GatewayState>({ view }) };
