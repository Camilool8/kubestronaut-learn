import { app, caption, floor, link, lit, plugged, pod, podStatus, resource, socket, SOCKET } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 13.1 scene: the kubelet of 0.9 with its sockets, and one part after another plugs in while the Pod web waits for it.
 * The runtime plugs into the kubelet, and the network plugin into the runtime. Then each part is missing once.
 */
export interface SocketsState {
  picture: "gaps" | "cri" | "cni" | "csi" | "devices" | "missing" | "done";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  gaps: { picture: "gaps" },
  cri: { picture: "cri" },
  cni: { picture: "cni" },
  csi: { picture: "csi" },
  devices: { picture: "devices" },
  missing: { picture: "missing" },
  recap: { picture: "done" },
} satisfies Record<string, SocketsState>;

type Picture = SocketsState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  gaps: ["kubelet", "socket-cri", "socket-csi", "socket-dev", "no-pod", "name-kubelet", "name-start"],
  cri: ["kubelet", "socket-cri", "socket-csi", "socket-dev", "socket-cni", "runtime", "starts", "pod-web", "name-kubelet", "name-runtime", "name-web"],
  cni: ["kubelet", "socket-cri", "socket-csi", "socket-dev", "socket-cni", "runtime", "network", "starts", "pod-web", "name-runtime", "name-network", "name-addr"],
  csi: ["kubelet", "socket-cri", "socket-csi", "socket-dev", "socket-cni", "runtime", "network", "starts", "driver", "pod-web", "name-driver", "name-vol"],
  devices: ["kubelet", "socket-cri", "socket-csi", "socket-dev", "socket-cni", "runtime", "network", "starts", "driver", "device", "pod-web", "name-device", "name-gpu"],
  missing: ["kubelet", "socket-cri", "socket-csi", "socket-dev", "socket-cni", "runtime", "no-pod", "name-no-net", "name-no-disk", "name-no-dev"],
  done: ["kubelet", "socket-cri", "socket-csi", "socket-dev", "socket-cni", "runtime", "network", "driver", "device", "pod-web", "name-network", "name-driver", "name-device", "name-ready"],
};
const LIGHTS: Record<Picture, string> = { gaps: "kubelet", cri: "runtime", cni: "network", csi: "driver", devices: "device", missing: "runtime", done: "pod-web" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const KUBELET = seen(-3.2, -2.2, { w: 3.6, d: 2.2, h: 1 });
/** A part on the right side of a block, down the x axis, with a socket between them. */
const PART = { w: 1.7, d: SOCKET.wide, h: 0.66 };
const beside = (b: Box): Box => ({ x: b.x + b.w + SOCKET.deep, y: b.y + (b.d - PART.d) / 2, z: 0, ...PART });
const RUNTIME = beside(KUBELET);
const NETWORK = beside(RUNTIME);
/** Two sockets along the front, and the parts in them. */
const FRONT = { w: SOCKET.wide, d: 1.6, h: 0.66 };
const SLOTS = [0.35, 2.05].map((x) => ({ x: KUBELET.x + x, y: KUBELET.y + KUBELET.d, z: 0 }));
const [DRIVER, DEVICE] = SLOTS.map((s): Box => ({ x: s.x, y: s.y + SOCKET.deep, z: 0, ...FRONT })) as [Box, Box];
const WEB = seen(4.4, -3.2, { w: 1.25, d: 1.4, h: 1.2 });

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["kubelet", "kubSub", "web", "start", "run", "runSub", "net", "netSub", "disk", "diskSub", "dev", "devSub", "addr", "vol", "gpu", "noNet", "noNetSub", "noDisk", "noDiskSub", "noDev", "noDevSub", "ready"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });
  const call = (id: string, from: Pt3, to: Pt3) => actors.set(id, link(root, from, to, { style: "call", cls: "link" }));
  const text = (id: string, title: LabelKey, sub: LabelKey[], anchor: Pt3, offset: Offset) => actors.set(id, caption(root, { title: label(title), ...(sub.length ? { sub: sub.map(label) } : {}), anchor, offset }));
  const above = (b: Box): Pt3 => [b.x + 0.1, b.y + 0.1, b.z + b.h];
  const make = (id: string, b: Box) => actors.set(`pod-${id}`, pod(root, { kind: "pod", at: b, size: b, id }));
  const gone = (id: string, b: Box) => actors.set(id, resource(root, { kind: "ghost", at: b, size: b }));
  // The Pod that must start, and what it has by then.
  make("web", WEB);
  gone("no-pod", WEB);
  const top = above(WEB);
  text("name-start", "web", ["start"], top, [20, -40]);
  text("name-web", "web", [], top, [20, -40]);
  text("name-addr", "web", ["addr"], top, [20, -40]);
  text("name-vol", "web", ["vol"], top, [20, -40]);
  text("name-gpu", "web", ["gpu"], top, [20, -40]);
  text("name-ready", "web", ["ready"], top, [20, -40]);

  // The kubelet and its sockets.
  actors.set("kubelet", resource(root, { kind: "node", at: KUBELET, size: KUBELET, icon: "kubelet" }));
  text("name-kubelet", "kubelet", ["kubSub"], above(KUBELET), [-20, -40]);
  actors.set("socket-cri", socket(root, { at: { x: KUBELET.x + KUBELET.w, y: RUNTIME.y, z: 0 } }));
  actors.set("socket-csi", socket(root, { at: SLOTS[0]!, facing: "y" }));
  actors.set("socket-dev", socket(root, { at: SLOTS[1]!, facing: "y" }));

  // The parts. The network plugin is the runtime's, and not the kubelet's.
  const part = (id: string, b: Box, plug: "x" | "y") => {
    const g = app(root, { at: b, size: b, plug });
    plugged(g, true);
    actors.set(id, g);
  };
  part("runtime", RUNTIME, "x");
  actors.set("socket-cni", socket(root, { at: { x: RUNTIME.x + RUNTIME.w, y: NETWORK.y, z: 0 } }));
  part("network", NETWORK, "x");
  part("driver", DRIVER, "y");
  part("device", DEVICE, "y");
  call("starts", point(2.2, -0.4), point(3.3, -1.5));
  text("name-runtime", "run", ["runSub"], above(RUNTIME), [-10, -70]);
  const end: Pt3 = [NETWORK.x + NETWORK.w - 0.1, NETWORK.y + NETWORK.d - 0.1, 0];
  text("name-network", "net", ["netSub"], end, [20, 50]);
  text("name-driver", "disk", ["diskSub"], [DRIVER.x + 0.1, DRIVER.y + DRIVER.d * 0.8, DRIVER.h], [-60, -60]);
  text("name-device", "dev", ["devSub"], [DEVICE.x + 0.2, DEVICE.y + DEVICE.d, 0.2], [-30, 70]);

  // What you see when one of them is missing.
  text("name-no-net", "noNet", ["noNetSub"], [RUNTIME.x + RUNTIME.w + SOCKET.deep, RUNTIME.y + 0.2, 0.5], [50, -60]);
  text("name-no-disk", "noDisk", ["noDiskSub"], [SLOTS[0]!.x + 0.2, SLOTS[0]!.y + SOCKET.deep, 0.2], [-60, 40]);
  text("name-no-dev", "noDev", ["noDevSub"], [SLOTS[1]!.x + 0.5, SLOTS[1]!.y + SOCKET.deep, 0.1], [10, 90]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: SocketsState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: SocketsState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, s.picture === "done" ? "ready" : "starting");
  }
}

export const scene: SceneScript<SocketsState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<SocketsState>({ view }) };
