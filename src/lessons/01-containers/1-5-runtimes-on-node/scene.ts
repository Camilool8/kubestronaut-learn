import { app, caption, card, container, floor, image, link, lit, plugged, region, resource, socket, SOCKET } from "../../../engine/builders";
import { leftOf, rightOf, seen, type Box, type Offset } from "../../../engine/layout";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 1.5 scene: lesson 0.10's kubelet with containerd in its CRI socket, then containerd at work on the left and what it
 * makes on the right: a sandbox that fills up with a network, files and, once runc has run, a container.
 */
export interface NodeState {
  picture: "asks" | "sandbox" | "files" | "runc" | "class" | "whole";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  asks: { picture: "asks" },
  sandbox: { picture: "sandbox" },
  files: { picture: "files" },
  runc: { picture: "runc" },
  "runtime-class": { picture: "class" },
  recap: { picture: "whole" },
} satisfies Record<string, NodeState>;

type Picture = NodeState["picture"];
const RUNNING: Record<Picture, number> = { asks: 0, sandbox: 0, files: 0, runc: 1, class: 2, whole: 1 };
/** The fact: the containers that run in the picture. */
export const facts = (s: NodeState) => [{ id: "running", value: RUNNING[s.picture] }];

/* ---------------------------------------------------------------- layout (grid tiles) */

const KUBELET = seen(-1.6, -0.6, { w: 2.4, d: 2.4, h: 1 });
const PART = { w: 1.7, d: SOCKET.wide, h: 0.66 };
const PLUGGED: Box = { x: KUBELET.x + KUBELET.w + SOCKET.deep, y: KUBELET.y + (KUBELET.d - PART.d) / 2, z: 0, ...PART };

const BLOCK = { w: 1.5, d: 1.5, h: 0.8 };
const RUNTIME = seen(-5.6, 0.4, BLOCK);
/** The sandbox, a line on the floor seen as a row: the network, the files, the container. */
const SANDBOX = { ...seen(4, 0.4, { w: 5.4, d: 2, h: 0 }) };
const inside = (i: number) => ({ x: SANDBOX.x + 0.4 + i * 1.35, y: SANDBOX.y + 0.5, z: 0 });
const NETWORK = inside(0);
const FILES = inside(1);
const BOX: Box = { ...inside(2), x: SANDBOX.x + 3.65, y: SANDBOX.y + 0.35, w: 1.3, d: 1.3, h: 0.8 };
const IMAGE = seen(-2.6, 3.4, { w: 1.5, d: 1.5, h: 0.2 });
const RUNC = seen(-1.6, 0.4, { w: 1.2, d: 1.2, h: 0.66 });

const FORK = [seen(0, -2.2, { w: 1.3, d: 1.3, h: 0.7 }), seen(0, 3, { w: 1.3, d: 1.3, h: 0.7 })] as const;
const ENDS = [seen(5, -2.2, { w: 1.4, d: 1.4, h: 0.8 }), seen(5, 3, { w: 1.4, d: 1.4, h: 0.8 })] as const;

/** A point on the floor as it looks: `across` and `down` from the centre. */
const point = (across: number, down: number): Pt3 => {
  const { x, y } = seen(across, down, { w: 0, d: 0, h: 0 });
  return [x, y, 0];
};

