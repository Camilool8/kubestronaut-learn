import { caption, floor, link, lit, pod, POD_OPACITY, POD_SIZE, podStatus, resource, type PodStatus } from "../../../engine/builders";
import { seen, type Box } from "../../../engine/layout";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 4.5 scene: two versions of `web`, each a ReplicaSet with its Pods, and the Service `web` in front. First one
 * Deployment owns both, as in lesson 4.4. Then each version has a Deployment of its own, and the Service's selector
 * says which Pods get traffic.
 */
export interface ReleaseState {
  picture: "rolling" | "recreate" | "beside" | "switched" | "canary" | "wider";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  rolling: { picture: "rolling" },
  recreate: { picture: "recreate" },
  beside: { picture: "beside" },
  switch: { picture: "switched" },
  canary: { picture: "canary" },
  wider: { picture: "wider" },
  recap: { picture: "canary" },
} satisfies Record<string, ReleaseState>;

type Picture = ReleaseState["picture"];
type Version = "v1" | "v2";
const VERSIONS = ["v1", "v2"] as const;

interface Release {
  /** The Pods of each version, and the state they are in. */
  pods: Record<Version, number>;
  status?: Partial<Record<Version, PodStatus>>;
  /** The versions the Service's selector matches. */
  selects: readonly Version[];
  /** One Deployment for both versions, or one for each. */
  owner: "one" | "each";
}
const RELEASES: Record<Picture, Release> = {
  rolling: { pods: { v1: 2, v2: 1 }, selects: VERSIONS, owner: "one" },
  recreate: { pods: { v1: 3, v2: 0 }, status: { v1: "terminating" }, selects: VERSIONS, owner: "one" },
  beside: { pods: { v1: 3, v2: 3 }, selects: ["v1"], owner: "each" },
  switched: { pods: { v1: 3, v2: 3 }, selects: ["v2"], owner: "each" },
  canary: { pods: { v1: 4, v2: 1 }, selects: VERSIONS, owner: "each" },
  wider: { pods: { v1: 2, v2: 3 }, selects: VERSIONS, owner: "each" },
};
/** The most Pods a version has in any picture. */
const SLOTS: Record<Version, number> = { v1: 4, v2: 3 };

const statusOf = (r: Release, v: Version, i: number): PodStatus => (i >= r.pods[v] ? "absent" : (r.status?.[v] ?? "ready"));
/** The Service sends traffic to the ready Pods that its selector matches. */
const served = (r: Release, v: Version, i: number) => r.selects.includes(v) && statusOf(r, v, i) === "ready";
const count = (r: Release, v: Version) => Array.from({ length: SLOTS[v] }, (_, i) => served(r, v, i)).filter(Boolean).length;

/** The facts: how many Pods get traffic, and how many of those are new. */
export const facts = (s: ReleaseState) => {
  const r = RELEASES[s.picture];
  return [
    { id: "served", value: count(r, "v1") + count(r, "v2") },
    { id: "fresh", value: count(r, "v2") },
  ];
};

/** Line 8 of the manifest: the selector's version, while the Service selects only one. */
export const codeLines = (s: ReleaseState): Record<number, string> => {
  const { selects } = RELEASES[s.picture];
  return { 8: selects.length === 1 ? `    version: ${selects[0]}` : "" };
};

/* ---------------------------------------------------------------- layout (grid tiles) */

const MID = seen(-0.3, 0, { w: 0, d: 0, h: 0 });
const SLAB = { w: 6.2, d: 1.7, h: 0.3 };
const DEP = { w: 1.5, d: 1.5, h: 0.55 };
const ROW: Record<Version, number> = { v1: MID.y - 1.75, v2: MID.y + 1.75 };
const slabAt = (v: Version): Box => ({ x: MID.x - SLAB.w / 2 + 0.2, y: ROW[v] - SLAB.d / 2, z: 0, ...SLAB });
const depAt = (y: number): Box => ({ x: slabAt("v1").x - 2.7, y: y - DEP.d / 2, z: 0, ...DEP });
const podAt = (v: Version, i: number): Box => ({ x: slabAt(v).x + 1.8 + i * 1.08, y: ROW[v] - POD_SIZE.d / 2, z: SLAB.h, ...POD_SIZE });
const SVC: Box = { x: slabAt("v1").x + SLAB.w + 1.5, y: MID.y - 0.85, z: 0, w: 1.7, d: 1.7, h: 0.5 };

