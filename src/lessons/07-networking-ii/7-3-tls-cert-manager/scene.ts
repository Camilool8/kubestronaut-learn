import { caption, floor, glyph, laptop, link, lit, pod, podStatus, resource, server, solid, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { loopGlyph, note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 7.3 scene: the way in of 7.1 with its certificate in a Secret. The certificate runs out; then cert-manager comes, a
 * controller that reads an Issuer and a Certificate, gets the certificate signed, writes the Secret, and does it again in time.
 */
export interface CertState {
  picture: "expires" | "manager" | "issuer" | "certificate" | "renews" | "ingress" | "served";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  expires: { picture: "expires" },
  manager: { picture: "manager" },
  issuer: { picture: "issuer" },
  certificate: { picture: "certificate" },
  renews: { picture: "renews" },
  ingress: { picture: "ingress" },
  recap: { picture: "served" },
} satisfies Record<string, CertState>;

type Picture = CertState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  expires: ["laptop", "name-laptop", "enters", "pod-door", "name-door", "gives", "secret", "name-old", "stamp-old"],
  manager: ["ctrl", "name-ctrl", "sheet-issuer", "sheet-cert", "name-issuer", "name-cert", "issuer-in", "cert-in"],
  issuer: ["ctrl", "name-ctrl", "sheet-issuer", "name-issuer-ca", "issuer-in", "ca", "name-ca", "request", "signed"],
  certificate: ["ctrl", "name-ctrl", "sheet-cert", "name-cert-long", "cert-in", "writes", "secret", "name-new"],
  renews: ["ctrl", "name-ctrl", "ca", "name-ca", "request", "signed", "writes", "secret", "name-new", "stamp-new"],
  ingress: ["ing", "name-ing", "makes", "sheet-cert", "name-cert-made", "cert-in", "ctrl", "name-ctrl", "writes", "secret", "name-secret"],
  served: ["laptop", "name-laptop", "enters", "pod-door", "name-door", "gives", "secret", "name-new", "writes", "ctrl", "name-ctrl"],
};
const LIGHTS: Record<Picture, string> = { expires: "secret", manager: "ctrl", issuer: "sheet-issuer", certificate: "sheet-cert", renews: "secret", ingress: "ing", served: "secret" };

/** The fact: the days that the certificate in the Secret is still good. */
const COUNT: Record<Picture, number> = { expires: 0, manager: 0, issuer: 0, certificate: 90, renews: 90, ingress: 90, served: 90 };
export const facts = (s: CertState) => [{ id: "days", value: COUNT[s.picture] }];

/* ---------------------------------------------------------------- layout (grid tiles) */

const PAPER = note(1.8);
const sheet = (across: number, down: number): Box => seen(across, down, { w: PAPER.w, d: PAPER.d, h: 0.1 });
/** Four places round the middle, and the laptop on the left; each step fills the ones it needs. */
const LAPTOP = seen(-7.6, -1.8, { w: 2, d: 1.6, h: 0.16 });
const DOOR = seen(-1, -1.8, { w: 1.2, d: 1.4, h: 1.15 });
const ING = seen(-1, -1.8, { w: 1.7, d: 1.7, h: 0.5 });
const SECRET = seen(-1, 5.8, { w: 1.7, d: 1.7, h: 0.5 });
const CTRL = seen(5.6, 5.8, { w: 1.8, d: 1.8, h: 0.6 });
const ISSUER = sheet(-1, 5.8);
const CERT = sheet(5.6, -1.8);
const CA = seen(5.6, -1.8, { w: 1.6, d: 1.6, h: 1 });

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["laptop", "door", "secret", "old", "fresh", "expired", "renewed", "ctrl", "issuer", "issuerSub", "issuerCa", "cert", "certSub", "certHost", "certSecret", "made", "ca", "caSub", "ing", "ingSub"] as const;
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

  // The way in, with its certificate.
  call("enters", point(-5.4, -1.8), point(-2.7, -1.8));
  call("gives", point(-1, 3), point(-1, 0.4));
  actors.set("laptop", laptop(root, { at: LAPTOP, size: LAPTOP }));
  text("name-laptop", "laptop", [], [LAPTOP.x + 0.6, LAPTOP.y + LAPTOP.d, 0], [-20, 40]);
  actors.set("pod-door", pod(root, { kind: "pod-alt", at: DOOR, size: DOOR, id: "door" }));
  text("name-door", "door", [], above(DOOR), [-4, -60]);
  actors.set("secret", resource(root, { kind: "config", at: SECRET, size: SECRET, icon: "secret" }));
  const side: Pt3 = [SECRET.x + 0.1, SECRET.y + SECRET.d - 0.1, 0.2];
  text("name-old", "secret", ["old"], side, [-70, 20]);
  text("name-new", "secret", ["fresh"], side, [-70, 20]);
  text("name-secret", "secret", [], side, [-70, 20]);
  actors.set("stamp-old", stamp(root, { at: point(2.6, 6.4, 0.2), text: label("expired") }));
  actors.set("stamp-new", stamp(root, { at: point(-1, 1.9, 0.2), text: label("renewed") }));

  // cert-manager, and what it reads.
  call("issuer-in", point(0.8, 5.8), point(3.6, 5.8));
  call("cert-in", point(5.6, 0.2), point(5.6, 2.6));
  call("writes", point(3.6, 5.8), point(0.8, 5.8));
  call("request", point(5.1, 2.7), point(5.1, 0.4));
  call("signed", point(6.1, 0.4), point(6.1, 2.7));
  call("makes", point(0.8, -1.8), point(3.6, -1.8));
  const ctrl = resource(root, { kind: "controller", at: CTRL, size: CTRL });
  glyph(ctrl, loopGlyph(1.1), { x: CTRL.x + 0.35, y: CTRL.y + 0.35, z: CTRL.h });
  actors.set("ctrl", ctrl);
  text("name-ctrl", "ctrl", [], below(CTRL), [0, 56]);
  paper("sheet-issuer", ISSUER);
  paper("sheet-cert", CERT);
  const left: Pt3 = [ISSUER.x + 0.2, ISSUER.y + ISSUER.d - 0.2, 0.1];
  text("name-issuer", "issuer", ["issuerSub"], left, [-60, 20]);
  text("name-issuer-ca", "issuer", ["issuerCa"], left, [-60, 20]);
  const top: Pt3 = [CERT.x + 0.3, CERT.y + 0.3, 0.1];
  text("name-cert", "cert", ["certSub"], top, [0, -56]);
  text("name-cert-long", "cert", ["certHost", "certSecret"], top, [0, -56]);
  text("name-cert-made", "cert", ["made"], top, [0, -56]);
  actors.set("ca", server(root, { at: CA, size: CA }));
  text("name-ca", "ca", ["caSub"], [CA.x + 0.2, CA.y + 0.2, 1], [0, -60]);
  actors.set("ing", resource(root, { kind: "network", at: ING, size: ING, icon: "ing" }));
  text("name-ing", "ing", ["ingSub"], above(ING), [-20, -60]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: CertState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: CertState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<CertState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<CertState>({ view }) };
