import { app, caption, floor, glyph, link, lit, region, resource } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { splitGlyph } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 14.1 scene: one machine from close up, the node plate of 2.1. It gets what kubeadm expects, one thing per step: the runtime,
 * the cgroup driver, forwarding, no swap, and the tools.
 */
export interface MachineState {
  picture: "bare" | "runtime" | "cgroups" | "forward" | "swap" | "tools";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  bare: { picture: "bare" },
  runtime: { picture: "runtime" },
  cgroups: { picture: "cgroups" },
  forward: { picture: "forward" },
  swap: { picture: "swap" },
  tools: { picture: "tools" },
  recap: { picture: "tools" },
} satisfies Record<string, MachineState>;

type Picture = MachineState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  bare: ["machine", "need-runtime", "need-forward", "need-kubelet", "name-bare"],
  runtime: ["machine", "runtime", "need-forward", "need-kubelet", "name-rt"],
  cgroups: ["machine", "runtime", "kubelet", "need-forward", "same", "name-rt-plain", "name-limits", "name-same"],
  forward: ["machine", "runtime", "kubelet", "forward", "out", "name-fwd"],
  swap: ["machine", "runtime", "no-kubelet", "forward", "swap", "name-swap", "name-down"],
  tools: ["machine", "runtime", "kubelet", "forward", "kubeadm", "name-tool", "name-ready"],
};
const LIGHTS: Record<Picture, string> = { bare: "machine", runtime: "runtime", cgroups: "same", forward: "forward", swap: "swap", tools: "kubeadm" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const PLATE = 0.3;
const BIG = seen(0, 0, { w: 6.6, d: 6.6, h: PLATE });
const PART = { w: 1.6, d: 1.6, h: 0.75 };
const KUBELET = seen(-3.4, 0, PART, PLATE);
const RUNTIME = seen(0, 3.1, PART, PLATE);
const FORWARD = seen(3.4, 0, PART, PLATE);
const BACK = seen(0, -3.2, PART, PLATE);
/** Under the kubelet and the runtime: what they have in common. */
const SAME = { x: KUBELET.x - 0.3, y: KUBELET.y - 0.3, z: PLATE, w: RUNTIME.x + RUNTIME.w - KUBELET.x + 0.6, d: RUNTIME.y + RUNTIME.d - KUBELET.y + 0.6, h: 0 };

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["machine", "linux", "rt", "rtSub", "kubelet", "limits", "same", "sameSub", "fwd", "fwdSub", "swap", "swapSub", "down", "downSub", "tool", "toolSub", "ready", "readySub"] as const;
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
  const gone = (id: string, b: Box) => actors.set(id, resource(root, { kind: "ghost", at: b, size: b }));
  actors.set("machine", resource(root, { kind: "node", at: BIG, size: BIG }));
  const edge: Pt3 = [BIG.x, BIG.y + 2.4, PLATE];
  text("name-bare", "machine", ["linux"], edge, [-40, -46]);
  text("name-ready", "ready", ["readySub"], [BIG.x + 2.4, BIG.y + BIG.d, 0.1], [-50, 60]);
  gone("need-runtime", RUNTIME);
  gone("need-forward", FORWARD);
  gone("need-kubelet", KUBELET);

  actors.set("same", region(root, { at: SAME, size: SAME, line: "dashed" }));
  actors.set("runtime", app(root, { at: RUNTIME, size: RUNTIME }));
  text("name-rt", "rt", ["rtSub"], below(RUNTIME), [60, 40]);
  text("name-rt-plain", "rt", [], below(RUNTIME), [60, 40]);
  text("name-same", "same", ["sameSub"], [SAME.x + 0.4, SAME.y + SAME.d, PLATE], [-60, 40]);
  actors.set("kubelet", resource(root, { kind: "node", at: KUBELET, size: KUBELET, icon: "kubelet" }));
  text("name-limits", "kubelet", ["limits"], above(KUBELET), [-50, -60]);

  // A packet comes in, and goes on to another machine.
  const forward = resource(root, { kind: "network", at: FORWARD, size: FORWARD });
  glyph(forward, splitGlyph(1.1), { x: FORWARD.x + 0.25, y: FORWARD.y + 0.25, z: PLATE + FORWARD.h });
  actors.set("forward", forward);
  call("out", point(5, 0.2), point(7.6, 0.2));
  text("name-fwd", "fwd", ["fwdSub"], above(FORWARD), [30, -60]);

  // Swap is on, and the kubelet does not start.
  actors.set("swap", resource(root, { kind: "chip", at: BACK, size: BACK }));
  text("name-swap", "swap", ["swapSub"], above(BACK), [40, -30]);
  gone("no-kubelet", KUBELET);
  text("name-down", "down", ["downSub"], above(KUBELET), [-50, -60]);

  actors.set("kubeadm", app(root, { at: BACK, size: BACK }));
  text("name-tool", "tool", ["toolSub"], above(BACK), [40, -30]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: MachineState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: MachineState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
  }
}

export const scene: SceneScript<MachineState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<MachineState>({ view }) };
