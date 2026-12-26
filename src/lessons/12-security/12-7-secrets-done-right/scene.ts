import type { IconId } from "../../../engine/shapes";
import { app, caption, chip, door, floor, glyph, laptop, link, lit, pod, podStatus, resource, solid } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { disc, note, shieldGlyph } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 12.7 scene: the way of a Secret from you to the API server and to etcd. The sheet in etcd can be read, until a key locks it.
 * Then the key moves out to a key service, a Pod shows the Secret to somebody, and the real password stays in a secrets manager.
 */
export interface VaultState {
  picture: "base64" | "etcd" | "encrypt" | "kms" | "pods" | "outside" | "done";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  base64: { picture: "base64" },
  etcd: { picture: "etcd" },
  encrypt: { picture: "encrypt" },
  kms: { picture: "kms" },
  pods: { picture: "pods" },
  outside: { picture: "outside" },
  recap: { picture: "done" },
} satisfies Record<string, VaultState>;

type Picture = VaultState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  base64: ["kubectl", "api", "etcd", "secret", "sends", "name-kubectl", "name-secret", "name-api-top"],
  etcd: ["api", "etcd", "stores", "sheet-open", "laptop", "steals", "name-api", "name-etcd-plain", "name-att"],
  encrypt: ["api", "etcd", "stores", "sheet-locked", "key", "laptop", "steals", "name-key-here", "name-etcd-enc", "name-api-locks"],
  kms: ["api", "etcd", "stores", "sheet-locked", "service", "asks-key", "key-out", "name-service", "name-etcd-enc", "name-api-locks"],
  pods: ["kubectl", "api", "etcd", "sends", "sheet-locked", "pod-peek", "starts", "sheet-pod", "name-maker", "name-pod", "name-etcd-enc"],
  outside: ["store", "api", "etcd", "copies", "starts", "secret-copy", "sheet-locked", "name-store", "name-copy", "name-etcd-enc"],
  done: ["store", "service", "api", "etcd", "copies", "asks-key", "key-out", "stores", "sheet-locked", "name-store", "name-service", "name-etcd-enc"],
};
const LIGHTS: Record<Picture, string> = { base64: "secret", etcd: "sheet-open", encrypt: "sheet-locked", kms: "service", pods: "pod-peek", outside: "store", done: "sheet-locked" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const PAPER = note(1.15);
const API = seen(0, 0.4, { w: 2.1, d: 2.1, h: 1.1 });
const ETCD = seen(5, 0.4, { w: 1.7, d: 1.7, h: 0.9 });
const YOU = seen(-5.4, 0.4, { w: 1.7, d: 1.7, h: 0.8 });
const SECRET = seen(-2.7, 5, { w: 1.6, d: 1.6, h: 0.5 });
const SHEET: Box = { x: ETCD.x + (ETCD.w - PAPER.w) / 2, y: ETCD.y + (ETCD.d - PAPER.d) / 2, z: ETCD.h, w: PAPER.w, d: PAPER.d, h: 0.1 };
const LAPTOP = seen(2.6, 6.2, { w: 1.9, d: 1.5, h: 0.14 });
const SERVICE = seen(0, -6.2, { w: 1.7, d: 1.7, h: 0.8 });
const STORE = seen(-5.4, -1, { w: 1.9, d: 1.9, h: 0.9 });
const PEEK = seen(0, 6, { w: 1.25, d: 1.4, h: 1.2 });
const COPY = seen(0, 5.6, { w: 1.6, d: 1.6, h: 0.5 });

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["kubectl", "you", "secret", "b64", "api", "locks", "etcd", "plain", "att", "reads", "enc", "encSub", "key", "keyHere", "service", "serviceSub", "maker", "makerSub", "pod", "podSub", "store", "storeSub", "copy", "copySub"] as const;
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
  const make = (id: string, b: Box) => actors.set(`pod-${id}`, pod(root, { kind: "pod", at: b, size: b, id }));
  const paper = (id: string, b: Box) => actors.set(id, solid(root, { kind: "chip", cls: "chip", at: b, h: b.h, shape: PAPER, marks: PAPER.marks }));
  const block = (id: string, b: Box, icon: IconId, kind: "controller" | "network" | "config" = "controller") => actors.set(id, resource(root, { kind, at: b, size: b, icon }));
  const api = resource(root, { kind: "control-plane", at: API, size: API, icon: "api" });
  door(api, { at: API, d: API.d, x: 0.4, w: 0.6, h: API.h * 0.6 });
  actors.set("api", api);
  text("name-api", "api", [], [API.x + 0.2, API.y + API.d, 0.2], [-60, 60]);
  text("name-api-top", "api", [], above(API), [30, -60]);
  text("name-api-locks", "api", ["locks"], [API.x + 0.2, API.y + API.d, 0.2], [-60, 60]);
  actors.set("kubectl", app(root, { at: YOU, size: YOU }));
  text("name-kubectl", "kubectl", ["you"], above(YOU), [-20, -60]);
  text("name-maker", "maker", ["makerSub"], above(YOU), [0, -60]);
  block("secret", SECRET, "secret", "config");
  text("name-secret", "secret", ["b64"], below(SECRET), [-60, 50]);
  call("sends", point(-3.8, 0.6), point(-1.7, 0.6));

  // What etcd stores: a sheet that anyone can read, or a locked one.
  actors.set("etcd", solid(root, { kind: "control-plane", cls: "etcd", at: ETCD, h: ETCD.h, shape: { ring: disc(ETCD.w), w: ETCD.w, d: ETCD.d }, bands: [ETCD.h * 0.34, ETCD.h * 0.68], icon: "etcd", iconFrac: 0.6 }));
  call("stores", point(1.7, 0.6), point(3.5, 0.6));
  paper("sheet-open", SHEET);
  const locked = resource(root, { kind: "config", at: SHEET, size: { w: SHEET.w, d: SHEET.d, h: 0.35 } });
  glyph(locked, shieldGlyph(SHEET.w * 0.76), { x: SHEET.x + SHEET.w * 0.12, y: SHEET.y + SHEET.d * 0.12, z: SHEET.z + 0.35 });
  actors.set("sheet-locked", locked);
  text("name-etcd-plain", "etcd", ["plain"], above(SHEET), [20, -60]);
  text("name-etcd-enc", "enc", ["encSub"], above(SHEET), [20, -70]);
  actors.set("laptop", laptop(root, { at: LAPTOP, size: LAPTOP }));
  text("name-att", "att", ["reads"], below(LAPTOP), [40, 40]);
  call("steals", point(3.4, 5), point(4.4, 2.5));

  // Where the key is: next to the API server, or far away.
  const near = point(-3.4, -0.4);
  actors.set("key", chip(root, { look: "token", at: { x: near[0], y: near[1], z: 0 } }));
  text("name-key-here", "key", ["keyHere"], [near[0] + 0.1, near[1] + 0.1, 0.1], [-40, -50]);
  actors.set("service", app(root, { at: SERVICE, size: SERVICE }));
  text("name-service", "service", ["serviceSub"], above(SERVICE), [-50, -20]);
  actors.set("asks-key", link(root, point(0, -3.4), point(0, -4.4), { style: "call", cls: "link" }));
  const far = point(2, -6);
  actors.set("key-out", chip(root, { look: "token", at: { x: far[0], y: far[1], z: 0 } }));

  // Who may create a Pod can read the Secret through it.
  make("peek", PEEK);
  call("starts", point(-1, 2.3), point(-1, 3.4));
  paper("sheet-pod", seen(2.4, 6, { w: PAPER.w, d: PAPER.d, h: 0.1 }));
  text("name-pod", "pod", ["podSub"], [PEEK.x + 0.2, PEEK.y + PEEK.d, 0.2], [-90, 30]);

  // The real password is not in the cluster at first.
  actors.set("store", app(root, { at: STORE, size: STORE }));
  text("name-store", "store", ["storeSub"], below(STORE), [-20, 60]);
  call("copies", point(-3.7, -0.5), point(-1.7, 0.2));
  block("secret-copy", COPY, "secret", "config");
  text("name-copy", "copy", ["copySub"], below(COPY), [50, 30]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: VaultState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: VaultState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<VaultState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<VaultState>({ view }) };
