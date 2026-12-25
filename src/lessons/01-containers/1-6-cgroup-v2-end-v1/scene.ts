import { app, caption, card, floor, lit, pod, podStatus, region, resource, stamp } from "../../../engine/builders";
import { leftOf, rightOf, seen, type Box, type Offset } from "../../../engine/layout";
import { DIM_OPACITY } from "../../../engine/motion";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 1.6 scene: the solid cgroup line of lessons 0.3 and 1.1, now round a Pod. Version 1 is two lines with one card in
 * each, version 2 one line round both. Then two nodes, an old one and a new one, and whether their kubelets start.
 */
export interface VersionState {
  picture: "limit" | "versions" | "check" | "driver" | "refused" | "fixed";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  why: { picture: "limit" },
  versions: { picture: "versions" },
  check: { picture: "check" },
  driver: { picture: "driver" },
  "end-of-v1": { picture: "refused" },
  fix: { picture: "fixed" },
  recap: { picture: "fixed" },
} satisfies Record<string, VersionState>;

type Picture = VersionState["picture"];
/** The fact: the nodes that have cgroup v2. */
export const facts = (s: VersionState) => [{ id: "v2", value: s.picture === "fixed" ? 2 : 1 }];

/* ---------------------------------------------------------------- layout (grid tiles) */

const H = 0.3;
const BIG = seen(0, 0, { w: 5.4, d: 5.4, h: H });
const GROUP = { at: { x: BIG.x + 0.9, y: BIG.y + 1.4, z: H }, size: { w: 3.6, d: 2.3 } };
const GUEST: Box = { x: GROUP.at.x + 0.45, y: GROUP.at.y + 0.4, z: H, w: 1.2, d: 1.44, h: 1.17 };
const LIMIT = { x: GROUP.at.x + 2.15, y: GROUP.at.y + 0.65, z: H };

/** Two cards in a row, as seen: a row runs right and down, along x. */
const V1 = seen(-4, 0.4, { w: 3.3, d: 1.5, h: 0 });
const V2 = seen(4, 0.4, { w: 3.3, d: 1.5, h: 0 });
const cardIn = (r: Box, i: number) => ({ x: r.x + 0.3 + i * 1.7, y: r.y + 0.25, z: 0 });

const NODE = { w: 3.6, d: 3.6, h: H };
const NODES = [seen(-4, 0.6, NODE), seen(4, 0.6, NODE)] as const;
const KUBELET = { w: 1.6, d: 1.6, h: 0.9 };
const kubeletOn = (n: Box): Box => ({ x: n.x + 0.5, y: n.y + 0.5, z: H, ...KUBELET });
const PAIR: Box[] = [seen(-1.9, -0.2, KUBELET, H), seen(1.9, -0.2, { w: 1.6, d: 1.6, h: 0.8 }, H)];

