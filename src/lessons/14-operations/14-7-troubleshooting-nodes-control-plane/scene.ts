import { app, caption, door, floor, glyph, link, lit, pod, podStatus, resource, solid, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { disc, loopGlyph, note, slotsGlyph } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 14.7 scene: the control plane and one worker of 14.2, seen from kubectl. First the worker is sick: its kubelet, its runtime.
 * Then the control plane: the API server is down, and after that the scheduler and the controller manager.
 */
export interface SickState {
  picture: "look" | "silent" | "service" | "runtime" | "api" | "others" | "done";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  look: { picture: "look" },
  silent: { picture: "silent" },
  kubelet: { picture: "service" },
  runtime: { picture: "runtime" },
  api: { picture: "api" },
  others: { picture: "others" },
  recap: { picture: "done" },
} satisfies Record<string, SickState>;

type Picture = SickState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  look: ["cp", "api", "etcd", "sched", "cm", "worker", "name-you", "name-nr"],
  silent: ["cp", "api", "etcd", "sched", "cm", "worker", "no-kubelet", "pod-app", "name-silent", "name-pods"],
  service: ["cp", "api", "etcd", "sched", "cm", "worker", "kubelet", "runtime", "pod-app", "name-svc"],
  runtime: ["cp", "api", "etcd", "sched", "cm", "worker", "kubelet", "runtime", "pod-app", "name-rt"],
  api: ["cp", "no-api", "etcd", "sched", "cm", "file", "starts", "stamp-refused", "name-api-down", "name-file"],
  others: ["cp", "api", "etcd", "no-sched", "no-cm", "name-sched", "name-cm"],
  done: ["cp", "api", "etcd", "sched", "cm", "worker", "kubelet", "pod-app", "name-you", "name-ok"],
};
const LIGHTS: Record<Picture, string> = { look: "worker", silent: "no-kubelet", service: "kubelet", runtime: "runtime", api: "file", others: "no-sched", done: "worker" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const PAPER = note(1.5);
const PLATE = 0.3;
const CP = seen(-3.3, 0, { w: 4.8, d: 4.8, h: PLATE });
const API = seen(-3.3, -2.3, { w: 1.4, d: 1.3, h: 1.05 }, PLATE);
const ETCD = seen(-0.9, 0, { w: 1.2, d: 1.2, h: 0.75 }, PLATE);
const SCHED = seen(-5.7, 0, { w: 1.2, d: 1.2, h: 0.5 }, PLATE);
const CM = seen(-3.3, 2.4, { w: 1.2, d: 1.2, h: 0.5 }, PLATE);
const WORKER = seen(4.9, 0, { w: 3.4, d: 3.4, h: PLATE });
const KUBELET = seen(3.3, 0, { w: 1.2, d: 1.2, h: 0.6 }, PLATE);
const RUNTIME = seen(4.9, 1.7, { w: 1.2, d: 1.2, h: 0.6 }, PLATE);
const POD = seen(6.5, 0, { w: 1.05, d: 1.2, h: 1.05 }, PLATE);
const FILE = seen(4.6, 0, { w: PAPER.w, d: PAPER.d, h: 0.1 });

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["you", "ask", "nr", "nrSub", "silent", "silentSub", "pods", "podsSub", "svc", "svcSub", "rt", "rtSub", "refused", "apiDown", "apiSub", "file", "fileSub", "sched", "schedSub", "cm", "cmSub", "ok", "okSub"] as const;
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
  const gone = (id: string, b: Box) => actors.set(id, resource(root, { kind: "ghost", at: b, size: b }));
  const paper = (id: string, b: Box) => actors.set(id, solid(root, { kind: "chip", cls: "chip", at: b, h: b.h, shape: PAPER, marks: PAPER.marks }));
  const seal = (id: string, text: LabelKey, at: Pt3) => actors.set(id, stamp(root, { at, text: label(text) }));
  actors.set("cp", resource(root, { kind: "control-plane", at: CP, size: CP }));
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

  text("name-you", "you", ["ask"], above(API), [-40, -40]);

  // The worker, and what is on it.
  actors.set("worker", resource(root, { kind: "node", at: WORKER, size: WORKER }));
  actors.set("kubelet", resource(root, { kind: "node", at: KUBELET, size: KUBELET, icon: "kubelet" }));
  actors.set("runtime", app(root, { at: RUNTIME, size: RUNTIME }));
  make("app", POD);
  gone("no-kubelet", KUBELET);
  const foot: Pt3 = [WORKER.x + WORKER.w - 0.1, WORKER.y + WORKER.d - 0.1, 0];
  text("name-nr", "nr", ["nrSub"], foot, [10, 50]);
  text("name-ok", "ok", ["okSub"], foot, [10, 50]);
  text("name-silent", "silent", ["silentSub"], above(KUBELET), [20, -60]);
  text("name-svc", "svc", ["svcSub"], above(KUBELET), [-20, -60]);
  text("name-pods", "pods", ["podsSub"], below(POD), [10, 70]);
  text("name-rt", "rt", ["rtSub"], below(RUNTIME), [30, 50]);

  // The control plane without its API server, and the file that starts it.
  gone("no-api", API);
  text("name-api-down", "apiDown", ["apiSub"], above(API), [30, -40]);
  paper("file", FILE);
  text("name-file", "file", ["fileSub"], [FILE.x + FILE.w - 0.2, FILE.y + FILE.d - 0.2, 0.1], [0, 60]);
  call("starts", point(3, 0), point(1.4, 0));
  seal("stamp-refused", "refused", point(-7.4, -3.6));
  gone("no-sched", SCHED);
  gone("no-cm", CM);
  text("name-sched", "sched", ["schedSub"], above(SCHED), [-40, -60]);
  text("name-cm", "cm", ["cmSub"], below(CM), [40, 50]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: SickState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: SickState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<SickState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<SickState>({ view }) };
