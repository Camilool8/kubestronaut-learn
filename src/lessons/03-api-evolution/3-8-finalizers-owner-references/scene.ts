import { caption, chip, floor, glyph, link, lit, pod, POD_SIZE, podStatus, resource, type PodStatus } from "../../../engine/builders";
import { seen, type Box } from "../../../engine/layout";
import { TERMINATING_OPACITY } from "../../../engine/motion";
import { loopGlyph } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 3.8 scene: a Deployment, the ReplicaSet it owns and the Pods on that; the owner goes, and the rest goes or
 * stays. Then a Pod and its claim for storage, with a tag on the claim, its finalizer.
 */
export interface OwnerState {
  picture: "owners" | "cascade" | "orphan" | "finalizer" | "waiting" | "released";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  owners: { picture: "owners" },
  cascade: { picture: "cascade" },
  orphan: { picture: "orphan" },
  finalizer: { picture: "finalizer" },
  waiting: { picture: "waiting" },
  released: { picture: "released" },
  recap: { picture: "owners" },
} satisfies Record<string, OwnerState>;

type Picture = OwnerState["picture"];
const ENDING: Record<Picture, number> = { owners: 0, cascade: 4, orphan: 0, finalizer: 0, waiting: 1, released: 1 };
/** The fact: the objects marked for deletion that are still there. */
export const facts = (s: OwnerState) => [{ id: "ending", value: ENDING[s.picture] }];

/* ---------------------------------------------------------------- layout (grid tiles) */

const SLAB = seen(1.4, 0.8, { w: 5.8, d: 1.9, h: 0.35 });
const DEPLOY: Box = { x: SLAB.x - 3.5, y: SLAB.y + 0.05, z: 0, w: 1.8, d: 1.8, h: 0.6 };
const podAt = (i: number): Box => ({ x: SLAB.x + 1.75 + i * 1.3, y: SLAB.y + (SLAB.d - POD_SIZE.d) / 2, z: SLAB.h, ...POD_SIZE });
const GC = seen(-4.9, 0.8, { w: 1.8, d: 1.8, h: 0.7 });
const BIG = { w: 1.5, d: 1.7, h: 1.3 };
const WRITER = seen(-3.6, 0, BIG);
const CLAIM = seen(3.2, 0, { w: 2.5, d: 2.5, h: 0.7 });

/** A point on the floor as it looks: `across` and `down` from the centre. */
const point = (across: number, down: number): Pt3 => {
  const { x, y } = seen(across, down, { w: 0, d: 0, h: 0 });
  return [x, y, 0];
};

const LABEL_KEYS = ["deploy", "rs", "ownedBy", "noOwner", "going", "gc", "writer", "claim", "keeps", "marked", "free"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });

  const mid = SLAB.y + SLAB.d / 2;
  actors.set("owns", link(root, [DEPLOY.x + DEPLOY.w + 0.1, mid, 0], [SLAB.x - 0.1, mid, 0], { style: "owner", cls: "link" }));
  actors.set("cleans", link(root, point(-3, 0.3), point(-1.7, -0.3), { style: "call", cls: "link" }));
  actors.set("deploy", resource(root, { kind: "controller", at: DEPLOY, size: DEPLOY, icon: "deploy", sticker: { title: label("deploy"), anchor: [DEPLOY.x + 0.15, DEPLOY.y + 0.15, DEPLOY.h], offset: [20, -80] } }));
  const gc = resource(root, { kind: "control-plane", at: GC, size: GC, sticker: { title: label("gc"), anchor: [GC.x + 0.4, GC.y + GC.d, 0.2], offset: [-10, 70] } });
  glyph(gc, loopGlyph(GC.w * 0.74), { x: GC.x + GC.w * 0.13, y: GC.y + GC.d * 0.13, z: GC.h });
  actors.set("gc", gc);
  actors.set("rs", resource(root, { kind: "set", at: SLAB, size: SLAB, icon: { id: "rs", at: { x: 0.35, y: 0.45 }, size: 1 } }));
  for (const [id, sub] of [["rs-owned", "ownedBy"], ["rs-going", "going"], ["rs-alone", "noOwner"]] as const) {
    actors.set(id, caption(root, { title: label("rs"), sub: [label(sub)], anchor: [SLAB.x + SLAB.w - 0.15, SLAB.y + 0.2, SLAB.h], offset: [0, -96] }));
  }
  [0, 1, 2].forEach((i) => actors.set(`pod-${i}`, pod(root, { kind: "pod", at: podAt(i) })));

  actors.set("uses", link(root, point(-2.1, 0), point(1, 0), { style: "mount", cls: "link" }));
  actors.set("pod-writer", pod(root, { kind: "pod", at: WRITER, size: BIG, sticker: { title: label("writer"), anchor: [WRITER.x + 0.15, WRITER.y + 0.15, WRITER.h], offset: [-20, -76] } }));
  actors.set("claim", resource(root, { kind: "storage", at: CLAIM, size: CLAIM, icon: { id: "pvc", at: { x: 0.25, y: 0.25 }, size: 1.3 } }));
  actors.set("tag", chip(root, { look: "tag", at: { x: CLAIM.x + 1.35, y: CLAIM.y + 1.35, z: CLAIM.h } }));
  const top: Pt3 = [CLAIM.x + 0.15, CLAIM.y + 0.15, CLAIM.h];
  for (const [id, subs] of [["claim-kept", ["keeps"]], ["claim-marked", ["marked", "keeps"]], ["claim-free", ["marked", "free"]]] as const) {
    actors.set(id, caption(root, { title: label("claim"), sub: subs.map((k) => label(k)), anchor: top, offset: [20, -80] }));
  }
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const SET = ["rs", "pod-0", "pod-1", "pod-2"];
const HOLDS: Record<Picture, readonly string[]> = {
  owners: [...SET, "deploy", "owns", "rs-owned"],
  cascade: [...SET, "gc", "cleans", "rs-going"],
  orphan: [...SET, "rs-alone"],
  finalizer: ["pod-writer", "uses", "claim", "tag", "claim-kept"],
  waiting: ["pod-writer", "uses", "claim", "tag", "claim-marked"],
  released: ["claim", "claim-free"],
};
const LIGHTS: Partial<Record<Picture, string>> = { owners: "deploy", cascade: "gc", orphan: "rs", finalizer: "tag", waiting: "tag", released: "claim" };
const ACTORS = [...new Set(Object.values(HOLDS).flat())];
const ends = (p: Picture, id: string) => p === "cascade" && id.startsWith("pod-");
const STATUS = (p: Picture, id: string): PodStatus => (!HOLDS[p].includes(id) ? "absent" : ends(p, id) ? "terminating" : "ready");

function view(s: OwnerState): Record<string, ActorView> {
  const p = s.picture;
  return Object.fromEntries(ACTORS.map((id) => [id, { o: !HOLDS[p].includes(id) ? 0 : ends(p, id) ? TERMINATING_OPACITY : 1, lit: LIGHTS[p] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: OwnerState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, STATUS(s.picture, id));
  }
}

export const scene: SceneScript<OwnerState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<OwnerState>({ view }) };
