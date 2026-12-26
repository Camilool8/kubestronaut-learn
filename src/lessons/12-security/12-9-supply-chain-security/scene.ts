import { app, caption, chip, door, floor, image, laptop, link, lit, pod, podStatus, registry, resource, solid, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 12.9 scene: the way of an image from the build to the registry and to the cluster. An attacker puts another image in the registry.
 * The image gets a digest, a list of what is inside, a signature and a provenance, and the API server looks at them before a Pod starts.
 */
export interface ChainState {
  picture: "chain" | "digest" | "sbom" | "sign" | "provenance" | "admit" | "done";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  chain: { picture: "chain" },
  digest: { picture: "digest" },
  sbom: { picture: "sbom" },
  sign: { picture: "sign" },
  provenance: { picture: "provenance" },
  admit: { picture: "admit" },
  recap: { picture: "done" },
} satisfies Record<string, ChainState>;

type Picture = ChainState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  chain: ["build", "registry", "api", "pushes", "pulls", "image-build", "laptop", "swaps", "name-build", "name-reg", "name-att"],
  digest: ["build", "registry", "api", "pushes", "pulls", "image-new", "image-old", "tag", "name-tag", "name-digest"],
  sbom: ["build", "registry", "api", "pushes", "pulls", "image-build", "list", "scanner", "reads", "name-sbom", "name-scan"],
  sign: ["build", "registry", "api", "pushes", "pulls", "image-build", "list", "card", "name-sign", "name-build"],
  provenance: ["build", "registry", "api", "pushes", "pulls", "image-build", "list", "card", "origin", "name-sign", "name-prov"],
  admit: ["build", "registry", "api", "pushes", "pulls", "image-new", "image-old", "stamp-refused", "card-new", "name-good", "name-bad", "name-cl"],
  done: ["build", "registry", "api", "pushes", "pulls", "image-build", "list", "card", "origin", "pod-web", "starts", "name-run", "name-sign", "name-prov"],
};
const LIGHTS: Record<Picture, string> = { chain: "registry", digest: "image-old", sbom: "list", sign: "card", provenance: "origin", admit: "api", done: "pod-web" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const PAPER = note(1.05);
const SIZE = { w: 1.7, d: 1.7, h: 0.9 };
const BUILD = seen(-5, 0.6, SIZE);
const REGISTRY = seen(0, 0.6, { w: 1.9, d: 1.9, h: 1 });
const API = seen(5, 0.6, { w: 1.9, d: 1.9, h: 1 });
/** One layer of an image: it has three. */
const LAYER = { w: 1.15, d: 1.15, h: 0.12 };
const IMAGE = seen(-5, 5, LAYER);
const OLD = seen(-1.7, 5, LAYER);
const NEW = seen(1.9, 5, LAYER);
const LIST = seen(-2.6, 5, { w: PAPER.w, d: PAPER.d, h: 0.1 });
const ORIGIN = seen(-0.4, 5, { w: PAPER.w, d: PAPER.d, h: 0.1 });
const LAPTOP = seen(0, -6.2, { w: 1.9, d: 1.5, h: 0.14 });
const SCANNER = seen(1.4, 5.4, { w: 1.4, d: 1.4, h: 0.6 });
const WEB = seen(5, -4.5, { w: 1, d: 1.1, h: 0.9 });

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["build", "buildSub", "reg", "regSub", "cl", "clSub", "att", "swap", "tag", "tagSub", "digest", "digestSub", "sbom", "sbomSub", "scan", "scanSub", "sign", "signSub", "prov", "provSub", "good", "goodSub", "bad", "refused", "run", "runSub"] as const;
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
  const seal = (id: string, text: LabelKey, at: Pt3) => actors.set(id, stamp(root, { at, text: label(text) }));
  // The three stops of the image.
  actors.set("build", app(root, { at: BUILD, size: BUILD }));
  actors.set("registry", registry(root, { at: REGISTRY, size: REGISTRY }));
  const api = resource(root, { kind: "control-plane", at: API, size: API, icon: "api" });
  door(api, { at: API, d: API.d, x: 0.4, w: 0.6, h: API.h * 0.6 });
  actors.set("api", api);
  call("pushes", point(-3.5, 0.8), point(-1.6, 0.8));
  call("pulls", point(3.4, 0.8), point(1.6, 0.8));
  text("name-build", "build", ["buildSub"], above(BUILD), [-10, -50]);
  text("name-reg", "reg", ["regSub"], below(REGISTRY), [30, 60]);
  text("name-cl", "cl", ["clSub"], above(API), [10, -50]);
  actors.set("laptop", laptop(root, { at: LAPTOP, size: LAPTOP }));
  text("name-att", "att", ["swap"], above(LAPTOP), [50, -30]);
  call("swaps", point(0, -4.2), point(0, -3));

  // The image that you built, and another one with the same name.
  const pack = (id: string, b: Box) => actors.set(id, image(root, { at: b, size: LAYER }));
  pack("image-build", IMAGE);
  pack("image-old", OLD);
  pack("image-new", NEW);
  const tagAt = point(1.9, 7);
  actors.set("tag", chip(root, { look: "tag", at: { x: tagAt[0], y: tagAt[1], z: 0 } }));
  text("name-tag", "tag", ["tagSub"], [tagAt[0] + 0.4, tagAt[1] + 0.2, 0.1], [50, 30]);
  text("name-digest", "digest", ["digestSub"], below(OLD), [-60, 50]);

  // The papers that travel with it.
  paper("list", LIST);
  text("name-sbom", "sbom", ["sbomSub"], below(LIST), [-60, 50]);
  actors.set("scanner", app(root, { at: SCANNER, size: SCANNER }));
  text("name-scan", "scan", ["scanSub"], below(SCANNER), [50, 40]);
  call("reads", point(-0.2, 5.4), point(-1.2, 5.4));
  const cardAt = point(-6.9, 4.2);
  actors.set("card", chip(root, { look: "identity", at: { x: cardAt[0], y: cardAt[1], z: 0 } }));
  text("name-sign", "sign", ["signSub"], [cardAt[0] + 0.1, cardAt[1] + 0.5, 0.1], [0, 60]);
  paper("origin", ORIGIN);
  text("name-prov", "prov", ["provSub"], below(ORIGIN), [50, 50]);

  // The check at the door of the cluster.
  const newCard = point(-1.7, 7);
  actors.set("card-new", chip(root, { look: "identity", at: { x: newCard[0], y: newCard[1], z: 0 } }));
  text("name-good", "good", ["goodSub"], [newCard[0], newCard[1] + 0.3, 0.1], [-60, 30]);
  text("name-bad", "bad", [], below(NEW), [60, 40]);
  seal("stamp-refused", "refused", point(4.6, 4.9));
  make("web", WEB);
  call("starts", point(5, -2.8), point(5, -3.7));
  text("name-run", "run", ["runSub"], above(WEB), [40, -40]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: ChainState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: ChainState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<ChainState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<ChainState>({ view }) };