const LABEL_KEYS = ["one", "v1", "v2", "tagV1", "tagV2", "svc", "any", "onlyV1", "onlyV2"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });

  // The lines first: from a Deployment to what it owns, and from the Service to what it selects.
  const one = depAt(MID.y);
  for (const v of VERSIONS) {
    const slab = slabAt(v);
    actors.set(`owns-one-${v}`, link(root, [one.x + one.w + 0.05, MID.y + (v === "v1" ? -0.3 : 0.3), 0], [slab.x - 0.1, ROW[v], 0], { style: "owner", cls: "link" }));
    actors.set(`picks-${v}`, link(root, [SVC.x - 0.05, MID.y + (v === "v1" ? -0.35 : 0.35), 0], [slab.x + slab.w + 0.1, ROW[v], 0], { style: "selector", cls: "link link--match" }));
  }
  const top = (b: Box): Pt3 => [b.x + 0.15, b.y + 0.15, b.h];
  const front = (b: Box): Pt3 => [b.x + 0.2, b.y + b.d, 0.1];
  const v1 = depAt(ROW.v1);
  const v2 = depAt(ROW.v2);
  actors.set("dep-v1", resource(root, { kind: "controller", at: v1, size: v1, icon: "deploy", sticker: { title: label("v1"), sub: [label("tagV1")], anchor: top(v1), offset: [30, -64] } }));
  const owns = (id: string, b: Box, v: Version) => link(actors.get(id)!, [b.x + b.w + 0.1, ROW[v], 0], [slabAt(v).x - 0.1, ROW[v], 0], { style: "owner", cls: "link" });
  owns("dep-v1", v1, "v1");
  actors.set("dep-one", resource(root, { kind: "controller", at: one, size: one, icon: "deploy", sticker: { title: label("one"), anchor: top(one), offset: [0, -80] } }));
  for (const v of VERSIONS) {
    const slab = slabAt(v);
    actors.set(`rs-${v}`, resource(root, { kind: "set", at: slab, size: slab, icon: { id: "rs", at: { x: 0.2, y: 0.4 }, size: 0.85 } }));
    for (let i = 0; i < SLOTS[v]; i++) {
      actors.set(`pod-${v}-${i}`, pod(root, { kind: v === "v1" ? "pod" : "pod-alt", at: podAt(v, i), id: `${v}-${i}`, mark: { pad: 0.09, cls: "svc-mark" } }));
    }
    if (v === "v1") continue;
    actors.set("dep-v2", resource(root, { kind: "controller", at: v2, size: v2, icon: "deploy", sticker: { title: label("v2"), sub: [label("tagV2")], anchor: front(v2), offset: [-10, 66] } }));
    owns("dep-v2", v2, "v2");
  }
  actors.set("svc", resource(root, { kind: "network", at: SVC, size: SVC, icon: "svc", mark: { pad: 0.14, cls: "svc-mark" } }));
  for (const [id, sub] of [["svc-any", "any"], ["svc-v1", "onlyV1"], ["svc-v2", "onlyV2"]] as const) {
    actors.set(id, caption(root, { title: label("svc"), sub: [label(sub)], anchor: [SVC.x + SVC.w - 0.15, SVC.y + 0.2, SVC.h], offset: [0, -110] }));
  }
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const PODS = VERSIONS.flatMap((v) => Array.from({ length: SLOTS[v] }, (_, i) => ({ id: `pod-${v}-${i}`, v, i })));
const LIGHTS: Record<Picture, string> = { rolling: "dep-one", recreate: "dep-one", beside: "dep-v2", switched: "svc", canary: "dep-v2", wider: "dep-v2" };

function holds(p: Picture): readonly string[] {
  const r = RELEASES[p];
  return [
    "svc",
    r.selects.length === 2 ? "svc-any" : `svc-${r.selects[0]}`,
    "rs-v1",
    "rs-v2",
    ...(r.owner === "one" ? ["dep-one", "owns-one-v1", "owns-one-v2"] : ["dep-v1", "dep-v2"]),
    // Nothing is behind the Service while no Pod is ready.
    ...r.selects.filter((v) => count(r, v) > 0).map((v) => `picks-${v}`),
  ];
}
const ACTORS = ["svc", "svc-any", "svc-v1", "svc-v2", "rs-v1", "rs-v2", "dep-one", "owns-one-v1", "owns-one-v2", "dep-v1", "dep-v2", "picks-v1", "picks-v2"];

function view(s: ReleaseState): Record<string, ActorView> {
  const r = RELEASES[s.picture];
  const held = holds(s.picture);
  return Object.fromEntries([
    ...ACTORS.map((id) => [id, { o: held.includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }] as const),
    ...PODS.map(({ id, v, i }) => [id, { o: POD_OPACITY[statusOf(r, v, i)] }] as const),
  ]);
}

function render(actors: Map<string, SVGGElement>, s: ReleaseState): void {
  const r = RELEASES[s.picture];
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
  }
  for (const { id, v, i } of PODS) {
    const el = actors.get(id);
    if (!el) continue;
    podStatus(el, statusOf(r, v, i));
    el.toggleAttribute("data-in-service", served(r, v, i));
  }
}

export const scene: SceneScript<ReleaseState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<ReleaseState>({ view }) };
