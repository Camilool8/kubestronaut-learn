import { app, caption, door, floor, glyph, link, lit, resource, solid, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { note, shieldGlyph } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 14.5 scene: the kubelet and the API server show each other a certificate, the white card. The cluster CA signed both.
 * Then the three CAs, what happens after a year, and the renewal.
 */
export interface PkiState {
  picture: "both" | "ca" | "key" | "three" | "year" | "late" | "renew";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  both: { picture: "both" },
  ca: { picture: "ca" },
  key: { picture: "key" },
  three: { picture: "three" },
  year: { picture: "year" },
  late: { picture: "late" },
  renew: { picture: "renew" },
  recap: { picture: "ca" },
} satisfies Record<string, PkiState>;

type Picture = PkiState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  both: ["kubelet", "api", "card-k", "card-a", "shows-k", "shows-a", "name-kubelet", "name-api", "name-his", "name-her"],
  ca: ["kubelet", "api", "card-k", "card-a", "ca", "signs-k", "signs-a", "name-ca", "name-kubelet"],
  key: ["ca", "ca-key", "opens", "name-ca-plain", "name-key"],
  three: ["ca-main", "ca-etcd", "ca-proxy", "name-main", "name-etcd-ca", "name-proxy-ca"],
  year: ["ca-main", "ca-etcd", "ca-proxy", "card-1", "card-2", "card-3", "gives-1", "gives-2", "gives-3", "name-ten", "name-year"],
  late: ["kubelet", "api", "card-k", "shows-k", "stamp-refused", "name-kubelet", "name-api", "name-late"],
  renew: ["kubeadm", "card-1", "card-2", "card-3", "makes-1", "makes-2", "makes-3", "name-renew", "name-fresh"],
};
const LIGHTS: Record<Picture, string> = { both: "card-k", ca: "ca", key: "ca-key", three: "ca-etcd", year: "card-1", late: "card-k", renew: "kubeadm" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const PAPER = note(1.25);
const SHEET = { w: PAPER.w, d: PAPER.d, h: 0.1 };
const CA = { w: 1.9, d: 1.9, h: 0.8 };
const KUBELET = seen(-5.4, 0, { w: 1.8, d: 1.8, h: 0.9 });
const API = seen(5.2, 0, { w: 2.1, d: 2, h: 1.4 });
const CARD_K = seen(-2, 0.9, SHEET);
const CARD_A = seen(1.8, -1, SHEET);
const ROOT = seen(0, -5.4, CA);
/** The three CAs in a row, and a certificate in front of each. */
const CAS = [-5.4, 0, 5.4].map((x) => seen(x, -1.6, CA)) as [Box, Box, Box];
const CARDS = [-5.4, 0, 5.4].map((x) => seen(x, 4.4, SHEET)) as [Box, Box, Box];
const KEY = seen(0, 1.6, SHEET);
const TOOL = seen(0, -2, { w: 1.8, d: 1.8, h: 0.8 });

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["kubelet", "api", "hisCard", "hisSub", "herCard", "herSub", "ca", "caSub", "signed", "adminCard", "key", "keySub", "main", "etcdCa", "proxyCa", "three", "proxySub", "year", "yearSub", "ten", "tenSub", "late", "lateSub", "refused", "renew", "renewSub", "fresh", "freshSub"] as const;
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
  const seal = (id: string, text: LabelKey, at: Pt3) => actors.set(id, stamp(root, { at, text: label(text) }));
  // Two that talk to each other, and their cards.
  actors.set("kubelet", resource(root, { kind: "node", at: KUBELET, size: KUBELET, icon: "kubelet" }));
  text("name-kubelet", "kubelet", [], above(KUBELET), [-20, -40]);
  const api = resource(root, { kind: "control-plane", at: API, size: API, icon: "api" });
  door(api, { at: API, d: API.d, x: 0.5, w: 0.7, h: API.h * 0.6 });
  actors.set("api", api);
  text("name-api", "api", [], above(API), [20, -40]);
  paper("card-k", CARD_K);
  paper("card-a", CARD_A);
  call("shows-k", point(-0.4, 1.4), point(2.6, 1.4));
  call("shows-a", point(0.2, -0.6), point(-3.4, -0.6));
  text("name-his", "hisCard", ["hisSub"], below(CARD_K), [-30, 40]);
  text("name-late", "late", ["lateSub"], below(CARD_K), [-30, 40]);
  text("name-her", "herCard", ["herSub"], above(CARD_A), [-10, -60]);
  seal("stamp-refused", "refused", point(1.6, 3.6));

  // Who signed them.
  const authority = (id: string, b: Box) => {
    const g = resource(root, { kind: "config", at: b, size: b });
    glyph(g, shieldGlyph(1.1), { x: b.x + 0.4, y: b.y + 0.4, z: b.h });
    actors.set(id, g);
  };
  authority("ca", ROOT);
  call("signs-k", point(-0.8, -3.6), point(-1.7, -0.6));
  call("signs-a", point(0.8, -3.6), point(1.6, -2.2));
  text("name-ca", "ca", ["caSub"], above(ROOT), [40, -30]);
  text("name-ca-plain", "ca", [], above(ROOT), [40, -10]);
  paper("ca-key", KEY);
  call("opens", point(0, 0.4), point(0, -3.2));
  text("name-key", "key", ["keySub"], below(KEY), [30, 50]);

  // The three of them, and what they signed.
  authority("ca-main", CAS[0]);
  authority("ca-etcd", CAS[1]);
  authority("ca-proxy", CAS[2]);
  text("name-main", "main", [], below(CAS[0]), [10, 50]);
  text("name-etcd-ca", "etcdCa", ["three"], above(CAS[1]), [10, -60]);
  text("name-proxy-ca", "proxyCa", ["proxySub"], below(CAS[2]), [10, 50]);
  text("name-ten", "ten", ["tenSub"], above(CAS[1]), [10, -60]);
  CARDS.forEach((b, i) => {
    const x = [-5.4, 0, 5.4][i]!;
    paper(`card-${i + 1}`, b);
    call(`gives-${i + 1}`, point(x, 0.9), point(x, 2.9));
    call(`makes-${i + 1}`, point(x * 0.35, 0.2), point(x * 0.8, 2.8));
  });
  text("name-year", "year", ["yearSub"], below(CARDS[1]), [10, 50]);
  text("name-fresh", "fresh", ["freshSub"], below(CARDS[1]), [10, 50]);
  actors.set("kubeadm", app(root, { at: TOOL, size: TOOL }));
  text("name-renew", "renew", ["renewSub"], above(TOOL), [30, -50]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: PkiState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: PkiState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
  }
}

export const scene: SceneScript<PkiState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<PkiState>({ view }) };
