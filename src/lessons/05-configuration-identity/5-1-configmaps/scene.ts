import { caption, container, floor, link, lit, pod, POD_SIZE, podStatus, resource, rim, stamp } from "../../../engine/builders";
import { frontOf, leftOf, rightOf, seen, type Box, type Offset } from "../../../engine/layout";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 5.1 scene: one image with two ConfigMaps, then the Pod `web` opened, with a setting that reaches its container
 * as a variable and as a file. The ConfigMap changes: the file follows, the variable waits for a new Pod.
 */
export interface ConfigState {
  picture: "same" | "variable" | "file" | "change" | "restart" | "missing";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  same: { picture: "same" },
  variable: { picture: "variable" },
  file: { picture: "file" },
  change: { picture: "change" },
  restart: { picture: "restart" },
  missing: { picture: "missing" },
  recap: { picture: "restart" },
} satisfies Record<string, ConfigState>;

type Picture = ConfigState["picture"];

const OPEN = ["pod", "name-pod"];
const VARIABLE = ["cm", "nginx", "to-nginx"];
const FILE = ["volume", "mount", "to-volume"];
const HOLDS: Record<Picture, readonly string[]> = {
  same: ["cm-test", "cm-prod", "gives-test", "gives-prod", "pod-test", "pod-prod"],
  variable: [...OPEN, ...VARIABLE, "cm-old", "nginx-old"],
  file: [...OPEN, ...VARIABLE, ...FILE, "cm-old", "nginx-old", "volume-old"],
  change: [...OPEN, ...VARIABLE, ...FILE, "cm-new", "nginx-old", "volume-new"],
  restart: [...OPEN, ...VARIABLE, ...FILE, "cm-new", "nginx-new", "volume-new"],
  missing: [...OPEN, "no-cm", "waits"],
};
const LIGHTS: Record<Picture, string> = { same: "none", variable: "nginx", file: "volume", change: "volume", restart: "nginx", missing: "pod" };

/** The fact: the places in the Pod that have the new value. */
export const facts = (s: ConfigState) => [{ id: "fresh", value: HOLDS[s.picture].filter((id) => id === "nginx-new" || id === "volume-new").length }];

/** Lines 6 and 7 of the manifest, the two settings, once they have changed. */
export const codeLines = (s: ConfigState): Record<number, string> =>
  s.picture === "change" || s.picture === "restart" ? { 6: "  LOG_LEVEL: debug", 7: "  colour: green" } : {};

/* ---------------------------------------------------------------- layout (grid tiles) */

const SLAB = { w: 2, d: 2, h: 0.6 };
const sides = { test: -3.6, prod: 3.6 } as const;
const TRAY = seen(3.4, 0.8, { w: 4.6, d: 4.6, h: 0.45 });
const TOP = TRAY.h;
const CM = seen(-6.2, -1.6, SLAB);
const NGINX = seen(3.4, -1.3, { w: 1.35, d: 1.35, h: 1.15 }, TOP);
const VOLUME = seen(3.4, 3.4, { w: 1.5, d: 1.5, h: 0.4 }, TOP);