const LABEL_KEYS = ["kubelet", "cri", "containerd", "sandbox", "network", "image", "files", "runc", "runsc", "container", "usual", "stronger"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });

  actors.set("kubelet", resource(root, { kind: "node", at: KUBELET, size: KUBELET, icon: "kubelet", sticker: { title: label("kubelet"), offset: [-30, -56], anchor: leftOf(KUBELET) } }));
  actors.set("socket", socket(root, { at: { x: KUBELET.x + KUBELET.w, y: PLUGGED.y, z: 0 }, sticker: { title: label("cri"), offset: [-60, 70], anchor: [KUBELET.x + KUBELET.w + 0.12, PLUGGED.y + SOCKET.wide, 0.4] } }));
  const plug = app(root, { at: PLUGGED, size: PART, plug: "x", sticker: { title: label("containerd"), offset: [40, -70], anchor: rightOf(PLUGGED) } });
  plugged(plug, true);
  actors.set("plugged", plug);

  actors.set("sandbox", region(root, { at: SANDBOX, size: SANDBOX, line: "dashed", fill: true }));
  actors.set("name-sandbox", caption(root, { title: label("sandbox"), anchor: [SANDBOX.x + 0.9, SANDBOX.y, 0], offset: [20, -56] }));
  actors.set("network", card(root, { sign: "network", at: NETWORK }));
  actors.set("files", card(root, { sign: "files", at: FILES }));
  const front = (c: { x: number; y: number }): Pt3 => [c.x + 0.4, c.y + 0.98, 0.1];
  actors.set("name-network", caption(root, { title: label("network"), anchor: front(NETWORK), offset: [-20, 80] }));
  actors.set("name-files", caption(root, { title: label("files"), anchor: front(FILES), offset: [-10, 80] }));

  actors.set("containerd", app(root, { at: RUNTIME, size: BLOCK, sticker: { title: label("containerd"), offset: [-20, -60], anchor: leftOf(RUNTIME) } }));
  actors.set("makes", link(root, point(-3.8, 0.4), point(0.4, 0.4), { style: "call", cls: "link" }));
  actors.set("runc", app(root, { at: RUNC, size: RUNC, sticker: { title: label("runc"), offset: [-10, -70], anchor: [RUNC.x + 0.12, RUNC.y + 0.12, RUNC.h] } }));
  actors.set("calls", link(root, point(-3.8, 0.4), point(-3.1, 0.4), { style: "call", cls: "link" }));
  actors.set("starts", link(root, point(-0.1, 0.4), point(0.6, 0.4), { style: "call", cls: "link" }));
  actors.set("container", container(root, { at: BOX, size: BOX }));
  actors.set("name-container", caption(root, { title: label("container"), anchor: [BOX.x + BOX.w, BOX.y + BOX.d * 0.5, 0.2], offset: [30, 60] }));
  actors.set("image", image(root, { at: IMAGE, size: IMAGE, gap: 0.07, sticker: { title: label("image"), offset: [-50, 20], anchor: leftOf({ ...IMAGE, h: 0.74 }) } }));
  actors.set("unpacks", link(root, point(-0.7, 3), point(2.5, 2.3), { style: "call", cls: "link" }));

  // Two ways to a container.
  FORK.forEach((b, i) => {
    const offset: Offset = i ? [-10, 70] : [-10, -70];
    actors.set(`fork-${i}`, link(root, point(-3.9, i ? 1 : -0.2), point(-1.5, i ? 2.4 : -1.7), { style: "call", cls: "link" }));
    actors.set(`way-${i}`, app(root, { at: b, size: b, sticker: { title: label(i ? "runsc" : "runc"), sub: [label(i ? "stronger" : "usual")], offset, anchor: i ? [b.x + b.w * 0.5, b.y + b.d, 0.3] : [b.x + 0.12, b.y + 0.12, b.h] } }));
    actors.set(`to-${i}`, link(root, point(1.5, i ? 3 : -2.2), point(3.4, i ? 3 : -2.2), { style: "call", cls: "link" }));
    actors.set(`end-${i}`, container(root, { at: ENDS[i]!, size: ENDS[i]!, ...(i ? {} : { sticker: { title: label("container"), offset: [30, -50] as Offset, anchor: rightOf(ENDS[0]) } }) }));
  });
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const PLACE = ["containerd", "sandbox", "name-sandbox", "network"];
const DONE = [...PLACE, "files", "runc", "calls", "starts", "container", "name-container"];
const HOLDS: Record<Picture, readonly string[]> = {
  asks: ["kubelet", "socket", "plugged"],
  sandbox: [...PLACE, "makes", "name-network"],
  files: [...PLACE, "image", "files", "unpacks", "name-files"],
  runc: DONE,
  class: ["containerd", "fork-0", "fork-1", "way-0", "way-1", "to-0", "to-1", "end-0", "end-1"],
  whole: [...DONE, "name-network", "name-files"],
};
const LIGHTS: Partial<Record<Picture, readonly string[]>> = { asks: ["plugged"], sandbox: ["sandbox"], files: ["files"], runc: ["runc"], class: ["way-1"] };
const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: NodeState): Record<string, ActorView> {
  const p = s.picture;
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[p].includes(id) ? 1 : 0, lit: LIGHTS[p]?.includes(id) ?? false }]));
}

function render(actors: Map<string, SVGGElement>, s: NodeState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
  }
}

export const scene: SceneScript<NodeState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<NodeState>({ view }) };
