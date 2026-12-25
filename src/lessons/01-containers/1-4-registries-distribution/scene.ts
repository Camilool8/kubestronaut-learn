import { caption, floor, image, link, lit, pod, POD_SIZE, podStatus, registry, resource, stamp, type PodStatus } from "../../../engine/builders";
import { leftOf, rightOf, seen, type Box, type Offset } from "../../../engine/layout";
import { place, setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 1.4 scene: one registry at the back and two nodes in front. A copy of lesson 1.2's image comes down to a node the
 * first time a Pod there needs it; a second Pod finds it; then the registry turns private, and node 2 needs a login.
 */
export interface PullState {
  picture: "pull" | "present" | "always" | "refused" | "secret";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  pull: { picture: "pull" },
  "if-not-present": { picture: "present" },
  always: { picture: "always" },
  private: { picture: "refused" },
  secret: { picture: "secret" },
  recap: { picture: "secret" },
} satisfies Record<string, PullState>;

type Picture = PullState["picture"];
/** The fact: the nodes that have a copy of the image. */
export const facts = (s: PullState) => [{ id: "copies", value: s.picture === "secret" ? 2 : 1 }];

/* ---------------------------------------------------------------- layout (grid tiles) */

const REGISTRY = seen(0, -4.2, { w: 3, d: 2.2, h: 0.75 });
const PLATE = { w: 3.6, d: 3.6, h: 0.3 };
const NODES = [seen(-4.2, 2, PLATE), seen(4.2, 2, PLATE)] as const;
const SMALL = { w: 1.15, d: 1.15, h: 0.17 };
const GAP = 0.06;
const STORED = { x: REGISTRY.x + (REGISTRY.w - SMALL.w) / 2, y: REGISTRY.y + (REGISTRY.d - SMALL.d) / 2, z: REGISTRY.h };
/** On a node: the image at the back left, two places for Pods in front of it, the node's icon in its front corner. */
const imageOn = (n: Box) => ({ x: n.x + 0.35, y: n.y + 1.9, z: n.h });
const podOn = (n: Box, i: 0 | 1): Box => ({ x: n.x + (i ? 2 : 0.55), y: n.y + 0.4, z: n.h, ...POD_SIZE });
const SECRET = seen(9.2, -2.2, { w: 1.4, d: 1.4, h: 0.5 });

/** A point on the floor as it looks: `across` and `down` from the centre. */
const point = (across: number, down: number): Pt3 => {
  const { x, y } = seen(across, down, { w: 0, d: 0, h: 0 });
  return [x, y, 0.1];
};

const LABEL_KEYS = ["registry", "private", "image", "node1", "node2", "first", "second", "refused", "backoff", "secret", "login"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });

  actors.set("registry", registry(root, { at: REGISTRY, size: REGISTRY, sticker: { title: label("registry"), offset: [10, -70], anchor: leftOf(REGISTRY) } }));
  actors.set("stored", image(root, { at: STORED, size: SMALL, gap: GAP }));
  actors.set("private", stamp(root, { at: [REGISTRY.x + REGISTRY.w + 0.3, REGISTRY.y + 0.6, REGISTRY.h], text: label("private") }));
  actors.set("ask-0", link(root, point(-2.6, 0.2), point(-1.2, -2), { style: "call", cls: "link" }));
  actors.set("ask-1", link(root, point(2.6, 0.2), point(1.2, -2), { style: "call", cls: "link" }));

  NODES.forEach((n, i) => {
    const offset: Offset = i ? [40, 50] : [-40, 50];
    const anchor: Pt3 = i ? [n.x + n.w, n.y + 1.2, n.h] : [n.x + 1.2, n.y + n.d, n.h];
    actors.set(`node-${i}`, resource(root, { kind: "node", at: n, size: n, icon: { id: "node", at: { x: 2.5, y: 2.5 }, size: 0.8 }, sticker: { title: label(i ? "node2" : "node1"), offset, anchor } }));
  });
  actors.set("secret", resource(root, { kind: "config", at: SECRET, size: SECRET, icon: "secret", sticker: { title: label("secret"), sub: [label("login")], offset: [20, -60], anchor: rightOf(SECRET) } }));

  const [p0, p1, p2] = [podOn(NODES[0], 0), podOn(NODES[0], 1), podOn(NODES[1], 1)];
  actors.set("uses", link(root, [SECRET.x + 0.1, SECRET.y + SECRET.d, 0.2], [p2.x + p2.w, p2.y + 0.4, p2.z + 0.5], { style: "mount", cls: "link" }));
  actors.set("pod-0", pod(root, { kind: "pod", at: p0, id: "0" }));
  actors.set("pod-1", pod(root, { kind: "pod", at: p1, id: "1" }));
  actors.set("pod-2", pod(root, { kind: "pod", at: p2, id: "2" }));
  actors.set("name-0", caption(root, { title: label("first"), anchor: [p0.x + 0.12, p0.y + 0.12, p0.z + p0.h], offset: [-24, -84] }));
  actors.set("name-1", caption(root, { title: label("second"), anchor: rightOf(p1), offset: [40, -16] }));
  actors.set("name-2", caption(root, { title: label("refused"), sub: [label("backoff")], anchor: rightOf(p2), offset: [50, -50] }));
  NODES.forEach((n, i) => actors.set(`copy-${i}`, image(root, { at: imageOn(n), size: SMALL, gap: GAP })));
  const copy = { ...imageOn(NODES[0]), ...SMALL, h: 0.6 };
  actors.set("name-copy", caption(root, { title: label("image"), anchor: leftOf(copy), offset: [-50, -10] }));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const BASE = ["registry", "stored", "node-0", "node-1", "pod-0", "copy-0"];
const HOLDS: Record<Picture, readonly string[]> = {
  pull: [...BASE, "ask-0", "name-0", "name-copy"],
  present: [...BASE, "pod-1", "name-1", "name-copy"],
  always: [...BASE, "pod-1", "ask-0", "name-copy"],
  refused: [...BASE, "private", "pod-2", "name-2"],
  secret: [...BASE, "private", "pod-2", "copy-1", "ask-1", "secret", "uses"],
};
const LIGHTS: Record<Picture, readonly string[]> = { pull: ["copy-0"], present: ["pod-1"], always: ["ask-0"], refused: ["pod-2"], secret: ["secret"] };
const ACTORS = [...new Set(Object.values(HOLDS).flat())];
const STATUS = (p: Picture, id: string): PodStatus => (!HOLDS[p].includes(id) ? "absent" : id === "pod-2" && p === "refused" ? "pending" : "ready");
/** A copy waits at the registry, and comes down when its node pulls. */
const from = (n: Box) => ({ x: STORED.x - imageOn(n).x, y: STORED.y - imageOn(n).y, z: STORED.z - imageOn(n).z });

function view(s: PullState): Record<string, ActorView> {
  const p = s.picture;
  return Object.fromEntries(
    ACTORS.map((id) => [
      id,
      {
        o: HOLDS[p].includes(id) ? 1 : 0,
        lit: LIGHTS[p].includes(id),
        ...(id === "copy-1" ? { at: p === "secret" ? { x: 0, y: 0, z: 0 } : from(NODES[1]) } : {}),
      },
    ]),
  );
}

function render(actors: Map<string, SVGGElement>, s: PullState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    if (a.at) place(el, a.at);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, STATUS(s.picture, id));
  }
}

export const scene: SceneScript<PullState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<PullState>({ view }) };