/** A point as it looks: `across` and `down` from the centre, `z` above the floor. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["test", "prod", "debug", "info", "sameImage", "cm", "levelInfo", "levelDebug", "blue", "green", "pod", "nginx", "varInfo", "varDebug", "volume", "noCm", "notFound", "waits"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });

  // Twice the same Pod, each with settings of its own.
  for (const side of ["test", "prod"] as const) {
    const x = sides[side];
    const out: Offset = side === "test" ? [-24, -48] : [24, -48];
    const cm = seen(x, -3.4, SLAB);
    actors.set(`gives-${side}`, link(root, point(x, -1), point(x, 1.7), { style: "call", cls: "link" }));
    actors.set(`cm-${side}`, resource(root, { kind: "config", at: cm, size: cm, icon: "cm", sticker: { title: label(side), sub: [label(side === "test" ? "debug" : "info")], anchor: [cm.x + 0.15, cm.y + 0.15, cm.h], offset: out } }));
    const size = { w: POD_SIZE.w * 1.6, d: POD_SIZE.d * 1.5, h: POD_SIZE.h * 1.5 };
    const p: Box = seen(x, 5.2, size);
    actors.set(`pod-${side}`, pod(root, { kind: "pod", at: p, size: p, id: side, sticker: { title: label("pod"), sub: [label("sameImage")], anchor: [p.x + p.w - 0.1, p.y + p.d - 0.1, 0], offset: side === "test" ? [-16, 54] : [16, 54] } }));
  }

  // The Pod from the inside: a tray, as in 4.1, with its container and its volume.
  const tray = pod(root, { kind: "pod", at: TRAY, size: TRAY, icon: { at: { x: 0.3, y: 0.3 }, size: 0.62 } });
  rim(tray, TRAY);
  actors.set("pod", tray);
  actors.set("name-pod", caption(root, { title: label("pod"), anchor: rightOf(TRAY), offset: [6, -70] }));
  const cm = resource(root, { kind: "config", at: CM, size: CM, icon: "cm" });
  actors.set("cm", cm);
  actors.set("no-cm", resource(root, { kind: "ghost", at: CM, size: CM, sticker: { title: label("noCm"), sub: [label("notFound")], anchor: leftOf(CM), offset: [-10, 80] } }));
  const values = { anchor: leftOf(CM), offset: [-10, 80] as Offset };
  actors.set("cm-old", caption(root, { title: label("cm"), sub: [label("levelInfo"), label("blue")], ...values }));
  actors.set("cm-new", caption(root, { title: label("cm"), sub: [label("levelDebug"), label("green")], ...values }));

  actors.set("to-nginx", link(root, [CM.x + CM.w + 0.15, CM.y + 0.5, 0], [NGINX.x - 0.1, NGINX.y + NGINX.d - 0.3, TOP], { style: "call", cls: "link" }));
  actors.set("to-volume", link(root, [CM.x + CM.w + 0.15, CM.y + CM.d - 0.2, 0], [VOLUME.x - 0.1, VOLUME.y + VOLUME.d - 0.3, TOP], { style: "call", cls: "link" }));
  actors.set("mount", link(root, [VOLUME.x + 0.2, VOLUME.y + 0.2, TOP], [NGINX.x + NGINX.w - 0.1, NGINX.y + NGINX.d - 0.1, TOP], { style: "mount", cls: "link" }));
  actors.set("nginx", container(root, { at: NGINX, size: NGINX, cls: "container" }));
  const variable = { title: label("nginx"), anchor: [NGINX.x + 0.02, NGINX.y + 0.02, TOP + NGINX.h] as Pt3, offset: [-30, -56] as Offset };
  actors.set("nginx-old", caption(root, { ...variable, sub: [label("varInfo")] }));
  actors.set("nginx-new", caption(root, { ...variable, sub: [label("varDebug")] }));
  actors.set("volume", resource(root, { kind: "storage", at: VOLUME, size: VOLUME, icon: "vol" }));
  const inFile = { title: label("volume"), anchor: frontOf(VOLUME), offset: [30, 60] as Offset };
  actors.set("volume-old", caption(root, { ...inFile, sub: [label("blue")] }));
  actors.set("volume-new", caption(root, { ...inFile, sub: [label("green")] }));
  actors.set("waits", stamp(root, { at: [TRAY.x + TRAY.w / 2, TRAY.y + TRAY.d / 2, TOP + 0.6], text: label("waits") }));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: ConfigState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: ConfigState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id === "pod" || id === "pod-test" || id === "pod-prod") podStatus(el, s.picture === "missing" ? "pending" : "ready");
  }
}

export const scene: SceneScript<ConfigState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<ConfigState>({ view }) };