const LABEL_KEYS = [
  "node", "oldNode", "newNode", "pod", "cgroup", "limit", "v1", "v2", "cpu", "memory", "tmpfs", "cgroup2fs", "kubelet", "containerd", "driver", "stopped",
] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });

  // One node, a Pod and its limit.
  actors.set("big", resource(root, { kind: "node", at: BIG, size: BIG, icon: { id: "node", at: { x: 4.2, y: 4.2 }, size: 0.9 } }));
  actors.set("name-big", caption(root, { title: label("node"), anchor: [BIG.x + 1.6, BIG.y + BIG.d, H], offset: [-40, 50] }));
  actors.set("group", region(root, { ...GROUP, sticker: { title: label("cgroup"), offset: [50, 40], anchor: [GROUP.at.x + GROUP.size.w, GROUP.at.y + GROUP.size.d * 0.6, H] } }));
  actors.set("pod", pod(root, { kind: "pod", at: GUEST, size: GUEST, id: "0", sticker: { title: label("pod"), offset: [-40, -60], anchor: leftOf(GUEST) } }));
  actors.set("limit", card(root, { sign: "limit", at: LIMIT, sticker: { title: label("limit"), offset: [50, -70], anchor: [LIMIT.x + 0.95, LIMIT.y + 0.1, H + 0.1] } }));

  // The two versions.
  for (let i = 0; i < 2; i++) {
    const c = cardIn(V1, i);
    actors.set(`line-${i}`, region(root, { at: { x: c.x - 0.22, y: c.y - 0.25, z: 0 }, size: { w: 1.44, d: 1.5 } }));
    actors.set(`v1-${i}`, card(root, { sign: "limit", at: c }));
  }
  actors.set("one-line", region(root, { at: V2, size: V2 }));
  for (let i = 0; i < 2; i++) actors.set(`v2-${i}`, card(root, { sign: "limit", at: cardIn(V2, i) }));
  actors.set("name-v1", caption(root, { title: label("v1"), anchor: [V1.x + 0.4, V1.y, 0], offset: [-10, -70] }));
  actors.set("name-v2", caption(root, { title: label("v2"), anchor: [V2.x + 0.4, V2.y, 0], offset: [-10, -70] }));
  (["cpu", "memory"] as const).forEach((k, i) => {
    const c = cardIn(V1, i);
    actors.set(`name-${k}`, caption(root, { title: label(k), anchor: [c.x + 0.2, c.y + 0.98, 0.1], offset: [-40, 50] }));
  });

  // The old node and the new one.
  NODES.forEach((n, i) => {
    const offset: Offset = i ? [40, 50] : [-40, 50];
    const anchor: Pt3 = i ? [n.x + n.w, n.y + 1.2, H] : [n.x + 1.2, n.y + n.d, H];
    actors.set(`node-${i}`, resource(root, { kind: "node", at: n, size: n, icon: { id: "node", at: { x: 2.4, y: 2.4 }, size: 0.9 } }));
    actors.set(`says-${i}`, caption(root, { title: label(i ? "newNode" : "oldNode"), sub: [label(i ? "cgroup2fs" : "tmpfs")], anchor, offset }));
    const k = kubeletOn(n);
    actors.set(`kubelet-${i}`, resource(root, { kind: "node", at: k, size: KUBELET, icon: "kubelet" }));
    actors.set(`name-kubelet-${i}`, caption(root, { title: label("kubelet"), anchor: i ? rightOf(k) : leftOf(k), offset: [i ? 40 : -40, -56] }));
  });
  const first = NODES[0];
  actors.set("moved", caption(root, { title: label("oldNode"), sub: [label("cgroup2fs")], anchor: [first.x + 1.2, first.y + first.d, H], offset: [-40, 50] }));
  const stop = kubeletOn(first);
  actors.set("stopped", stamp(root, { at: [stop.x + stop.w, stop.y + stop.d, 0.75], text: label("stopped") }));

  // The two programs on one node.
  const [k, c] = PAIR as [Box, Box];
  actors.set("pair-kubelet", resource(root, { kind: "node", at: k, size: k, icon: "kubelet", sticker: { title: label("kubelet"), sub: [label("driver")], offset: [-40, -60], anchor: leftOf(k) } }));
  actors.set("pair-runtime", app(root, { at: c, size: c, sticker: { title: label("containerd"), sub: [label("driver")], offset: [40, -60], anchor: rightOf(c) } }));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const TWO = ["node-0", "node-1", "says-1"];
const KUBELETS = ["kubelet-0", "kubelet-1", "name-kubelet-0", "name-kubelet-1"];
const HOLDS: Record<Picture, readonly string[]> = {
  limit: ["big", "name-big", "group", "pod", "limit"],
  versions: ["line-0", "line-1", "v1-0", "v1-1", "one-line", "v2-0", "v2-1", "name-v1", "name-v2", "name-cpu", "name-memory"],
  check: [...TWO, "says-0"],
  driver: ["big", "name-big", "pair-kubelet", "pair-runtime"],
  refused: [...TWO, "says-0", ...KUBELETS, "stopped"],
  fixed: [...TWO, "moved", ...KUBELETS],
};
const LIGHTS: Record<Picture, readonly string[]> = {
  limit: ["group"],
  versions: ["one-line"],
  check: ["node-1"],
  driver: ["pair-kubelet", "pair-runtime"],
  refused: ["node-0"],
  fixed: ["node-0"],
};
const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: VersionState): Record<string, ActorView> {
  const p = s.picture;
  const o = (id: string) => (!HOLDS[p].includes(id) ? 0 : p === "refused" && id === "kubelet-0" ? DIM_OPACITY : 1);
  return Object.fromEntries(ACTORS.map((id) => [id, { o: o(id), lit: LIGHTS[p].includes(id) }]));
}

function render(actors: Map<string, SVGGElement>, s: VersionState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id === "pod") podStatus(el, a.o ? "ready" : "absent");
  }
}

export const scene: SceneScript<VersionState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<VersionState>({ view }) };
