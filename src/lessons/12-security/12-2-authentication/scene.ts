import { app, caption, chip, door, floor, laptop, link, lit, resource, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import type { IconId } from "../../../engine/shapes";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 12.2 scene: a caller at the left, the API server in the middle, and at the right the card with the name that the API server gives to the caller.
 * The proof is a gold key: a certificate, or a token from a login service.
 */
export interface CallerState {
  picture: "people" | "cert" | "stolen" | "login" | "leave" | "nobody";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  people: { picture: "people" },
  cert: { picture: "cert" },
  stolen: { picture: "stolen" },
  login: { picture: "login" },
  leave: { picture: "leave" },
  nobody: { picture: "nobody" },
  recap: { picture: "login" },
} satisfies Record<string, CallerState>;

type Picture = CallerState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  people: ["api", "sa", "none", "knows-sa", "name-api", "name-sa", "name-user"],
  cert: ["kubectl", "key", "asks", "api", "gives", "card", "name-kubectl", "name-cert", "name-api", "name-ana"],
  stolen: ["laptop", "key", "asks", "api", "gives", "card", "name-stolen", "name-cert-year", "name-ana-low", "stamp-stop"],
  login: ["kubectl", "login", "gets", "key", "asks", "api", "gives", "card", "name-login", "name-token", "name-api", "name-ana"],
  leave: ["kubectl", "login", "gets", "api", "name-login-left", "name-kubectl", "name-api", "stamp-none"],
  nobody: ["laptop", "asks", "api", "gives", "card", "name-visitor", "name-api", "name-anon"],
};
const LIGHTS: Record<Picture, string> = { people: "none", cert: "key", stolen: "key", login: "login", leave: "login", nobody: "card" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const API = seen(1.2, 0.8, { w: 2.4, d: 2.4, h: 1.2 });
const CALLER = seen(-5.6, 0.8, { w: 1.7, d: 1.7, h: 0.7 });
const LAPTOP = seen(-5.6, 0.8, { w: 1.9, d: 1.5, h: 0.14 });
const LOGIN = seen(-2, -5, { w: 1.7, d: 1.7, h: 0.7 });
const SA = seen(-4.4, 0.8, { w: 1.7, d: 1.7, h: 0.5 });
const NONE = seen(6, 0.8, { w: 1.3, d: 1.3, h: 1 });
const KEY = seen(-2.6, -1.3, { w: 0, d: 0, h: 0 });
const CARD = seen(5.8, 0.4, { w: 0, d: 0, h: 0 });

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["api", "sa", "stored", "user", "noObj", "kubectl", "cert", "cn", "year", "ana", "dev", "stolen", "login", "knows", "asks", "token", "short", "left", "noToken", "visitor", "anon", "nobody", "stop"] as const;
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
  const gone = (id: string, b: Box) => actors.set(id, resource(root, { kind: "ghost", at: b, size: b }));
  const seal = (id: string, text: LabelKey, at: Pt3) => actors.set(id, stamp(root, { at, text: label(text) }));
  const block = (id: string, b: Box, icon: IconId, kind: "controller" | "network" | "config" = "controller") => actors.set(id, resource(root, { kind, at: b, size: b, icon }));
  const api = resource(root, { kind: "control-plane", at: API, size: API, icon: "api" });
  door(api, { at: API, d: API.d, x: 0.5, w: 0.7, h: API.h * 0.6 });
  actors.set("api", api);
  text("name-api", "api", [], below(API), [30, 50]);

  // Programs are objects in the cluster, and people are not.
  block("sa", SA, "sa", "config");
  text("name-sa", "sa", ["stored"], above(SA), [-20, -50]);
  actors.set("knows-sa", link(root, point(-2.8, 0.8), point(-0.8, 0.8), { style: "selector", cls: "link link--match" }));
  gone("none", NONE);
  text("name-user", "user", ["noObj"], above(NONE), [10, -50]);

  // The caller and its proof.
  actors.set("kubectl", app(root, { at: CALLER, size: CALLER }));
  text("name-kubectl", "kubectl", [], below(CALLER), [-40, 50]);
  actors.set("laptop", laptop(root, { at: LAPTOP, size: LAPTOP }));
  const foot: Pt3 = [LAPTOP.x + 0.6, LAPTOP.y + LAPTOP.d, 0];
  text("name-stolen", "stolen", [], foot, [-10, 50]);
  text("name-visitor", "visitor", [], foot, [-10, 50]);
  actors.set("key", chip(root, { look: "token", at: { x: KEY.x, y: KEY.y, z: 0 } }));
  const tip: Pt3 = [KEY.x + 0.2, KEY.y + 0.1, 0.1];
  text("name-cert", "cert", ["cn"], tip, [-30, -80]);
  text("name-cert-year", "cert", ["year"], tip, [-30, -80]);
  text("name-token", "token", ["short"], [KEY.x + 0.5, KEY.y + 0.5, 0], [-30, 80]);
  call("asks", point(-3.8, 0.8), point(-1, 0.8));

  // The name that the API server gives to the caller.
  actors.set("card", chip(root, { look: "identity", at: { x: CARD.x - 0.4, y: CARD.y - 0.4, z: 0 } }));
  call("gives", point(3.4, 0.6), point(4.8, 0.6));
  text("name-ana", "ana", ["dev"], [CARD.x, CARD.y, 0.1], [0, -70]);
  text("name-ana-low", "ana", ["dev"], [CARD.x + 0.3, CARD.y + 0.3, 0], [10, 60]);
  text("name-anon", "anon", ["nobody"], [CARD.x, CARD.y, 0.1], [-40, -70]);

  // A login service that knows the people.
  actors.set("login", app(root, { at: LOGIN, size: LOGIN }));
  text("name-login", "login", ["asks"], above(LOGIN), [30, -40]);
  text("name-login-left", "login", ["left"], above(LOGIN), [30, -40]);
  call("gets", point(-3.4, -3.7), point(-4.8, -1.4));
  seal("stamp-stop", "stop", point(1.2, -5.6));
  seal("stamp-none", "noToken", point(-6, -3.4));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: CallerState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: CallerState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
  }
}

export const scene: SceneScript<CallerState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<CallerState>({ view }) };
