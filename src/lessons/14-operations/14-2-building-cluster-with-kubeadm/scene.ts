import { app, caption, door, floor, glyph, laptop, link, lit, pod, podStatus, resource, solid } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { disc, loopGlyph, note, slotsGlyph } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 14.2 scene: kubeadm makes a control plane of the first machine: files, and the kubelet that starts them. Then the parts of 2.1 are there,
 * you get your key file, the network plugin comes, and a second machine joins.
 */
export interface BuildState {
  picture: "init" | "files" | "admin" | "network" | "join" | "token" | "done";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  init: { picture: "init" },
  files: { picture: "files" },
  admin: { picture: "admin" },
  network: { picture: "network" },
  join: { picture: "join" },
  token: { picture: "token" },
  recap: { picture: "done" },
} satisfies Record<string, BuildState>;

type Picture = BuildState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  init: ["plate", "kubelet", "kubeadm", "runs", "name-first", "name-tool"],
  files: ["plate", "kubelet", "file-1", "file-2", "file-3", "file-4", "reads", "name-files", "name-reads"],
  admin: ["plate", "api", "etcd", "sched", "cm", "admin", "laptop", "uses", "name-cp", "name-admin", "name-you"],
  network: ["plate", "api", "etcd", "sched", "cm", "plugin", "brings", "name-nr", "name-net"],
  join: ["plate", "api", "etcd", "sched", "cm", "worker", "worker-kubelet", "joins", "name-cp-plain", "name-join"],
  token: ["plate", "api", "etcd", "sched", "cm", "worker", "worker-kubelet", "joins", "token", "name-token", "name-join"],
  done: ["plate", "api", "etcd", "sched", "cm", "worker", "worker-kubelet", "pod-app", "name-cp", "name-ready"],
};
const LIGHTS: Record<Picture, string> = { init: "kubeadm", files: "file-1", admin: "admin", network: "plugin", join: "worker", token: "token", done: "worker" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const PAPER = note(1.25);
const PLATE = 0.3;
const CP = seen(-3.4, 0, { w: 5.6, d: 5.6, h: PLATE });
const API = seen(-3.4, -2.7, { w: 1.6, d: 1.5, h: 1.2 }, PLATE);
const ETCD = seen(-0.5, 0, { w: 1.4, d: 1.4, h: 0.85 }, PLATE);
const SCHED = seen(-6.3, 0, { w: 1.4, d: 1.4, h: 0.55 }, PLATE);
const CM = seen(-3.4, 2.9, { w: 1.4, d: 1.4, h: 0.55 }, PLATE);
/** Before the parts are there: the kubelet, and the files that it reads. */
const KUBELET = seen(-3.4, -2.2, { w: 1.5, d: 1.5, h: 0.8 }, PLATE);
const FILES = [[-4.9, 0.4], [-1.9, 0.4], [-4.8, 2.5], [-2, 2.5]].map(([x, y]) => seen(x!, y!, { w: PAPER.w, d: PAPER.d, h: 0.1 }, PLATE));
const SIDE = { w: 1.7, d: 1.7, h: 0.8 };
const TOOL = seen(5.4, 0, SIDE);
const ADMIN = seen(4.6, -2.6, { w: PAPER.w, d: PAPER.d, h: 0.1 });
const LAPTOP = seen(6, 2.2, { w: 1.9, d: 1.9, h: 0.2 });
const WORKER = seen(6, 0, { w: 3.2, d: 3.2, h: PLATE });
const WORKER_KUBELET = seen(4.9, 0, { w: 1.2, d: 1.2, h: 0.6 }, PLATE);
const POD = seen(7.1, 0, { w: 1.1, d: 1.25, h: 1.1 }, PLATE);
const TOKEN = seen(2.6, 4.4, { w: PAPER.w, d: PAPER.d, h: 0.1 });

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["first", "firstSub", "tool", "toolSub", "files", "filesSub", "kubelet", "reads", "cp", "four", "admin", "adminSub", "you", "yours", "nr", "nrSub", "net", "netSub", "worker", "join", "token", "tokenSub", "ready", "readySub"] as const;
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
  actors.set("plate", resource(root, { kind: "control-plane", at: CP, size: CP }));
  const edge: Pt3 = [CP.x, CP.y + 2, PLATE];
  const front: Pt3 = [CP.x + CP.w - 0.6, CP.y + CP.d, 0.1];
  text("name-first", "first", ["firstSub"], edge, [-20, -60]);
  text("name-cp", "cp", ["four"], edge, [-20, -60]);
  text("name-cp-plain", "cp", [], edge, [-20, -60]);
  text("name-nr", "nr", ["nrSub"], edge, [-20, -60]);

  // kubeadm writes, and the kubelet starts.
  actors.set("kubelet", resource(root, { kind: "node", at: KUBELET, size: KUBELET, icon: "kubelet" }));
  text("name-reads", "kubelet", ["reads"], above(KUBELET), [40, -40]);
  actors.set("kubeadm", app(root, { at: TOOL, size: TOOL }));
  call("runs", point(3.8, 0.2), point(1.8, 0.2));
  text("name-tool", "tool", ["toolSub"], above(TOOL), [10, -60]);
  FILES.forEach((b, i) => paper(`file-${i + 1}`, b));
  call("reads", point(-3.4, 0.6, PLATE), point(-3.4, -0.7, PLATE));
  text("name-files", "files", ["filesSub"], front, [10, 60]);

  // The four parts of the control plane, as in 2.1.
  const four = resource(root, { kind: "control-plane", at: API, size: API, icon: "api" });
  door(four, { at: API, d: API.d, x: API.w * 0.33, w: API.w * 0.36, h: API.h * 0.6 });
  actors.set("api", four);
  const sched = resource(root, { kind: "control-plane", at: SCHED, size: SCHED });
  glyph(sched, slotsGlyph(SCHED.w * 0.6), { x: SCHED.x + SCHED.w * 0.2, y: SCHED.y + SCHED.d * 0.2, z: SCHED.z + SCHED.h });
  actors.set("sched", sched);
  const cm = resource(root, { kind: "control-plane", at: CM, size: CM });
  glyph(cm, loopGlyph(CM.w * 0.74), { x: CM.x + CM.w * 0.13, y: CM.y + CM.d * 0.13, z: CM.z + CM.h });
  actors.set("cm", cm);
  actors.set("etcd", solid(root, { kind: "control-plane", cls: "etcd", at: ETCD, h: ETCD.h, shape: { ring: disc(ETCD.w), w: ETCD.w, d: ETCD.d }, bands: [ETCD.h * 0.34, ETCD.h * 0.68], icon: "etcd", iconFrac: 0.6 }));

  // Your file with full rights.
  paper("admin", ADMIN);
  text("name-admin", "admin", ["adminSub"], above(ADMIN), [40, -40]);
  actors.set("laptop", laptop(root, { at: LAPTOP, size: LAPTOP }));
  call("uses", point(5.2, -1), point(5.6, 0.6));
  text("name-you", "you", ["yours"], below(LAPTOP), [10, 50]);

  // The network, and the second machine.
  actors.set("plugin", app(root, { at: TOOL, size: TOOL }));
  call("brings", point(3.8, 0.2), point(1.8, 0.2));
  text("name-net", "net", ["netSub"], above(TOOL), [10, -60]);
  actors.set("worker", resource(root, { kind: "node", at: WORKER, size: WORKER }));
  actors.set("worker-kubelet", resource(root, { kind: "node", at: WORKER_KUBELET, size: WORKER_KUBELET, icon: "kubelet" }));
  call("joins", point(3, 0.2), point(1.8, 0.2));
  const far: Pt3 = [WORKER.x + WORKER.w, WORKER.y + 0.6, PLATE];
  text("name-join", "worker", ["join"], far, [10, -70]);
  text("name-ready", "ready", ["readySub"], far, [10, -70]);
  make("app", POD);
  paper("token", TOKEN);
  text("name-token", "token", ["tokenSub"], below(TOKEN), [30, 40]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: BuildState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: BuildState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<BuildState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<BuildState>({ view }) };
