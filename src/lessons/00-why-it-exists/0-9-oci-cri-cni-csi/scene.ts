import { app, caption, floor, image, laptop, link, lit, plugged, resource, server, socket, solid, SOCKET, stamp } from "../../../engine/builders";
import { leftOf, rightOf, seen, type Box, type Offset } from "../../../engine/layout";
import { helm } from "../../../engine/outlines";
import { place, setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 0.9 scene: it starts from the end of 0.8, where Docker's image goes to Kubernetes, and stamps the image. Then the
 * kubelet from close up: a runtime that is part of it, and one that is plugged into it; then a server with three sockets.
 */
export interface SocketState {
  picture: "image" | "built-in" | "cri" | "three";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  oci: { picture: "image" },
  "built-in": { picture: "built-in" },
  cri: { picture: "cri" },
  "cni-csi": { picture: "three" },
  recap: { picture: "three" },
} satisfies Record<string, SocketState>;

const STANDARDS: Record<SocketState["picture"], number> = { image: 1, "built-in": 1, cri: 2, three: 4 };
/** The fact: the standards the lesson has named by then. */
export const facts = (s: SocketState) => [{ id: "standards", value: STANDARDS[s.picture] }];

/* ---------------------------------------------------------------- layout (grid tiles) */

/** As in 0.8's last picture. */
const LAPTOP = seen(-6, 0.4, { w: 3.2, d: 2.8, h: 0.32 });
const IMAGE = seen(0, 0.4, { w: 1.7, d: 1.7, h: 0.2 });
const WHEEL = helm(2.4);
const PROJECT = seen(5.4, 0.4, { w: WHEEL.w, d: WHEEL.d, h: 0.4 });

/** The kubelet, with a runtime on its right side, down the x axis. */
const KUBELET = seen(-2.6, -1, { w: 2.4, d: 2.4, h: 1 });
const PART = { w: 1.7, d: SOCKET.wide, h: 0.66 };
const against = (gap: number): Box => ({ x: KUBELET.x + KUBELET.w + gap, y: KUBELET.y + (KUBELET.d - PART.d) / 2, z: 0, ...PART });
const INSIDE = against(-0.08);
const PLUGGED = against(SOCKET.deep);
const OTHER: Box = { ...PLUGGED, x: PLUGGED.x + 2.9, y: PLUGGED.y - 1.6 };

/** A server with three sockets along its front, one part in each. */
const LONG = seen(0.8, -1, { w: 8, d: 1.9, h: 1 });
const SLOTS = [0.7, 2.9, 5.1].map((x) => ({ x: LONG.x + x, y: LONG.y + LONG.d, z: 0 }));
const FRONT = { w: SOCKET.wide, d: 1.5, h: 0.66 };
const PARTS = SLOTS.map((s): Box => ({ x: s.x, y: s.y + SOCKET.deep, z: 0, ...FRONT }));

/** A point on the floor as it looks: `across` and `down` from the centre. */
const point = (across: number, down: number): Pt3 => {
  const { x, y } = seen(across, down, { w: 0, d: 0, h: 0 });
  return [x, y, 0];
};

const LABEL_KEYS = ["laptop", "builds", "image", "kubernetes", "runs", "oci", "kubelet", "runtime", "other", "cri", "server", "cni", "csi", "networkPart", "storagePart"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });

  actors.set("laptop", laptop(root, { at: LAPTOP, size: LAPTOP, sticker: { title: label("laptop"), sub: [label("builds")], offset: [-20, 70], anchor: [LAPTOP.x + 1.2, LAPTOP.y + LAPTOP.d, LAPTOP.h] } }));
  actors.set("built", link(root, point(-2.7, 0.6), point(-1.8, 0.6), { style: "call", cls: "link" }));
  actors.set("image", image(root, { at: IMAGE, size: IMAGE, sticker: { title: label("image"), offset: [10, -64], anchor: [IMAGE.x + IMAGE.w * 0.9, IMAGE.y + 0.1, 0.7] } }));
  actors.set("started", link(root, point(2, 0.6), point(2.9, 0.6), { style: "call", cls: "link" }));
  actors.set("project", solid(root, { kind: "chip", cls: "project", at: PROJECT, h: PROJECT.h, shape: WHEEL, marks: WHEEL.marks, sticker: { title: label("kubernetes"), sub: [label("runs")], offset: [10, -64], anchor: [PROJECT.x + PROJECT.w * 0.72, PROJECT.y + PROJECT.d * 0.1, PROJECT.h] } }));
  actors.set("stamp", stamp(root, { at: [IMAGE.x + IMAGE.w, IMAGE.y + IMAGE.d, 0], text: label("oci") }));

  actors.set("kubelet", resource(root, { kind: "node", at: KUBELET, size: KUBELET, icon: "kubelet", sticker: { title: label("kubelet"), offset: [-30, -56], anchor: leftOf(KUBELET) } }));
  actors.set("socket", socket(root, { at: { x: KUBELET.x + KUBELET.w, y: PLUGGED.y, z: 0 }, sticker: { title: label("cri"), offset: [-60, 70], anchor: [KUBELET.x + KUBELET.w + 0.12, PLUGGED.y + SOCKET.wide, 0.4] } }));
  const inside = app(root, { at: INSIDE, size: PART });
  actors.set("inside", inside);
  actors.set("name-inside", caption(root, { title: label("runtime"), anchor: [INSIDE.x + PART.w, INSIDE.y + PART.d * 0.9, PART.h], offset: [50, 50] }));
  const runtime = app(root, { at: PLUGGED, size: PART, plug: "x", sticker: { title: label("runtime"), offset: [40, 60], anchor: [PLUGGED.x + PART.w, PLUGGED.y + PART.d * 0.9, PART.h] } });
  plugged(runtime, true);
  actors.set("runtime", runtime);
  actors.set("other", app(root, { at: OTHER, size: PART, plug: "x", sticker: { title: label("other"), offset: [10, -64], anchor: rightOf(OTHER) } }));

  actors.set("long", server(root, { at: LONG, size: LONG, sticker: { title: label("server"), offset: [-20, -60], anchor: [LONG.x + 0.12, LONG.y + 0.12, LONG.h] } }));
  const parts = [["runtime", "cri"], ["networkPart", "cni"], ["storagePart", "csi"]] as const;
  parts.forEach(([title, sub], i) => {
    const s = SLOTS[i]!;
    const b = PARTS[i]!;
    actors.set(`socket-${i}`, socket(root, { at: s, facing: "y" }));
    const offset = ([[-70, -20], [-60, 50], [40, 44]] as const satisfies readonly Offset[])[i]!;
    const g = app(root, { at: b, size: FRONT, plug: "y", sticker: { title: label(title), sub: [label(sub)], offset, anchor: [i === 2 ? b.x + b.w - 0.1 : b.x + 0.2, b.y + b.d, i === 2 ? 0 : b.h * 0.6] } });
    plugged(g, true);
    actors.set(`part-${i}`, g);
  });
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const HOLDS: Record<SocketState["picture"], readonly string[]> = {
  image: ["laptop", "built", "image", "started", "project", "stamp"],
  "built-in": ["kubelet", "inside", "name-inside"],
  cri: ["kubelet", "socket", "runtime", "other"],
  three: ["long", "socket-0", "socket-1", "socket-2", "part-0", "part-1", "part-2"],
};
const LIGHTS: Record<SocketState["picture"], readonly string[]> = { image: ["image"], "built-in": [], cri: ["socket"], three: ["socket-0", "socket-1", "socket-2"] };
const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: SocketState): Record<string, ActorView> {
  const p = s.picture;
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[p].includes(id) ? 1 : 0, lit: LIGHTS[p].includes(id) }]));
}

function render(actors: Map<string, SVGGElement>, s: SocketState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    if (a.at) place(el, a.at);
    lit(el, !!a.lit);
  }
}

export const scene: SceneScript<SocketState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<SocketState>({ view }) };
