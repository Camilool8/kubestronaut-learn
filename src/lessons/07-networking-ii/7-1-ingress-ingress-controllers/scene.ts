import { caption, floor, glyph, laptop, link, lit, pod, podStatus, resource, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { splitGlyph } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 7.1 scene: your laptop calls two Services, web and api. First with a load balancer for each, then through one address:
 * an Ingress with the rules, and an Ingress controller, a Pod that reads them and sends each call on.
 */
export interface IngressState {
  picture: "doors" | "rules" | "sorted" | "https" | "frozen";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  doors: { picture: "doors" },
  rules: { picture: "rules" },
  controller: { picture: "sorted" },
  https: { picture: "https" },
  frozen: { picture: "frozen" },
  recap: { picture: "sorted" },
} satisfies Record<string, IngressState>;

type Picture = IngressState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  doors: ["laptop", "name-laptop", "to-lb1", "to-lb2", "lb-1", "lb-2", "name-lb1", "name-lb2", "lb1-web", "lb2-api", "svc-web", "svc-api", "name-web", "name-api"],
  rules: ["laptop", "stops", "gone", "name-gone", "ing", "name-ing", "svc-web", "svc-api", "name-web", "name-api"],
  sorted: ["laptop", "enters", "pod-door", "name-door", "ing", "name-ing", "reads", "to-web", "to-api", "svc-web", "svc-api", "name-web", "name-api"],
  https: ["laptop", "name-https", "name-http", "enters", "pod-door", "name-door", "secret", "name-secret", "gives", "to-web", "svc-web", "name-web"],
  frozen: ["laptop", "enters", "pod-door", "name-door", "ing", "name-ing-short", "stamp", "reads", "to-web", "to-api", "svc-web", "svc-api", "name-web", "name-api"],
};
const LIGHTS: Record<Picture, string> = { doors: "lb-1", rules: "ing", sorted: "pod-door", https: "secret", frozen: "ing" };

/** The fact: the addresses that the outside can call. */
const COUNT: Record<Picture, number> = { doors: 2, rules: 0, sorted: 1, https: 1, frozen: 1 };
export const facts = (s: IngressState) => [{ id: "addresses", value: COUNT[s.picture] }];

/* ---------------------------------------------------------------- layout (grid tiles) */

const LAPTOP = seen(-7.6, 0, { w: 2, d: 1.6, h: 0.16 });
const LBS = [-3, 3].map((down) => seen(-0.8, down, { w: 1.4, d: 1.4, h: 0.6 }));
const DOOR = seen(-0.8, -0.6, { w: 1.2, d: 1.4, h: 1.15 });
const SVCS = [-3, 3].map((down) => seen(5.8, down, { w: 1.7, d: 1.45, h: 0.5 }));
const BELOW = seen(-0.8, 5.6, { w: 1.7, d: 1.7, h: 0.5 });

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["laptop", "https", "http", "lb1", "lb1Ip", "lb2", "lb2Ip", "web", "api", "gone", "ing", "rootRule", "apiRule", "door", "doorIp", "secret", "secretSub", "frozen"] as const;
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

  // A load balancer for each Service.
  call("to-lb1", point(-5.4, -0.6), point(-2.6, -2.4));
  call("to-lb2", point(-5.4, 0.6), point(-2.6, 2.4));
  LBS.forEach((b, i) => {
    call(i ? "lb2-api" : "lb1-web", point(0.9, i ? 3 : -3), point(3.9, i ? 3 : -3));
    const lb = resource(root, { kind: "network", at: b, size: b });
    glyph(lb, splitGlyph(1), { x: b.x + 0.2, y: b.y + 0.2, z: b.h });
    actors.set(`lb-${i + 1}`, lb);
  });
  text("name-lb1", "lb1", ["lb1Ip"], above(LBS[0]!), [-20, -60]);
  text("name-lb2", "lb2", ["lb2Ip"], below(LBS[1]!), [-10, 60]);

  // One address for both: the Ingress has the rules, and the controller reads them.
  call("stops", point(-5.4, -0.3), point(-2.5, -0.5));
  call("enters", point(-5.4, -0.3), point(-2.5, -0.5));
  call("to-web", point(0.9, -1.2), point(3.9, -2.7));
  call("to-api", point(0.9, 0.2), point(3.9, 2.3));
  call("reads", point(-0.8, 3.7), point(-0.8, 1.6));
  call("gives", point(-0.8, 3.7), point(-0.8, 1.6));
  actors.set("laptop", laptop(root, { at: LAPTOP, size: LAPTOP }));
  text("name-laptop", "laptop", [], [LAPTOP.x + 0.6, LAPTOP.y + LAPTOP.d, 0], [-20, 40]);
  // The call is closed on its way to the controller, and plain after it.
  text("name-https", "https", [], point(-4.2, -0.3), [-20, 44]);
  text("name-http", "http", [], point(2.4, -1.95), [14, 50]);
  actors.set("gone", resource(root, { kind: "ghost", at: DOOR, size: DOOR }));
  text("name-gone", "gone", [], above(DOOR), [0, -60]);
  actors.set("pod-door", pod(root, { kind: "pod-alt", at: DOOR, size: DOOR, id: "door" }));
  text("name-door", "door", ["doorIp"], above(DOOR), [-4, -60]);
  SVCS.forEach((b, i) => actors.set(i ? "svc-api" : "svc-web", resource(root, { kind: "network", at: b, size: b, icon: "svc" })));
  text("name-web", "web", [], above(SVCS[0]!), [0, -56]);
  text("name-api", "api", [], below(SVCS[1]!), [0, 56]);
  actors.set("ing", resource(root, { kind: "network", at: BELOW, size: BELOW, icon: "ing" }));
  const side: Pt3 = [BELOW.x + 0.1, BELOW.y + BELOW.d - 0.1, 0.2];
  text("name-ing", "ing", ["rootRule", "apiRule"], side, [-70, 20]);
  text("name-ing-short", "ing", [], side, [-70, 20]);
  actors.set("secret", resource(root, { kind: "config", at: BELOW, size: BELOW, icon: "secret" }));
  text("name-secret", "secret", ["secretSub"], side, [-70, 20]);
  actors.set("stamp", stamp(root, { at: point(2.4, 6.4, 0.2), text: label("frozen") }));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: IngressState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: IngressState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<IngressState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<IngressState>({ view }) };
