import { app, container, floor, image, laptop, link, lit, plugged, region, resource, socket, SOCKET, stamp } from "../../../engine/builders";
import { leftOf, rightOf, seen, type Box, type Offset } from "../../../engine/layout";
import { place, setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 0.10 scene: the programs between the kubelet and a container, in a row; then the kubelet with its CRI socket, as
 * lesson 0.9 draws it, with containerd or CRI-O in it; and Docker's image, which both of them run.
 */
export interface ChainState {
  picture: "chain" | "direct" | "choice" | "removed" | "image";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  "with-docker": { picture: "chain" },
  containerd: { picture: "direct" },
  "cri-o": { picture: "choice" },
  removed: { picture: "removed" },
  "same-image": { picture: "image" },
  today: { picture: "direct" },
  recap: { picture: "choice" },
} satisfies Record<string, ChainState>;

/** The fact: the programs the picture has between the kubelet and the container. */
export const facts = (s: ChainState) => [{ id: "between", value: s.picture === "chain" ? 3 : 1 }];

/* ---------------------------------------------------------------- layout (grid tiles) */

const BLOCK = { w: 1.5, d: 1.5, h: 0.8 };
const STOPS = [-7.2, -3.6, 0, 3.6, 7.2] as const;
const ROW = STOPS.map((a) => seen(a, 0.4, BLOCK)) as [Box, Box, Box, Box, Box];

const KUBELET = seen(-2.6, -1, { w: 2.4, d: 2.4, h: 1 });
const PART = { w: 1.7, d: SOCKET.wide, h: 0.66 };
const PLUGGED: Box = { x: KUBELET.x + KUBELET.w + SOCKET.deep, y: KUBELET.y + (KUBELET.d - PART.d) / 2, z: 0, ...PART };
const OTHER: Box = { ...PLUGGED, x: PLUGGED.x + 2.9, y: PLUGGED.y - 1.6 };
const RUN: Box = { ...PLUGGED, x: PLUGGED.x + 3.9, y: PLUGGED.y - 0.1, w: 1.4, d: 1.4, h: 0.8 };

const LAPTOP = seen(-6, 0.4, { w: 3.2, d: 2.8, h: 0.32 });
const IMAGE = seen(0, 0.4, { w: 1.7, d: 1.7, h: 0.2 });
const RUNNERS = [seen(5.4, -1.8, BLOCK), seen(5.4, 2.6, BLOCK)] as const;

/** A point on the floor as it looks: `across` and `down` from the centre. */
const point = (across: number, down: number): Pt3 => {
  const { x, y } = seen(across, down, { w: 0, d: 0, h: 0 });
  return [x, y, 0];
};

const LABEL_KEYS = ["kubelet", "dockershim", "engine", "containerd", "container", "cri", "crio", "gone", "version", "laptop", "builds", "image", "oci"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });

  const up = (b: Box, title: LabelKey, offset: Offset) => ({ sticker: { title: label(title), offset, anchor: [b.x + 0.12, b.y + 0.12, b.h] as Pt3 } });
  const down = (b: Box, title: LabelKey, offset: Offset) => ({ sticker: { title: label(title), offset, anchor: [b.x + b.w - 0.1, b.y + b.d - 0.1, 0.3] as Pt3 } });
  const [k, shim, engine, run, box] = ROW;
  actors.set("row-kubelet", resource(root, { kind: "node", at: k, size: BLOCK, icon: "kubelet", ...up(k, "kubelet", [-20, -56]) }));
  actors.set("row-dockershim", app(root, { at: shim, size: BLOCK, ...down(shim, "dockershim", [-30, 56]) }));
  actors.set("gone", region(root, { at: shim, size: shim, line: "dashed", sticker: { title: label("gone"), sub: [label("version")], offset: [-30, 56], anchor: [shim.x + shim.w - 0.1, shim.y + shim.d - 0.1, 0] } }));
  actors.set("row-engine", app(root, { at: engine, size: BLOCK, ...up(engine, "engine", [-10, -56]) }));
  actors.set("row-containerd", app(root, { at: run, size: BLOCK, ...down(run, "containerd", [10, 56]) }));
  actors.set("row-container", container(root, { at: box, size: BLOCK, ...up(box, "container", [10, -56]) }));
  STOPS.slice(1).forEach((a, i) => actors.set(`step-${i}`, link(root, point(a - 2.2, 0.5), point(a - 1.45, 0.5), { style: "call", cls: "link" })));

  actors.set("kubelet", resource(root, { kind: "node", at: KUBELET, size: KUBELET, icon: "kubelet", sticker: { title: label("kubelet"), offset: [-30, -56], anchor: leftOf(KUBELET) } }));
  actors.set("socket", socket(root, { at: { x: KUBELET.x + KUBELET.w, y: PLUGGED.y, z: 0 }, sticker: { title: label("cri"), offset: [-60, 70], anchor: [KUBELET.x + KUBELET.w + 0.12, PLUGGED.y + SOCKET.wide, 0.4] } }));
  const runtime = app(root, { at: PLUGGED, size: PART, plug: "x", sticker: { title: label("containerd"), offset: [20, -90], anchor: [PLUGGED.x + PART.w * 0.6, PLUGGED.y + 0.1, PART.h] } });
  plugged(runtime, true);
  actors.set("runtime", runtime);
  actors.set("other", app(root, { at: OTHER, size: PART, plug: "x", sticker: { title: label("crio"), offset: [10, -64], anchor: rightOf(OTHER) } }));
  const mid = PLUGGED.y + PART.d / 2;
  actors.set("starts", link(root, [PLUGGED.x + PART.w + 0.3, mid, 0], [RUN.x - 0.8, mid, 0], { style: "call", cls: "link" }));
  actors.set("running", container(root, { at: RUN, size: RUN, sticker: { title: label("container"), offset: [20, -60], anchor: rightOf(RUN) } }));

  actors.set("laptop", laptop(root, { at: LAPTOP, size: LAPTOP, sticker: { title: label("laptop"), sub: [label("builds")], offset: [-20, 70], anchor: [LAPTOP.x + 1.2, LAPTOP.y + LAPTOP.d, LAPTOP.h] } }));
  actors.set("built", link(root, point(-2.7, 0.6), point(-1.8, 0.6), { style: "call", cls: "link" }));
  actors.set("image", image(root, { at: IMAGE, size: IMAGE, sticker: { title: label("image"), offset: [-10, -70], anchor: [IMAGE.x + 0.2, IMAGE.y + 0.1, 0.7] } }));
  actors.set("oci", stamp(root, { at: [IMAGE.x + IMAGE.w, IMAGE.y + IMAGE.d, 0], text: label("oci") }));
  RUNNERS.forEach((b, i) => {
    actors.set(`to-${i}`, link(root, point(2, i ? 1.1 : -0.1), point(3.7, i ? 2.2 : -1.2), { style: "call", cls: "link" }));
    actors.set(`runner-${i}`, app(root, { at: b, size: BLOCK, sticker: { title: label(i ? "crio" : "containerd"), offset: [20, i ? 56 : -56], anchor: rightOf(b) } }));
  });
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const REST = ["row-engine", "row-containerd", "row-container", "step-2", "step-3"];
const HOLDS: Record<ChainState["picture"], readonly string[]> = {
  chain: ["row-kubelet", "row-dockershim", "step-0", "step-1", ...REST],
  direct: ["kubelet", "socket", "runtime", "starts", "running"],
  choice: ["kubelet", "socket", "runtime", "other"],
  removed: ["row-kubelet", "gone", ...REST],
  image: ["laptop", "built", "image", "oci", "to-0", "to-1", "runner-0", "runner-1"],
};
const LIGHTS: Record<ChainState["picture"], readonly string[]> = { chain: ["row-dockershim"], direct: ["runtime"], choice: ["other"], removed: ["gone"], image: ["image"] };
const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: ChainState): Record<string, ActorView> {
  const p = s.picture;
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[p].includes(id) ? 1 : 0, lit: LIGHTS[p].includes(id) }]));
}

function render(actors: Map<string, SVGGElement>, s: ChainState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    if (a.at) place(el, a.at);
    lit(el, !!a.lit);
  }
}

export const scene: SceneScript<ChainState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<ChainState>({ view }) };
